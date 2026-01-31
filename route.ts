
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
  // NOTE: In the Netlify edition of AssistHub, there is no backend database.  In a
  // previous version, this handler attempted to persist the transcription to a
  // Dataverse table if `DATAVERSE_URL` was configured.  Because the Netlify
  // deployment runs in a serverless environment without access to Dataverse,
  // that logic has been removed.  If you need to save transcripts, consider
  // forwarding them to your own API or storage service here.
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
