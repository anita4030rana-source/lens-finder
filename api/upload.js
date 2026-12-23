export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const contentType = req.headers["content-type"];
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyBuffer = Buffer.concat(chunks);

    const boundaryMatch = contentType?.match(/boundary=([^\s;]+)/i);
    if (!boundaryMatch) return res.status(400).json({ error: "Missing multipart boundary" });

    const boundary = boundaryMatch[1];
    const closing = Buffer.from(`\r\n--${boundary}--\r\n`);
    const closingIdx = bodyBuffer.indexOf(closing);
    if (closingIdx === -1) return res.status(400).json({ error: "Malformed upload" });

    const apiKeyPart = Buffer.from(
      `\r\n--${boundary}\r\nContent-Disposition: form-data; name="api_key"\r\n\r\n${process.env.SERPAPI_KEY}`
    );
    const merged = Buffer.concat([
      bodyBuffer.subarray(0, closingIdx),
      apiKeyPart,
      closing
    ]);

    const r = await fetch("https://serpapi.com/image", {
      method: "POST",
      headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` },
      body: merged
    });

    const json = await r.json();
    return res.status(r.status).json(json);
  } catch (err) {
    return res.status(500).json({ error: "Upload proxy error" });
  }
}
