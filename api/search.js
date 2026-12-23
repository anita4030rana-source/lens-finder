export default async function handler(req, res) {
  const { image_id } = req.query;
  if (!image_id) return res.status(400).json({ error: "image_id is required" });

  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google_lens");
  url.searchParams.set("image_id", image_id);
  url.searchParams.set("api_key", process.env.SERPAPI_KEY);

  const r = await fetch(url.toString());
  const json = await r.json();
  return res.status(r.status).json(json);
}
