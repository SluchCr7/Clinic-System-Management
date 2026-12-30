const CAIRO_TIMEZONE = "Africa/Cairo";

const getCairoDateParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: parts.find((part) => part.type === "year").value,
    month: parts.find((part) => part.type === "month").value,
    day: parts.find((part) => part.type === "day").value,
  };
};

const formatDateParts = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isValidDateString = (dateString) => {
  if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && formatDateParts(date) === dateString;
};

const addCalendarDays = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateParts(date);
};

const parseCairoDate = (dateString, endOfDay = false) => {
  if (!isValidDateString(dateString)) {
    throw new Error("Date must be a valid YYYY-MM-DD date");
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const hour = endOfDay ? 23 : 0;
  const minute = endOfDay ? 59 : 0;
  const second = endOfDay ? 59 : 0;
  const millisecond = endOfDay ? 999 : 0;
  const desiredLocalTime = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute,
    second,
    millisecond
  );
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  let timestamp = desiredLocalTime;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = formatter.formatToParts(new Date(timestamp));
    const values = Object.fromEntries(
      parts.map((part) => [part.type, part.value])
    );
    const representedLocalTime = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute),
      Number(values.second),
      millisecond
    );
    const adjustment = desiredLocalTime - representedLocalTime;
    timestamp += adjustment;
    if (adjustment === 0) break;
  }

  return new Date(timestamp);
};

const getCairoDate = () => {
  const { year, month, day } = getCairoDateParts();
  return `${year}-${month}-${day}`;
};

const getReportDateRange = ({
  period = "month",
  startDate,
  endDate,
} = {}) => {
  let startDateString;
  let endDateString;

  if (period === "custom") {
    if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
      throw new Error("startDate and endDate must be valid YYYY-MM-DD dates");
    }
    if (startDate > endDate) {
      throw new Error("startDate must be before or equal to endDate");
    }
    startDateString = startDate;
    endDateString = endDate;
  } else {
    const today = getCairoDate();

    if (period === "today") {
      startDateString = today;
      endDateString = today;
    } else if (period === "week") {
      const weekday = new Date(`${today}T00:00:00.000Z`).getUTCDay();
      const daysSinceMonday = (weekday + 6) % 7;
      startDateString = addCalendarDays(today, -daysSinceMonday);
      endDateString = addCalendarDays(startDateString, 6);
    } else if (period === "month") {
      const { year, month } = getCairoDateParts();
      startDateString = `${year}-${month}-01`;
      const nextMonth =
        Number(month) === 12
          ? `${Number(year) + 1}-01-01`
          : `${year}-${String(Number(month) + 1).padStart(2, "0")}-01`;
      endDateString = addCalendarDays(nextMonth, -1);
    } else if (period === "year") {
      const { year } = getCairoDateParts();
      startDateString = `${year}-01-01`;
      endDateString = `${year}-12-31`;
    } else {
      throw new Error(
        "Invalid period. Allowed values: today, week, month, year, custom"
      );
    }
  }

  return {
    start: parseCairoDate(startDateString),
    end: parseCairoDate(endDateString, true),
  };
};

module.exports = {
  getReportDateRange,
  parseCairoDate,
};
