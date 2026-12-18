import { RESTAURANT, type OperatingSchedule } from "@/data/restaurant";

export interface StoreStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  openTimeLabel: string;
  closeTimeLabel: string;
  currentISTTime: string;
}

function format12Hour(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? "PM" : "AM";
  const h = hour24 % 12 === 0 ? 12 : hour24 % 12;
  if (minute === 0) return `${h} ${period}`;
  return `${h}:${String(minute).padStart(2, "0")} ${period}`;
}

/**
 * Computes live store open/closed state in Asia/Kolkata regardless of visitor device timezone.
 */
export function getStoreStatus(
  now: Date = new Date(),
  schedule: OperatingSchedule = RESTAURANT.schedule
): StoreStatus {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: schedule.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(now);
  const getPart = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const hour = Number(getPart("hour"));
  const minute = Number(getPart("minute"));
  const weekdayStr = getPart("weekday");

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayOfWeek = weekdayMap[weekdayStr] ?? 0;
  const isoDate = `${year}-${month}-${day}`;

  const openTimeLabel = format12Hour(schedule.openHour, schedule.openMinute);
  const closeTimeLabel = format12Hour(schedule.closeHour, schedule.closeMinute);

  const timeFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: schedule.timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const holiday = schedule.holidayExceptions.find((h) => h.date === isoDate);
  if (holiday) {
    return {
      isOpen: false,
      label: `Closed • ${holiday.reason}`,
      detail: `Reopens at ${openTimeLabel}`,
      openTimeLabel,
      closeTimeLabel,
      currentISTTime: timeFormatter.format(now),
    };
  }

  const isOperatingDay = schedule.operatingDays.includes(dayOfWeek);
  const currentMinutes = hour * 60 + minute;
  const openMinutes = schedule.openHour * 60 + schedule.openMinute;
  const closeMinutes = schedule.closeHour * 60 + schedule.closeMinute;

  const isOpen =
    isOperatingDay &&
    currentMinutes >= openMinutes &&
    currentMinutes < closeMinutes;

  if (isOpen) {
    return {
      isOpen: true,
      label: `Open Now • Until ${closeTimeLabel}`,
      detail: `Fresh from the Wok (${openTimeLabel} – ${closeTimeLabel} IST)`,
      openTimeLabel,
      closeTimeLabel,
      currentISTTime: timeFormatter.format(now),
    };
  }

  return {
    isOpen: false,
    label: `Closed • Opens at ${openTimeLabel}`,
    detail: `Open daily ${openTimeLabel} – ${closeTimeLabel} IST`,
    openTimeLabel,
    closeTimeLabel,
    currentISTTime: timeFormatter.format(now),
  };
}
