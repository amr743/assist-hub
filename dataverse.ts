/*
 * Stub implementations for Dataverse access in the Netlify edition of AssistHub.
 *
 * The original version of AssistHub used Microsoft Dataverse for persisting
 * transcripts, referral scores, and other operational data.  However,
 * Netlify’s serverless runtime cannot connect to Dataverse directly.  To
 * maintain API compatibility without requiring Dataverse, these functions
 * simply return dummy values and log warnings when invoked.
 */

/**
 * Stubbed token retrieval.  Always returns an empty string and logs a
 * warning.  In a real implementation you would obtain an Azure AD token
 * using client credentials and the Dataverse resource URL.
 */
export async function getToken(): Promise<string> {
  console.warn('Dataverse integration is not configured. Returning empty token.');
  return '';
}

/**
 * Stubbed Dataverse API caller.  Logs the request and returns an empty object.
 *
 * @param path OData path, e.g. `c51_transcriptions` or `c51_referrals(<id>)`
 * @param options HTTP method and body.  These values are ignored in this stub.
 */
export async function callDataverse(
  path: string,
  options: { method?: string; body?: any; token?: string } = {}
): Promise<any> {
  console.warn(
    `Dataverse integration is not configured. Attempted call to: ${path} with method: ${options.method || 'GET'}`
  );
  // Return an empty object to satisfy callers expecting JSON responses.
  return {};
}