export function formatTimeAgo(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 1) return 'Just now';

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
    second: 1,
  };

  const abbreviations = {
    year: 'yr',
    month: 'mo',
    week: 'w',
    day: 'd',
    hour: 'h',
    minute: 'min',
    second: 'sec',
  };

  for (const [key, value] of Object.entries(intervals)) {
    const count = Math.floor(seconds / value);
    if (count >= 1) {
      return `${count}${abbreviations[key]} ago`;
    }
  }

  return 'Just now';
}
