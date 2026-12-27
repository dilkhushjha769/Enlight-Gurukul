// Collects notice links from official exam websites, refreshed hourly.
const SITES: Record<string, string> = {
  ssc: "https://ssc.gov.in", railway: "https://indianrailways.gov.in", ibps: "https://www.ibps.in",
  ppsc: "https://ppsc.gov.in", psssb: "https://sssb.punjab.gov.in", upsc: "https://upsc.gov.in",
  navy: "https://www.joinindiannavy.gov.in",
};
const KINDS: [string, RegExp][] = [
  ["Admit card", /admit card|hall ticket|call letter/i],
  ["Results", /result|merit list|cut.?off/i],
  ["Exam dates", /exam(ination)? (date|schedule|calendar)|date ?sheet/i],
  ["Notifications and jobs", /notification|recruitment|advertisement|vacanc|apply online/i],
];

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("exam") ?? "";
  if (!Object.hasOwn(SITES, id)) return Response.json({ error: "Unknown exam" }, { status: 400 });
  try {
    const res = await fetch(SITES[id], { next: { revalidate: 3600 }, headers: { "User-Agent": "Mozilla/5.0 (compatible; EnlightGurukul/1.0)", Accept: "text/html" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();
    const groups = KINDS.map(([title]) => ({ title, links: [] as { text: string; url: string }[] }));
    const seen = new Set<string>();
    for (const m of html.matchAll(/<a\b[^>]*?href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const text = m[2].replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
      const i = KINDS.findIndex(([, re]) => re.test(text));
      if (i < 0 || groups[i].links.length >= 8 || !URL.canParse(m[1], res.url)) continue;
      const url = new URL(m[1], res.url);
      if (!/^https?:$/.test(url.protocol) || seen.has(url.href)) continue;
      seen.add(url.href);
      groups[i].links.push({ text: text.slice(0, 160), url: url.href });
    }
    return Response.json({ groups: groups.filter((g) => g.links.length) });
  } catch {
    return Response.json({ groups: [] });
  }
}
