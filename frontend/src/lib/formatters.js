const shortDateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

const headerDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function toValidDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value) {
  const date = toValidDate(value);
  return date ? dateTimeFormatter.format(date).replace(' at ', ', ') : '—';
}

export function formatShortDate(value) {
  const date = toValidDate(value);
  return date ? shortDateFormatter.format(date) : '—';
}

export function formatHeaderDate(value = new Date()) {
  const date = toValidDate(value);
  return date ? headerDateFormatter.format(date) : '';
}

export function formatRelativeTime(value) {
  const date = toValidDate(value);

  if (!date) {
    return '—';
  }

  const diffMs = date.getTime() - Date.now();
  const absMs = Math.abs(diffMs);

  if (absMs < 45 * 1000) {
    return 'just now';
  }

  if (absMs < 60 * 60 * 1000) {
    return relativeFormatter.format(Math.round(diffMs / (60 * 1000)), 'minute');
  }

  if (absMs < 24 * 60 * 60 * 1000) {
    return relativeFormatter.format(Math.round(diffMs / (60 * 60 * 1000)), 'hour');
  }

  if (absMs < 7 * 24 * 60 * 60 * 1000) {
    return relativeFormatter.format(Math.round(diffMs / (24 * 60 * 60 * 1000)), 'day');
  }

  return shortDateFormatter.format(date);
}

export function getInitials(name = '') {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return 'OP';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFirstName(name = '') {
  return String(name).trim().split(/\s+/)[0] || 'Operator';
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 17) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

export function getEquipmentCode(id) {
  const suffix = String(id || '').slice(-6).toUpperCase();
  return `EYR-${suffix || 'ASSET'}`;
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
