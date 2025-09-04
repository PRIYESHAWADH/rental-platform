/**
 * Formatting utilities for the rental platform
 */

/**
 * Format a currency amount with the specified currency code
 * @param amount The amount to format
 * @param currencyCode The ISO currency code (default: INR)
 * @param locale The locale to use for formatting (default: en-IN)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currencyCode = 'INR', locale = 'en-IN'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a date with the specified format
 * @param date The date to format
 * @param format The format to use (default: 'medium')
 * @param locale The locale to use for formatting (default: en-IN)
 * @returns Formatted date string
 */
export function formatDate(date: Date, format: 'short' | 'medium' | 'long' = 'medium', locale = 'en-IN'): string {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: format === 'short' ? 'short' : format === 'medium' ? 'short' : 'long',
    day: 'numeric',
  };
  
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * Format a phone number for display
 * @param phoneNumber The phone number to format
 * @returns Formatted phone number
 */
export function formatPhoneNumber(phoneNumber: string): string {
  // Handle Indian phone numbers (10 digits)
  if (/^\+?91[0-9]{10}$/.test(phoneNumber)) {
    const digits = phoneNumber.replace(/\D/g, '');
    const lastTen = digits.slice(-10);
    return `+91 ${lastTen.slice(0, 5)} ${lastTen.slice(5)}`;
  }
  
  // Default formatting for other numbers
  return phoneNumber;
}

/**
 * Format an area in square feet
 * @param area The area in square feet
 * @param locale The locale to use for formatting (default: en-IN)
 * @returns Formatted area string
 */
export function formatArea(area: number, locale = 'en-IN'): string {
  return `${new Intl.NumberFormat(locale).format(area)} sq.ft.`;
}

/**
 * Truncate a string to the specified length and add ellipsis if needed
 * @param str The string to truncate
 * @param maxLength The maximum length (default: 100)
 * @returns Truncated string
 */
export function truncateString(str: string, maxLength = 100): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
}

/**
 * Format a lease duration in months
 * @param months The number of months
 * @returns Formatted lease duration string
 */
export function formatLeaseDuration(months: number): string {
  if (months === 1) return '1 month';
  if (months < 12) return `${months} months`;
  
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  
  if (remainingMonths === 0) {
    return years === 1 ? '1 year' : `${years} years`;
  }
  
  return years === 1
    ? `1 year ${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`
    : `${years} years ${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'}`;
}