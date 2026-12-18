const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function validateRegistration(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) body = {};
  const errors = [];
  if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100) {
    errors.push('Name is required and must be at most 100 characters.');
  }
  if (typeof body.email !== 'string' || !EMAIL_PATTERN.test(body.email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (
    typeof body.password !== 'string'
    || !PASSWORD_PATTERN.test(body.password)
    || Buffer.byteLength(body.password, 'utf8') > 72
  ) {
    errors.push('Password must be 8-72 UTF-8 bytes and include an uppercase letter, a lowercase letter, and a number.');
  }
  if (typeof body.lodgeNumber !== 'string' || !body.lodgeNumber.trim() || body.lodgeNumber.trim().length > 50) {
    errors.push('Lodge number is required and must be at most 50 characters.');
  }
  return errors;
}

export function validateLogin(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  return typeof body.email === 'string'
    && EMAIL_PATTERN.test(body.email.trim())
    && typeof body.password === 'string'
    && body.password.length > 0;
}
