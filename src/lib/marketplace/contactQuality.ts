// A basic format screen; this does not prove ownership of a phone number.
export function plausibleOwnerName(value: string) {
  const name = value.trim();
  return name.length >= 2 && name.length <= 100 && /\p{L}/u.test(name) &&
    !/[\d@]/.test(name) &&
    !/^(?:test|owner|salon|unknown|probe|sample|qa|demo|admin|unnamed|n\/a|placeholder|manager)(?:\s|$)/i.test(name);
}

export function plausibleBusinessPhone(value: string) {
  const phone = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g,'');
  const nanp = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
  if (phone.startsWith('+1') && digits.length !== 11) return false;
  if (nanp.length === 10 && (!phone.startsWith('+') || phone.startsWith('+1'))) {
    return /^[2-9]\d{2}[2-9]\d{6}$/.test(nanp) &&
      !/^555|^...555|1234567|7654321|(\d)\1{5}/.test(nanp);
  }
  // Accept international numbers in explicit country-code notation.
  return /^\+[1-9]\d{7,14}$/.test('+' + digits) && phone.startsWith('+') &&
    !/(\d)\1{5}|1234567|7654321/.test(digits);
}
