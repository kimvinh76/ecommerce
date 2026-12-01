const VN_OFFSET = "+07:00";
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MIDNIGHT_UTC_ISO_REGEX = /^(\d{4}-\d{2}-\d{2})T00:00:00(?:\.000)?Z$/;

/**
 * Normalize a start date to 00:00:00.000 Asia/Ho_Chi_Minh (UTC+7)
 * when given a date-only string ("YYYY-MM-DD") or midnight UTC ISO string.
 */
export function normalizeVnStartDate(value) {
  if (!value) return value;
  const str = String(value).trim();
  if (DATE_ONLY_REGEX.test(str)) {
    return new Date(`${str}T00:00:00.000${VN_OFFSET}`);
  }
  const utcMatch = str.match(MIDNIGHT_UTC_ISO_REGEX);
  if (utcMatch) {
    return new Date(`${utcMatch[1]}T00:00:00.000${VN_OFFSET}`);
  }
  return new Date(value);
}

/**
 * Normalize an end date to 23:59:59.999 Asia/Ho_Chi_Minh (UTC+7)
 * when given a date-only string ("YYYY-MM-DD") or midnight UTC ISO string.
 */
export function normalizeVnEndDate(value) {
  if (!value) return value;
  const str = String(value).trim();
  if (DATE_ONLY_REGEX.test(str)) {
    return new Date(`${str}T23:59:59.999${VN_OFFSET}`);
  }
  const utcMatch = str.match(MIDNIGHT_UTC_ISO_REGEX);
  if (utcMatch) {
    return new Date(`${utcMatch[1]}T23:59:59.999${VN_OFFSET}`);
  }
  return new Date(value);
}
