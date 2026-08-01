// Vercel serverless function. Keeps the Anthropic API key off the client —
// anything shipped in client-side JS is visible in devtools.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(501).json({ error: "Scan endpoint not configured" });
    return;
  }

  try {
    const { image, mediaType } = req.body || {};
    if (!image) {
      res.status(400).json({ error: "Missing image" });
      return;
    }

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 1024,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mediaType || "image/jpeg",
                  data: image,
                },
              },
              {
                type: "text",
                text: [
                  "Identify this garment. Search the web if it helps identify",
                  "the brand, model, or price. Reply with ONLY a JSON object",
                  "(no other text) with these keys: category (one of Hoodie,",
                  "Sweater, Shirt, Jacket, Pants, Shorts, Shoes, Hat,",
                  "Accessory), color, brand, material, name (a short",
                  "suggested name), season (Spring, Summer, Fall, Winter, or",
                  "All Season), price (a number, or null if unknown), and",
                  "priceBasis (\"tag\" if a price tag is visible in the photo,",
                  "\"retail\" if found online, \"typical\" if estimated from the",
                  "category).",
                ].join(" "),
              },
            ],
          },
        ],
      }),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      res.status(upstream.status).json({ error: "Upstream error", detail: text });
      return;
    }

    const data = await upstream.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || "Scan failed" });
  }
}
