// Cloudflare Pages Function: POST /api/gemini
// Cloudflare Dashboard -> Pages Project -> Settings -> Environment Variables में GEMINI_API_KEY सेट करें।
export async function onRequestPost(context) {
  const apiKey = context.env && context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "GEMINI_API_KEY not configured in Cloudflare Environment Variables." }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
  try {
    const body = await context.request.json();
    const prompt = String(body.prompt || "").slice(0, 6000);
    const model = ["gemini-2.5-flash", "gemini-2.5-pro"].includes(body.model) ? body.model : "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.45, maxOutputTokens: 700 }
      })
    });
    const data = await r.json();
    if (!r.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || "Gemini API error" }), {
        status: r.status, headers: { "Content-Type": "application/json" }
      });
    }
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    return new Response(JSON.stringify({ text }), {
      status: 200, headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
}
