const { Router } = require('express');
const { randomBytes } = require('crypto');

const {
  validateEmail,
  validatePasswordStrength,
  sanitizeInput,
  validateUsername,
  normalizeEmail,
  isCommonPassword,
  validateUserRegistration,
} = require('../utils/userValidator');

const router = Router();

const validationFunctions = {
  validate_email: validateEmail,
  validate_password_strength: validatePasswordStrength,
  sanitize_input: sanitizeInput,
  validate_username: validateUsername,
  normalize_email: normalizeEmail,
  check_common_password: isCommonPassword,
  validate_user_registration: validateUserRegistration,
};

const generateUUID = () => {
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return [
    bytes.slice(0, 4).toString('hex'),
    bytes.slice(4, 6).toString('hex'),
    bytes.slice(6, 8).toString('hex'),
    bytes.slice(8, 10).toString('hex'),
    bytes.slice(10).toString('hex'),
  ].join('-');
};

router.post('/validate', (req, res) => {
  const requestId = generateUUID();
  const { action, payload, callbackUrl } = req.body;

  if (!action || !validationFunctions[action]) {
    return res.status(400).json({
      requestId,
      status: 'error',
      message: `Invalid action: ${action}. Supported actions: ${Object.keys(validationFunctions).join(', ')}`,
      timestamp: new Date().toISOString(),
    });
  }

  if (!payload) {
    return res.status(400).json({
      requestId,
      status: 'error',
      message: 'Payload is required',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const result = validationFunctions[action](payload);

    const response = {
      requestId,
      status: 'success',
      result,
      timestamp: new Date().toISOString(),
    };

    res.json(response);

    if (callbackUrl) {
      setTimeout(() => {
        if (typeof global.fetch === 'function') {
          global.fetch(callbackUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          }).catch(err => console.error(`Callback error: ${err.message}`));
        } else {
          console.warn('Callback URL provided but fetch is not available');
        }
      }, 0);
    }
  } catch (error) {
    res.status(400).json({
      requestId,
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = router;
