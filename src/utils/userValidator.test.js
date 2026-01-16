/**
 * Comprehensive test suite for userValidator module
 *
 * This test suite demonstrates testing best practices including:
 * - Unit tests for individual functions
 * - Edge case testing (null, undefined, empty, boundary values)
 * - Error handling and exception testing
 * - Security testing (XSS, injection attempts)
 * - Integration testing (validateUserRegistration)
 * - Positive and negative test cases
 */

const {
  validateEmail,
  validatePasswordStrength,
  sanitizeInput,
  validateUsername,
  normalizeEmail,
  isCommonPassword,
  validateUserRegistration
} = require('./userValidator');

describe('userValidator', () => {

  describe('validateEmail', () => {
    describe('valid emails', () => {
      test('should validate simple email', () => {
        expect(validateEmail('test@example.com')).toBe(true);
      });

      test('should validate email with subdomain', () => {
        expect(validateEmail('user@mail.example.com')).toBe(true);
      });

      test('should validate email with plus addressing', () => {
        expect(validateEmail('user+tag@example.com')).toBe(true);
      });

      test('should validate email with numbers', () => {
        expect(validateEmail('user123@example456.com')).toBe(true);
      });

      test('should validate email with hyphens', () => {
        expect(validateEmail('first-last@my-domain.com')).toBe(true);
      });

      test('should trim whitespace and validate', () => {
        expect(validateEmail('  test@example.com  ')).toBe(true);
      });
    });

    describe('invalid emails', () => {
      test('should reject empty string', () => {
        expect(validateEmail('')).toBe(false);
      });

      test('should reject whitespace only', () => {
        expect(validateEmail('   ')).toBe(false);
      });

      test('should reject email without @', () => {
        expect(validateEmail('testexample.com')).toBe(false);
      });

      test('should reject email without domain', () => {
        expect(validateEmail('test@')).toBe(false);
      });

      test('should reject email without local part', () => {
        expect(validateEmail('@example.com')).toBe(false);
      });

      test('should reject email without TLD', () => {
        expect(validateEmail('test@example')).toBe(false);
      });

      test('should reject email with spaces', () => {
        expect(validateEmail('test user@example.com')).toBe(false);
      });

      test('should reject multiple @ symbols', () => {
        expect(validateEmail('test@@example.com')).toBe(false);
      });
    });

    describe('error handling', () => {
      test('should throw TypeError for null', () => {
        expect(() => validateEmail(null)).toThrow(TypeError);
        expect(() => validateEmail(null)).toThrow('Email must be a string');
      });

      test('should throw TypeError for undefined', () => {
        expect(() => validateEmail(undefined)).toThrow(TypeError);
      });

      test('should throw TypeError for number', () => {
        expect(() => validateEmail(123)).toThrow(TypeError);
      });

      test('should throw TypeError for object', () => {
        expect(() => validateEmail({})).toThrow(TypeError);
      });

      test('should throw TypeError for array', () => {
        expect(() => validateEmail([])).toThrow(TypeError);
      });
    });
  });

  describe('validatePasswordStrength', () => {
    describe('valid passwords', () => {
      test('should validate strong password', () => {
        const result = validatePasswordStrength('MyP@ssw0rd!');
        expect(result.isValid).toBe(true);
        expect(result.reasons).toHaveLength(0);
      });

      test('should validate password with all requirements', () => {
        const result = validatePasswordStrength('Abcdef123!@#');
        expect(result.isValid).toBe(true);
        expect(result.reasons).toHaveLength(0);
      });

      test('should validate password at minimum length', () => {
        const result = validatePasswordStrength('Aa1!bcde');
        expect(result.isValid).toBe(true);
      });

      test('should validate password with various special characters', () => {
        const result = validatePasswordStrength('P@ssw0rd#$%');
        expect(result.isValid).toBe(true);
      });
    });

    describe('invalid passwords', () => {
      test('should reject password too short', () => {
        const result = validatePasswordStrength('Aa1!');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must be at least 8 characters long');
      });

      test('should reject password too long', () => {
        const result = validatePasswordStrength('A'.repeat(129) + 'a1!');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must not exceed 128 characters');
      });

      test('should reject password without lowercase', () => {
        const result = validatePasswordStrength('PASSW0RD!');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must contain at least one lowercase letter');
      });

      test('should reject password without uppercase', () => {
        const result = validatePasswordStrength('passw0rd!');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must contain at least one uppercase letter');
      });

      test('should reject password without number', () => {
        const result = validatePasswordStrength('Password!');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must contain at least one number');
      });

      test('should reject password without special character', () => {
        const result = validatePasswordStrength('Passw0rd');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must contain at least one special character');
      });

      test('should return multiple reasons for weak password', () => {
        const result = validatePasswordStrength('pass');
        expect(result.isValid).toBe(false);
        expect(result.reasons.length).toBeGreaterThan(1);
      });

      test('should reject empty password', () => {
        const result = validatePasswordStrength('');
        expect(result.isValid).toBe(false);
        expect(result.reasons).toContain('Password must be at least 8 characters long');
      });
    });

    describe('edge cases', () => {
      test('should handle password with unicode characters', () => {
        const result = validatePasswordStrength('Pässw0rd!');
        expect(result.isValid).toBe(true);
      });

      test('should handle password with emojis', () => {
        const result = validatePasswordStrength('P@ssw0rd😀');
        expect(result.isValid).toBe(true);
      });
    });

    describe('error handling', () => {
      test('should throw TypeError for null', () => {
        expect(() => validatePasswordStrength(null)).toThrow(TypeError);
        expect(() => validatePasswordStrength(null)).toThrow('Password must be a string');
      });

      test('should throw TypeError for undefined', () => {
        expect(() => validatePasswordStrength(undefined)).toThrow(TypeError);
      });

      test('should throw TypeError for number', () => {
        expect(() => validatePasswordStrength(12345678)).toThrow(TypeError);
      });

      test('should throw TypeError for object', () => {
        expect(() => validatePasswordStrength({})).toThrow(TypeError);
      });
    });
  });

  describe('sanitizeInput', () => {
    describe('XSS prevention', () => {
      test('should escape HTML tags', () => {
        const input = '<script>alert("XSS")</script>';
        const result = sanitizeInput(input);
        expect(result).toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;');
      });

      test('should escape ampersands', () => {
        expect(sanitizeInput('Tom & Jerry')).toBe('Tom &amp; Jerry');
      });

      test('should escape less than signs', () => {
        expect(sanitizeInput('5 < 10')).toBe('5 &lt; 10');
      });

      test('should escape greater than signs', () => {
        expect(sanitizeInput('10 > 5')).toBe('10 &gt; 5');
      });

      test('should escape double quotes', () => {
        expect(sanitizeInput('Say "hello"')).toBe('Say &quot;hello&quot;');
      });

      test('should escape single quotes', () => {
        expect(sanitizeInput("It's awesome")).toBe('It&#x27;s awesome');
      });

      test('should escape forward slashes', () => {
        expect(sanitizeInput('path/to/file')).toBe('path&#x2F;to&#x2F;file');
      });

      test('should handle complex XSS attempt', () => {
        const input = '<img src="x" onerror="alert(\'XSS\')">';
        const result = sanitizeInput(input);
        expect(result).not.toContain('<');
        expect(result).not.toContain('>');
        expect(result).not.toContain('"');
      });

      test('should handle injection with event handlers', () => {
        const input = '<div onclick="maliciousCode()">Click me</div>';
        const result = sanitizeInput(input);
        expect(result).toContain('&lt;');
        expect(result).toContain('&gt;');
      });
    });

    describe('normal text', () => {
      test('should leave normal text unchanged', () => {
        expect(sanitizeInput('Hello World')).toBe('Hello World');
      });

      test('should handle empty string', () => {
        expect(sanitizeInput('')).toBe('');
      });

      test('should handle alphanumeric text', () => {
        expect(sanitizeInput('abc123XYZ')).toBe('abc123XYZ');
      });
    });

    describe('error handling', () => {
      test('should throw TypeError for null', () => {
        expect(() => sanitizeInput(null)).toThrow(TypeError);
        expect(() => sanitizeInput(null)).toThrow('Input must be a string');
      });

      test('should throw TypeError for undefined', () => {
        expect(() => sanitizeInput(undefined)).toThrow(TypeError);
      });

      test('should throw TypeError for number', () => {
        expect(() => sanitizeInput(123)).toThrow(TypeError);
      });

      test('should throw TypeError for object', () => {
        expect(() => sanitizeInput({})).toThrow(TypeError);
      });
    });
  });

  describe('validateUsername', () => {
    describe('valid usernames', () => {
      test('should validate simple username', () => {
        const result = validateUsername('john');
        expect(result.isValid).toBe(true);
        expect(result.message).toBe('Valid username');
      });

      test('should validate username with numbers', () => {
        const result = validateUsername('user123');
        expect(result.isValid).toBe(true);
      });

      test('should validate username with underscores', () => {
        const result = validateUsername('user_name');
        expect(result.isValid).toBe(true);
      });

      test('should validate username with hyphens', () => {
        const result = validateUsername('user-name');
        expect(result.isValid).toBe(true);
      });

      test('should validate mixed case username', () => {
        const result = validateUsername('JohnDoe');
        expect(result.isValid).toBe(true);
      });

      test('should validate username at minimum length', () => {
        const result = validateUsername('abc');
        expect(result.isValid).toBe(true);
      });

      test('should validate username at maximum length', () => {
        const result = validateUsername('a'.repeat(30));
        expect(result.isValid).toBe(true);
      });

      test('should trim whitespace', () => {
        const result = validateUsername('  john  ');
        expect(result.isValid).toBe(true);
      });
    });

    describe('invalid usernames', () => {
      test('should reject empty string', () => {
        const result = validateUsername('');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username cannot be empty');
      });

      test('should reject whitespace only', () => {
        const result = validateUsername('   ');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username cannot be empty');
      });

      test('should reject username too short', () => {
        const result = validateUsername('ab');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username must be at least 3 characters long');
      });

      test('should reject username too long', () => {
        const result = validateUsername('a'.repeat(31));
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username must not exceed 30 characters');
      });

      test('should reject username starting with number', () => {
        const result = validateUsername('123user');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username must start with a letter');
      });

      test('should reject username starting with underscore', () => {
        const result = validateUsername('_user');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username must start with a letter');
      });

      test('should reject username starting with hyphen', () => {
        const result = validateUsername('-user');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username must start with a letter');
      });

      test('should reject username with special characters', () => {
        const result = validateUsername('user@name');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username can only contain letters, numbers, underscores, and hyphens');
      });

      test('should reject username with spaces', () => {
        const result = validateUsername('user name');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username can only contain letters, numbers, underscores, and hyphens');
      });

      test('should reject username with dots', () => {
        const result = validateUsername('user.name');
        expect(result.isValid).toBe(false);
        expect(result.message).toBe('Username can only contain letters, numbers, underscores, and hyphens');
      });
    });

    describe('error handling', () => {
      test('should throw TypeError for null', () => {
        expect(() => validateUsername(null)).toThrow(TypeError);
        expect(() => validateUsername(null)).toThrow('Username must be a string');
      });

      test('should throw TypeError for undefined', () => {
        expect(() => validateUsername(undefined)).toThrow(TypeError);
      });

      test('should throw TypeError for number', () => {
        expect(() => validateUsername(123)).toThrow(TypeError);
      });

      test('should throw TypeError for object', () => {
        expect(() => validateUsername({})).toThrow(TypeError);
      });
    });
  });

  describe('normalizeEmail', () => {
    describe('valid normalization', () => {
      test('should convert to lowercase', () => {
        expect(normalizeEmail('Test@Example.COM')).toBe('test@example.com');
      });

      test('should trim whitespace', () => {
        expect(normalizeEmail('  test@example.com  ')).toBe('test@example.com');
      });

      test('should handle already normalized email', () => {
        expect(normalizeEmail('test@example.com')).toBe('test@example.com');
      });

      test('should normalize mixed case with whitespace', () => {
        expect(normalizeEmail('  User@Domain.Com  ')).toBe('user@domain.com');
      });
    });

    describe('error handling', () => {
      test('should throw Error for invalid email', () => {
        expect(() => normalizeEmail('invalid-email')).toThrow(Error);
        expect(() => normalizeEmail('invalid-email')).toThrow('Invalid email address');
      });

      test('should throw TypeError for null', () => {
        expect(() => normalizeEmail(null)).toThrow(TypeError);
      });

      test('should throw TypeError for undefined', () => {
        expect(() => normalizeEmail(undefined)).toThrow(TypeError);
      });

      test('should throw Error for empty string', () => {
        expect(() => normalizeEmail('')).toThrow(Error);
      });
    });
  });

  describe('isCommonPassword', () => {
    describe('common passwords', () => {
      test('should detect "password"', () => {
        expect(isCommonPassword('password')).toBe(true);
      });

      test('should detect "password123"', () => {
        expect(isCommonPassword('password123')).toBe(true);
      });

      test('should detect "12345678"', () => {
        expect(isCommonPassword('12345678')).toBe(true);
      });

      test('should detect "qwerty"', () => {
        expect(isCommonPassword('qwerty')).toBe(true);
      });

      test('should be case-insensitive', () => {
        expect(isCommonPassword('PASSWORD')).toBe(true);
        expect(isCommonPassword('PaSsWoRd')).toBe(true);
      });

      test('should detect "letmein"', () => {
        expect(isCommonPassword('letmein')).toBe(true);
      });

      test('should detect "iloveyou"', () => {
        expect(isCommonPassword('iloveyou')).toBe(true);
      });
    });

    describe('uncommon passwords', () => {
      test('should not flag strong password', () => {
        expect(isCommonPassword('MySecur3P@ss!')).toBe(false);
      });

      test('should not flag random string', () => {
        expect(isCommonPassword('Xk9pQ2mN!')).toBe(false);
      });

      test('should not flag empty string', () => {
        expect(isCommonPassword('')).toBe(false);
      });
    });

    describe('error handling', () => {
      test('should throw TypeError for null', () => {
        expect(() => isCommonPassword(null)).toThrow(TypeError);
      });

      test('should throw TypeError for undefined', () => {
        expect(() => isCommonPassword(undefined)).toThrow(TypeError);
      });

      test('should throw TypeError for number', () => {
        expect(() => isCommonPassword(12345678)).toThrow(TypeError);
      });
    });
  });

  describe('validateUserRegistration', () => {
    describe('valid registration', () => {
      test('should validate complete valid user', () => {
        const user = {
          username: 'john_doe',
          email: 'john@example.com',
          password: 'MyP@ssw0rd!'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(true);
        expect(result.errors).toEqual({});
      });

      test('should validate user with minimal valid data', () => {
        const user = {
          username: 'abc',
          email: 'a@b.c',
          password: 'Aa1!bcde'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(true);
      });
    });

    describe('invalid registration', () => {
      test('should reject user with invalid username', () => {
        const user = {
          username: '123',
          email: 'john@example.com',
          password: 'MyP@ssw0rd!'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.username).toBeDefined();
      });

      test('should reject user with invalid email', () => {
        const user = {
          username: 'john_doe',
          email: 'invalid-email',
          password: 'MyP@ssw0rd!'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.email).toBeDefined();
      });

      test('should reject user with weak password', () => {
        const user = {
          username: 'john_doe',
          email: 'john@example.com',
          password: 'weak'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.password).toBeDefined();
      });

      test('should reject user with common password', () => {
        const user = {
          username: 'john_doe',
          email: 'john@example.com',
          password: 'password'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.password).toBe('Password is too common and easily guessed');
      });

      test('should return multiple errors for multiple invalid fields', () => {
        const user = {
          username: 'ab',
          email: 'invalid',
          password: 'weak'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.username).toBeDefined();
        expect(result.errors.email).toBeDefined();
        expect(result.errors.password).toBeDefined();
      });

      test('should handle missing fields', () => {
        const user = {
          username: 'john_doe'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
      });

      test('should handle null user', () => {
        const result = validateUserRegistration(null);
        expect(result.isValid).toBe(false);
        expect(result.errors.general).toBe('User data must be an object');
      });

      test('should handle undefined user', () => {
        const result = validateUserRegistration(undefined);
        expect(result.isValid).toBe(false);
        expect(result.errors.general).toBe('User data must be an object');
      });

      test('should handle non-object user', () => {
        const result = validateUserRegistration('not an object');
        expect(result.isValid).toBe(false);
        expect(result.errors.general).toBe('User data must be an object');
      });
    });

    describe('edge cases', () => {
      test('should handle user with extra fields', () => {
        const user = {
          username: 'john_doe',
          email: 'john@example.com',
          password: 'MyP@ssw0rd!',
          extraField: 'ignored'
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(true);
      });

      test('should handle user with null fields', () => {
        const user = {
          username: null,
          email: null,
          password: null
        };
        const result = validateUserRegistration(user);
        expect(result.isValid).toBe(false);
        expect(result.errors.username).toBeDefined();
        expect(result.errors.email).toBeDefined();
        expect(result.errors.password).toBeDefined();
      });
    });
  });
});
