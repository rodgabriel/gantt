export interface TimelineContextType {
  selectedMonth: string;
  currentMonth: string;
  previousMonth: string;
  nextMonth: string;
  today: Date;
  monthStart: Date;
  monthEnd: Date;
  daysOfMonth: Date[];
  weeks: Date[];
}
