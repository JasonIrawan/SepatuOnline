// =============================================================
// Vercel Serverless Function — Proxy ke Langflow
// Endpoint: POST /api/chat
// =============================================================

export default async function handler(req, res) {
  // Hanya terima POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Ambil env variable (diset di Vercel Dashboard)
  const LANGFLOW_URL = process.env.LANGFLOW_URL;
  const LANGFLOW_API_KEY = process.env.LANGFLOW_API_KEY;

  if (!LANGFLOW_URL) {
    return res.status(500).json({ error: 'LANGFLOW_URL tidak dikonfigurasi.' });
  }

  try {
    const { input_value, session_id } = req.body;

    if (!input_value) {
      return res.status(400).json({ error: 'input_value wajib diisi.' });
    }

    const payload = {
      output_type: 'chat',
      input_type: 'chat',
      input_value,
      session_id: session_id || crypto.randomUUID(),
    };

    const headers = {
      'Content-Type': 'application/json',
    };

    if (LANGFLOW_API_KEY) {
      headers['x-api-key'] = LANGFLOW_API_KEY;
    }

    const upstream = await fetch(LANGFLOW_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error('[proxy] Langflow error:', upstream.status, errText);
      return res.status(502).json({
        error: `Langflow merespons dengan status ${upstream.status}`,
      });
    }

    const data = await upstream.json();
    return res.status(200).json(data);

  } catch (err) {
    console.error('[proxy] Exception:', err);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server proxy.' });
  }
}
