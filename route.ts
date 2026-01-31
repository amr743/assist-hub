
export const runtime = 'edge';

export async function POST(req: Request) {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) return new Response(JSON.stringify({ error: 'Missing OPENAI_API_KEY' }), { status: 500 });
  const audio = await req.arrayBuffer();
  // Proxy to OpenAI Whisper
  const form = new FormData();
  form.append('file', new File([audio], 'audio.wav'));
  form.append('model', 'whisper-1');
  const resp = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}` },
    body: form
  });
  const data = await resp.json();
  // Optionally persist the transcription to Dataverse
  try {
    if (process.env.DATAVERSE_URL) {
      const { callDataverse } = await import('../../../../utils/dataverse');
      // Determine agent ID from header or env; Dataverse expects a lookup in odata bind format
      const agentHeader = req.headers.get('x-agent-id');
      const agentId = agentHeader || process.env.DEFAULT_AGENT_ID;
      const body: any = { c51_text: data.text || '', c51_audioUrl: '' };
      if (agentId) body['c51_agent@odata.bind'] = `/systemusers(${agentId})`;
      await callDataverse('c51_transcriptions', { method: 'POST', body });
    }
  } catch (err) {
    console.error('Failed to insert transcription into Dataverse', err);
  }
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
