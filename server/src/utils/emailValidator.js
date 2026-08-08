const dns = require('dns').promises;

// System & Demo domains explicitly allowed for local demonstration & seed accounts
const SYSTEM_ALLOWED_DOMAINS = new Set([
  'flowmanufact.com',
  'forgeflow.com',
  'localhost'
]);

// Known disposable or fake/dummy domains that should be explicitly rejected
const INVALID_AND_DISPOSABLE_DOMAINS = new Set([
  'nothing.com',
  'example.com',
  'test.com',
  'fake.com',
  'dummy.com',
  'invalid.com',
  'sample.com',
  'foo.com',
  'bar.com',
  'temp.com',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'dispostable.com',
  'sharklasers.com',
  'getnada.com',
  'maildrop.cc',
  'temp-mail.org',
  'crazymailing.com',
  'fakeinbox.com'
]);

// Trusted major consumer mail providers for instant fast-track approval
const TRUSTED_MAIL_PROVIDERS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'yahoo.com',
  'ymail.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'aol.com',
  'gmx.com',
  'mail.com',
  'fastmail.com'
]);

/**
 * Validates whether an email address is authentic and deliverable:
 * 1. Checks basic RFC format.
 * 2. Rejects disposable/dummy/parked domains (e.g. nothing.com, test.com).
 * 3. Fast-tracks system demo domains (flowmanufact.com, forgeflow.com), trusted providers (gmail, outlook, etc.) & institutional TLDs (.edu, .org, .gov).
 * 4. For custom corporate domains, queries DNS MX records to verify active mail server presence.
 */
const verifyEmailDeliverability = async (email) => {
  if (!email || typeof email !== 'string') {
    throw new Error('Please enter a valid email address.');
  }

  const normalized = email.toLowerCase().trim();
  const parts = normalized.split('@');

  if (parts.length !== 2) {
    throw new Error('Invalid email address format.');
  }

  const [username, domain] = parts;

  // 1. Basic username & domain format sanity
  if (!username || username.length < 2 || !domain || !domain.includes('.')) {
    throw new Error('Please enter a complete, valid email address.');
  }

  // 2. Fast-track system demo domains
  if (SYSTEM_ALLOWED_DOMAINS.has(domain)) {
    return true;
  }

  // 3. Reject known fake, dummy, or disposable domains (e.g. nothing.com, test.com)
  if (INVALID_AND_DISPOSABLE_DOMAINS.has(domain)) {
    throw new Error(`The email address "${normalized}" is invalid. Please use an authentic email address (e.g. @gmail.com, @outlook.com, or a valid .org, .edu, or corporate domain).`);
  }

  // 4. Fast-track trusted consumer mail providers
  if (TRUSTED_MAIL_PROVIDERS.has(domain)) {
    return true;
  }

  // 5. Fast-track educational, organizational, and government TLDs
  const isInstitutionalTLD = /\.(edu|org|gov|ac\.uk|edu\.[a-z]{2}|res\.in)$/i.test(domain);
  if (isInstitutionalTLD) {
    try {
      const mxRecords = await dns.resolveMx(domain);
      if (mxRecords && mxRecords.length > 0) {
        return true;
      }
    } catch (e) {
      throw new Error(`The domain "${domain}" does not appear to have an active mail server.`);
    }
  }

  // 6. General DNS MX Record Resolution for custom/corporate domains
  try {
    const mxRecords = await dns.resolveMx(domain);

    if (!mxRecords || mxRecords.length === 0) {
      throw new Error(`The email domain "${domain}" does not accept emails (no MX records found).`);
    }

    const isPlaceholderMX = mxRecords.some(r => {
      const ex = r.exchange.toLowerCase();
      return ex.includes('nothing') || ex.includes('localhost') || ex.includes('parked') || ex.includes('sinkhole') || ex.includes('dummy');
    });

    if (isPlaceholderMX) {
      throw new Error(`The email domain "${domain}" uses an unconfigured or placeholder mail server.`);
    }

    return true;

  } catch (error) {
    if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
      throw new Error(`The email domain "${domain}" does not exist or has no active mail server configured.`);
    }
    if (error.message.includes('invalid') || error.message.includes('placeholder')) {
      throw error;
    }
    console.warn(`DNS lookup warning for ${domain}:`, error.message);
    return true;
  }
};

module.exports = {
  verifyEmailDeliverability
};
