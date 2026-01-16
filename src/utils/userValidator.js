/**
 * User Validation Utility Module
 *
 * This module provides validation and sanitization functions for user-related data.
 * It demonstrates various testing scenarios including:
 * - Input validation
 * - Edge case handling
 * - Error handling
 * - Security concerns (XSS, injection)
 */

/**
 * Validates an email address format
 * @param {string} email - The email address to validate
 * @returns {boolean} True if valid, false otherwise
 * @throws {TypeError} If email is not a string
 */
function validateEmail(email) {
  if (typeof email !== 'string') {
    throw new TypeError('Email must be a string');
  }

  if (email.trim() === '') {
    return false;
  }

  // RFC 5322 simplified email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates password strength
 * @param {string} password - The password to validate
 * @returns {object} Validation result with isValid and reasons
 * @throws {TypeError} If password is not a string
 */
function validatePasswordStrength(password) {
  if (typeof password !== 'string') {
    throw new TypeError('Password must be a string');
  }

  const result = {
    isValid: true,
    reasons: []
  };

  if (password.length < 8) {
    result.isValid = false;
    result.reasons.push('Password must be at least 8 characters long');
  }

  if (password.length > 128) {
    result.isValid = false;
    result.reasons.push('Password must not exceed 128 characters');
  }

  if (!/[a-z]/.test(password)) {
    result.isValid = false;
    result.reasons.push('Password must contain at least one lowercase letter');
  }

  if (!/[A-Z]/.test(password)) {
    result.isValid = false;
    result.reasons.push('Password must contain at least one uppercase letter');
  }

  if (!/[0-9]/.test(password)) {
    result.isValid = false;
    result.reasons.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    result.isValid = false;
    result.reasons.push('Password must contain at least one special character');
  }

  return result;
}

/**
 * Sanitizes user input to prevent XSS attacks
 * @param {string} input - The input string to sanitize
 * @returns {string} Sanitized string
 * @throws {TypeError} If input is not a string
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') {
    throw new TypeError('Input must be a string');
  }

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validates username format
 * @param {string} username - The username to validate
 * @returns {object} Validation result with isValid and message
 * @throws {TypeError} If username is not a string
 */
function validateUsername(username) {
  if (typeof username !== 'string') {
    throw new TypeError('Username must be a string');
  }

  const result = {
    isValid: true,
    message: 'Valid username'
  };

  const trimmedUsername = username.trim();

  if (trimmedUsername.length === 0) {
    result.isValid = false;
    result.message = 'Username cannot be empty';
    return result;
  }

  if (trimmedUsername.length < 3) {
    result.isValid = false;
    result.message = 'Username must be at least 3 characters long';
    return result;
  }

  if (trimmedUsername.length > 30) {
    result.isValid = false;
    result.message = 'Username must not exceed 30 characters';
    return result;
  }

  // Username must start with a letter
  if (!/^[a-zA-Z]/.test(trimmedUsername)) {
    result.isValid = false;
    result.message = 'Username must start with a letter';
    return result;
  }

  // Username can only contain alphanumeric characters, underscores, and hyphens
  if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(trimmedUsername)) {
    result.isValid = false;
    result.message = 'Username can only contain letters, numbers, underscores, and hyphens';
    return result;
  }

  return result;
}

/**
 * Normalizes email address for consistent storage and comparison
 * @param {string} email - The email address to normalize
 * @returns {string} Normalized email address
 * @throws {TypeError} If email is not a string
 * @throws {Error} If email is invalid
 */
function normalizeEmail(email) {
  if (typeof email !== 'string') {
    throw new TypeError('Email must be a string');
  }

  if (!validateEmail(email)) {
    throw new Error('Invalid email address');
  }

  return email.trim().toLowerCase();
}

/**
 * Checks if a password has been commonly compromised (basic implementation)
 * @param {string} password - The password to check
 * @returns {boolean} True if password appears compromised, false otherwise
 * @throws {TypeError} If password is not a string
 */
function isCommonPassword(password) {
  if (typeof password !== 'string') {
    throw new TypeError('Password must be a string');
  }

  const commonPasswords = [
    'password', 'password123', '12345678', 'qwerty', 'abc123',
    'monkey', '1234567', 'letmein', 'trustno1', 'dragon',
    'baseball', 'iloveyou', 'master', 'sunshine', 'ashley',
    'bailey', 'passw0rd', 'shadow', '123123', '654321'
  ];

  return commonPasswords.includes(password.toLowerCase());
}

/**
 * Validates a complete user registration object
 * @param {object} user - User object with username, email, and password
 * @returns {object} Validation result with isValid, errors object
 */
function validateUserRegistration(user) {
  const result = {
    isValid: true,
    errors: {}
  };

  // Check if user is an object
  if (!user || typeof user !== 'object') {
    return {
      isValid: false,
      errors: { general: 'User data must be an object' }
    };
  }

  // Validate username
  try {
    const usernameResult = validateUsername(user.username);
    if (!usernameResult.isValid) {
      result.isValid = false;
      result.errors.username = usernameResult.message;
    }
  } catch (error) {
    result.isValid = false;
    result.errors.username = error.message;
  }

  // Validate email
  try {
    if (!validateEmail(user.email)) {
      result.isValid = false;
      result.errors.email = 'Invalid email format';
    }
  } catch (error) {
    result.isValid = false;
    result.errors.email = error.message;
  }

  // Validate password
  try {
    // Check for common passwords first as it's a critical security issue
    if (isCommonPassword(user.password)) {
      result.isValid = false;
      result.errors.password = 'Password is too common and easily guessed';
    } else {
      const passwordResult = validatePasswordStrength(user.password);
      if (!passwordResult.isValid) {
        result.isValid = false;
        result.errors.password = passwordResult.reasons.join(', ');
      }
    }
  } catch (error) {
    result.isValid = false;
    result.errors.password = error.message;
  }

  return result;
}

module.exports = {
  validateEmail,
  validatePasswordStrength,
  sanitizeInput,
  validateUsername,
  normalizeEmail,
  isCommonPassword,
  validateUserRegistration
};
