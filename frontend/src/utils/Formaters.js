export const formatLatency = (latency) => {
  const milliseconds = Number(latency);
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return "0 ms";
  return `${milliseconds.toFixed(0)} ms`;
};

export const formatSuccessRate = (rate) => {
  const num = Number(rate);
  if (!Number.isFinite(num)) return "0%";
  return `${num.toFixed(1)}%`;
};
export const normalizeRequests = (data) => {
  const fullDay = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    requests: 0,
  }));

  data?.forEach((item) => {
    fullDay[item?.hour] = item;
  });

  return fullDay;
};
export const normalizeLatency = (data) => {
  const fullDay = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    avgLatency: 0,
  }));

  data?.forEach((item) => {
    fullDay[item?.hour] = item;
  });

  return fullDay;
};
export const formatRelativeTime = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diff = Math.floor((now - past) / 1000); // seconds

  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)} days ago`;

  return past.toLocaleDateString();
};