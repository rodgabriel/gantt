export const getBusinessDaysBetween = (
  start: moment.Moment,
  end: moment.Moment
) => {
  let count = 0;
  const current = start.clone();
  while (current.isSameOrBefore(end, "day")) {
    const day = current.day();
    if (day !== 0 && day !== 6) count++;
    current.add(1, "day");
  }
  return count;
};

export const getBusinessDayIndex = (
  date: moment.Moment,
  monthStart: moment.Moment
) => {
  let index = 0;
  const current = monthStart.clone();
  while (current.isBefore(date, "day")) {
    const day = current.day();
    if (day !== 0 && day !== 6) index++;
    current.add(1, "day");
  }
  return index;
};

export const getDateFromBusinessIndex = (
  index: number,
  monthStart: moment.Moment
) => {
  const current = monthStart.clone();
  let i = 0;
  while (true) {
    const day = current.day();
    if (day !== 0 && day !== 6) {
      if (i === index) return current.clone();
      i++;
    }
    current.add(1, "day");
  }
};
