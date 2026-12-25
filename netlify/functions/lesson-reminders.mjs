// Every 5 minutes: asks the server to look for lesson emails that are due (Bryant, Dec 25). The server decides everything: it sends nothing while he has them switched off,
// checks his Google Calendar before each one, and never sends one twice. This only knocks, so it carries no key and no one's details.
export default async () => {
  try { const r = await fetch('https://uatwdodpvxfxutzzkkfz.supabase.co/functions/v1/lesson-reminders', { method: 'POST', signal: AbortSignal.timeout(25000) }); if (!r.ok) console.error('lesson reminders', r.status); } catch (e) { console.error('lesson reminders', String(e)); }
};
export const config = { schedule: '*/5 * * * *' };
