
/*
 * Obtain an access token for the Dataverse Web API using Azure AD client credentials.
 * You must set the following environment variables in your Vercel project or .env.local:
 *   DATAVERSE_TENANT_ID  – Azure AD tenant GUID
 *   DATAVERSE_CLIENT_ID  – client/application ID of your registered app
 *   DATAVERSE_CLIENT_SECRET – client secret for the app
 *   DATAVERSE_RESOURCE or DATAVERSE_URL – the resource URI of your Dataverse (e.g. https://<org>.crm.dynamics.com)
 */
export async function getToken(): Promise<string> {
  const tenantId = process.env.DATAVERSE_TENANT_ID;
  const clientId = process.env.DATAVERSE_CLIENT_ID;
  const clientSecret = process.env.DATAVERSE_CLIENT_SECRET;
  // Prefer explicit resource; fall back to the Dataverse URL for scope
  const resource = process.env.DATAVERSE_RESOURCE || process.env.DATAVERSE_URL;
  if (!tenantId || !clientId || !clientSecret || !resource) {
    console.warn('Missing Dataverse OAuth environment variables');
    return '';
  }
  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', clientId);
  params.append('client_secret', clientSecret);
  params.append('resource', resource);
  const resp = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });
  if (!resp.ok) {
    console.error('Failed to obtain Dataverse token', resp.statusText);
    return '';
  }
  const data = await resp.json();
  return data.access_token as string;
}

/**
 * Generic helper to call the Dataverse Web API.
 * @param path OData path, e.g. `c51_transcriptions` or `c51_referrals(<id>)`
 * @param options method/ body / token overrides
 */
export async function callDataverse(
  path: string,
  options: { method?: string; body?: any; token?: string } = {}
): Promise<any> {
  const token = options.token || (await getToken());
  if (!token) throw new Error('No Dataverse access token available');
  const baseUrl = process.env.DATAVERSE_URL;
  if (!baseUrl) throw new Error('DATAVERSE_URL not configured');
  const url = `${baseUrl}/api/data/v9.2/${path}`;
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Dataverse call failed: ${res.status} ${text}`);
  }
  // Some Dataverse POST operations return empty responses
  const contentType = res.headers.get('Content-Type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return {};
}
