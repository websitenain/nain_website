const dateLong = new Intl.DateTimeFormat('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dateShort = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
const time = new Intl.DateTimeFormat('nl-BE', { hour: '2-digit', minute: '2-digit' });
const dateTime = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** "zaterdag 12 december 2026 · 19:00" (time left out when it is midnight). */
export function formatEventDate(iso) {
  const d = new Date(iso);
  const hasTime = d.getHours() !== 0 || d.getMinutes() !== 0;
  return hasTime ? `${dateLong.format(d)} · ${time.format(d)}` : dateLong.format(d);
}

/** "12 december 2026". */
export const formatDate = (iso) => dateShort.format(new Date(iso));

/** "12 dec. 2026 14:05". */
export const formatDateTime = (iso) => dateTime.format(new Date(iso));

/** ISO timestamp → value for <input type="datetime-local"> in local time. */
export function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value → ISO timestamp, or null when empty. */
export const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);
