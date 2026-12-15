import { MAX_AUCTION_DURATION_MS, MIN_AUCTION_DURATION_MS, ROLES } from './constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: 'Empty', tone: 'muted' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', tone: 'danger' };
  if (score === 2) return { score: 2, label: 'Fair', tone: 'warning' };
  if (score === 3) return { score: 3, label: 'Good', tone: 'brand' };
  return { score: 4, label: 'Strong', tone: 'success' };
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword, role }) {
  const errors = {};
  const trimmedName = String(name || '').trim();
  if (trimmedName.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must be at least 8 characters with a letter and a number.';
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  // Client-side guard against role tampering; the backend MUST enforce this independently.
  if (role !== ROLES.BUYER && role !== ROLES.SELLER) {
    errors.role = 'Account type must be either Buyer or Seller.';
  }
  return errors;
}

export function validateAuctionForm(values, { isEdit = false, hasBids = false } = {}) {
  const errors = {};
  const title = String(values.title || '').trim();
  const description = String(values.description || '').trim();

  if (title.length < 5 || title.length > 100) {
    errors.title = 'Product name must be between 5 and 100 characters.';
  }
  if (description.length < 30 || description.length > 2000) {
    errors.description = 'Description must be between 30 and 2000 characters.';
  }
  if (!values.category) {
    errors.category = 'Please select a category.';
  }
  if (!values.condition) {
    errors.condition = 'Please select the item condition.';
  }

  const startingPrice = Number(values.startingPrice);
  if (!Number.isFinite(startingPrice) || startingPrice < 100) {
    errors.startingPrice = 'Starting price must be at least ₹100.';
  }

  const minIncrement = Number(values.minIncrement);
  if (!Number.isFinite(minIncrement) || minIncrement < 10) {
    errors.minIncrement = 'Minimum bid increment must be at least ₹10.';
  } else if (Number.isFinite(startingPrice) && minIncrement > startingPrice * 0.5) {
    errors.minIncrement = 'Minimum increment should not exceed 50% of the starting price.';
  }

  if (!hasBids) {
    const startMs = values.startTime ? new Date(values.startTime).getTime() : NaN;
    const endMs = values.endTime ? new Date(values.endTime).getTime() : NaN;
    const nowMs = Date.now() - 2 * 60 * 1000; // 2 min grace window while filling form

    if (Number.isNaN(startMs)) {
      errors.startTime = 'Select a valid start date and time.';
    } else if (!isEdit && startMs < nowMs) {
      errors.startTime = 'Start time must be now or in the future.';
    }

    if (Number.isNaN(endMs)) {
      errors.endTime = 'Select a valid end date and time.';
    } else if (!Number.isNaN(startMs)) {
      const duration = endMs - startMs;
      if (duration < MIN_AUCTION_DURATION_MS) {
        errors.endTime = 'Auction must run for at least 1 hour.';
      } else if (duration > MAX_AUCTION_DURATION_MS) {
        errors.endTime = 'Auction duration cannot exceed 30 days.';
      }
    }
  }

  if (!values.images || values.images.length === 0) {
    errors.images = 'Upload at least 1 product image (up to 5).';
  }

  return errors;
}

export function validateProfile(values) {
  const errors = {};
  if (String(values.name || '').trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }
  if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.phone && String(values.phone).trim().length < 7) {
    errors.phone = 'Enter a valid phone number.';
  }
  return errors;
}
