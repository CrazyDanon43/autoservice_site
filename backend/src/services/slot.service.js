export const WORK_START_MINUTES = 9 * 60;
export const WORK_END_MINUTES = 18 * 60;
export const CLOSED_WEEKDAYS = [0];

export function timeToMinutes(time) {
  const parts = String(time).split(':').map(Number);
  return parts[0] * 60 + (parts[1] || 0);
}

export function minutesToTime(minutes) {
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return hh + ':' + mm;
}

export function isWeekdayOpen(dateISO) {
  const d = new Date(dateISO + 'T00:00:00');
  return !CLOSED_WEEKDAYS.includes(d.getDay());
}

export function generateSlotStarts(durationMinutes, intervalMinutes = 60) {
  const starts = [];
  for (let t = WORK_START_MINUTES; t + durationMinutes <= WORK_END_MINUTES; t += intervalMinutes) {
    starts.push(minutesToTime(t));
  }
  return starts;
}

export function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

export function getFreeSlots({ dateISO, durationMinutes, masters, appointments }) {
  if (!isWeekdayOpen(dateISO)) return [];

  const result = [];
  for (const time of generateSlotStarts(durationMinutes)) {
    const start = timeToMinutes(time);
    const end = start + durationMinutes;
    const freeMasters = masters.filter((m) => {
      const busy = appointments.some(
        (a) =>
          a.masterId === m.id &&
          overlaps(start, end, timeToMinutes(a.startTime), timeToMinutes(a.endTime))
      );
      return !busy;
    });
    result.push({
      start: time,
      end: minutesToTime(end),
      free: freeMasters.length > 0,
      masterIds: freeMasters.map((m) => m.id),
    });
  }
  return result;
}
