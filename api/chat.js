export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });
  try {
    const { messages, system, maxTokens } = req.body;
    const body = { model:"claude-sonnet-5-5", max_tokens: maxTokens||1200, messages };
    if (system) body.system = system;
    const response = await fetch("https://api.anthropic.com/v1/messages",{method:'POST',headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01'},body:JSON.stringify(body)});
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message||'API error');
    res.status(200).json({ stop: data.stop_reason, text: data.content.filter(b=>b.type==='text').map(b=>b.text).join('') });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
