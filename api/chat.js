/**
 * Serverless chat endpoint — proxies to Google's Gemini API.
 *
 * Deploys natively on Vercel (place this file at /api/chat.js) and
 * works on Netlify Functions / Cloudflare Pages Functions with minor
 * tweaks. The browser calls POST /api/chat — the API key never
 * leaves the server.
 *
 * Required env var: GEMINI_API_KEY  (get one at https://aistudio.google.com/apikey)
 * Optional env var: GEMINI_MODEL    (defaults to "gemini-2.5-flash")
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const { system = "", messages = [] } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages must be a non-empty array" });
    }

    // Gemini uses { role: "user" | "model", parts: [{ text }] }
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content || "") }],
    }));

    const body = {
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
    };
    if (system) {
      body.systemInstruction = { role: "user", parts: [{ text: system }] };
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${apiKey}`;

    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error("Gemini API error:", upstream.status, errText);
      return res.status(502).json({ error: "The assistant is unavailable right now." });
    }

    const data = await upstream.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("").trim() ||
      "Sorry, I didn't catch that. Could you rephrase?";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat handler crashed:", err);
    return res.status(500).json({ error: "Unexpected server error." });
  }
}
