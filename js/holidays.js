// Recurring England and Wales bank holidays for the Bristol salon, plus
// seasonal collections. Use UTC for calendar arithmetic, not elapsed UK hours.
const day = 86400000;
const london = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric'
});

// Gregorian Easter Sunday (Meeus/Jones/Butcher).
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const date = h + l - 7 * m + 114;
  return Date.UTC(year, Math.floor(date / 31) - 1, date % 31 + 1);
}

export function holidayAt(now) {
  const [date, month, year] = london.format(now).split('/').map(Number);
  if (month === 12) return date <= 28 ? 'christmas' : 'new-year';
  if (month === 1 && date <= 3) return 'new-year';
  if (month === 2 && date >= 7 && date <= 14) return 'valentine';
  if (month === 10 && date >= 24) return 'halloween';
  if (month === 11 && date <= 5) return 'bonfire';

  const today = Date.UTC(year, month - 1, date);
  const fromEaster = (today - easterSunday(year)) / day;
  if (fromEaster >= -27 && fromEaster <= -21) return 'mothering-sunday';
  if (fromEaster >= -7 && fromEaster <= 1) return 'easter';

  // Show each bank holiday collection from Friday through Monday. The
  // first May weekend sometimes begins in April.
  const weekday = new Date(today).getUTCDay();
  const untilMonday = (8 - weekday) % 7;
  if (untilMonday <= 3) {
    const monday = new Date(today + untilMonday * day);
    const may = monday.getUTCMonth() === 4;
    if (may && monday.getUTCDate() <= 7) return 'may-day';
    if (may && monday.getUTCDate() >= 25) return 'spring';
    if (monday.getUTCMonth() === 7 && monday.getUTCDate() >= 25) return 'summer';
  }
  return 'everyday';
}

export function watchHoliday(apply) {
  let active, timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    const next = holidayAt(now);
    if (next !== active) {
      active = next;
      apply(next);
    }
    // London midnight is always on a UTC hour boundary, including BST.
    const hour = day / 24;
    timer = setTimeout(refresh, hour - now % hour);
  }
  refresh();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('pageshow', refresh);
}
