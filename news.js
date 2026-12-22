export default async function handler(req, res) {
  try {
    const r = await fetch("https://nfs.faireconomy.media/ff_calendar_thisweek.json");
    if (!r.ok) throw new Error("Sumber kalendar balas " + r.status);
    const events = await r.json();
    // Cache 1 jam di Vercel supaya tak kena had request
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json(events);
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: e.message });
  }
}
