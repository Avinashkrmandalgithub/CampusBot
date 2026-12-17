const dateFormatter = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Kolkata",
});

export const getDateKey = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return dateFormatter.format(date);
};

export const formatEventDate = (value) => {
  return new Date(value).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatEventTime = (time) => {
  if (!time) return "Time unavailable";

  const [hours, minutes] = time.split(":").map(Number);

  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) {
    return time;
  }

  return `${hours % 12 || 12}:${String(minutes).padStart(
    2,
    "0",
  )} ${hours >= 12 ? "PM" : "AM"}`;
};

export const getEventTimestamp = (event) => {
  const date = getDateKey(event.date);
  const time = /^\d{2}:\d{2}$/.test(event.time) ? event.time : "00:00";

  return new Date(`${date}T${time}:00+05:30`).getTime();
};

export const getCountdown = (event, now = Date.now()) => {
  const difference = getEventTimestamp(event) - now;

  if (difference <= 0) return "Started";

  const minutes = Math.ceil(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `In ${days}d ${hours % 24}h`;

  if (hours > 0) return `In ${hours}h ${minutes % 60}m`;

  return `In ${minutes} min`;
};
