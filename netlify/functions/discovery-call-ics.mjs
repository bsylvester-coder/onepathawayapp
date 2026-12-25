// The Apple Calendar button for a Discovery Call. An iPhone opens a calendar file in its own calendar only when a web address sends it as text/calendar; a file made inside the page is downloaded instead. Keeps nothing and looks nothing up: the link carries the time and the caller's own join key.
const f = (s) => s.replace(/[\\;,]/g, "\\$&"), at = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
const fold = (l) => l.replace(/(.{70})(?=.)/g, "$1\r\n "); // calendar files keep their lines short
export default async (req) => {
  const u = new URL(req.url), q = u.searchParams, t = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)00Z$/.exec(q.get("t") || ""), s = t && new Date(`${t[1]}-${t[2]}-${t[3]}T${t[4]}:${t[5]}:00Z`), m = /^([0-9a-f-]{36})\.[\w-]{24}$/.exec(q.get("k") || "");
  if (!s || isNaN(s)) return new Response("This link is not complete. Use the button in your email.", { status: 400 });
  const live = u.hostname === "app.durhammusicacademy.com" || u.hostname === "dmaonepathaway.netlify.app", join = m && (live ? "https://app.durhammusicacademy.com/discovery-call" : `https://${u.host}/discovery-call.html?real=1`) + "#" + m[0];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Durham Music Academy//Schedule//EN", "BEGIN:VEVENT", `UID:${m ? m[1] : at(s)}@durhammusicacademy.com`, `SEQUENCE:${/^\d{1,3}$/.test(q.get("n") || "") ? +q.get("n") : 0}`, "DTSTAMP:" + at(new Date()), "DTSTART:" + at(s), "DTEND:" + at(new Date(+s + 18e5)),
    "SUMMARY:" + f("Discovery Call, Durham Music Academy"), "DESCRIPTION:" + f(join ? "Join your Discovery Call: " + join : "The link to join is in your confirmation email."), "LOCATION:" + f(join || "Online"), "END:VEVENT", "END:VCALENDAR", ""];
  return new Response(lines.map(fold).join("\r\n"), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="discovery-call.ics"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
};
export const config = { path: "/discovery-call.ics" };
