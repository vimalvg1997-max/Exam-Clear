export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/gemini" && request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({ error: "GEMINI_API_KEY not set" }), {
          status: 500, headers: { "Content-Type": "application/json" }
        });
      }
      try {
        const body = await request.json();
        const prompt = String(body.prompt || "").slice(0, 6000);
        const model = ["gemini-2.5-flash", "gemini-2.5-pro"].includes(body.model) ? body.model : "gemini-2.5-flash";
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.45, maxOutputTokens: 700 }
            })
          }
        );
        const data = await r.json();
        if (!r.ok) {
          return new Response(JSON.stringify({ error: data.error?.message || "Gemini error" }), {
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
    return env.ASSETS.fetch(request);
  }
};
