import {
  validateEmail,
  validateRoomId,
  validateRequired,
  validateTextLength,
  validateDescription,
  validateSchoolEmail,
  validateProblemType,
  validatePriority,
  validateReportForm,
  validateLoginForm,
  validateRegistrationForm,
  sanitizeText,
} from '../validation';

describe('validation utilities', () => {
  describe('validateEmail', () => {
    it('accepts valid email', () => {
      expect(validateEmail('test@example.com').isValid).toBe(true);
    });

    it('rejects empty email', () => {
      const res = validateEmail('');
      expect(res.isValid).toBe(false);
      expect(res.error).toBeDefined();
    });

    it('rejects invalid format', () => {
      expect(validateEmail('invalid-email').isValid).toBe(false);
    });
  });

  describe('validateRoomId', () => {
    it('accepts correct format like A101', () => {
      expect(validateRoomId('A101').isValid).toBe(true);
    });

    it('rejects empty and wrong format', () => {
      expect(validateRoomId('').isValid).toBe(false);
      expect(validateRoomId('101').isValid).toBe(false);
    });
  });

  describe('validateTextLength and description', () => {
    it('enforces min and max length', () => {
      expect(validateTextLength('hello', 1, 10).isValid).toBe(true);
      expect(validateTextLength('hi', 3, 10, 'Field').isValid).toBe(false);
      const long = 'a'.repeat(501);
      expect(validateDescription(long).isValid).toBe(false);
    });
  });

  describe('validateSchoolEmail', () => {
    it('allows empty optional field', () => {
      expect(validateSchoolEmail('').isValid).toBe(true);
    });

    it('accepts student pxl emails', () => {
      expect(validateSchoolEmail('user@student.pxl.be').isValid).toBe(true);
      expect(validateSchoolEmail('user@pxl.be').isValid).toBe(true);
    });

    it('rejects other domains', () => {
      expect(validateSchoolEmail('user@gmail.com').isValid).toBe(false);
    });
  });

  describe('validateProblemType & validatePriority', () => {
    it('accepts known problem types and priorities', () => {
      expect(validateProblemType('Technisch').isValid).toBe(true);
      expect(validateProblemType('Netwerk').isValid).toBe(true);
      expect(validatePriority('Laag').isValid).toBe(true);
      expect(validatePriority('Hoog').isValid).toBe(true);
    });

    it('rejects unknown values', () => {
      expect(validateProblemType('Wrong').isValid).toBe(false);
      expect(validatePriority('').isValid).toBe(false);
    });
  });

  describe('validateReportForm', () => {
    it('validates a correct report form', () => {
      const result = validateReportForm({
        roomId: 'A101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'This is a valid description of the problem',
      });
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors).length).toBe(0);
    });

    it('returns errors for empty fields', () => {
      const result = validateReportForm({
        roomId: '',
        problemType: '',
        priority: '',
        description: '',
      });
      expect(result.isValid).toBe(false);
      expect(Object.keys(result.errors).length).toBeGreaterThan(0);
    });
  });

  describe('validateLoginForm', () => {
    it('accepts valid login data', () => {
      const r = validateLoginForm('user@example.com', 'password123');
      expect(r.isValid).toBe(true);
    });

    it('rejects short password and empty email', () => {
      expect(validateLoginForm('', 'password').isValid).toBe(false);
      expect(validateLoginForm('user@example.com', '123').isValid).toBe(false);
    });
  });

  describe('validateRegistrationForm', () => {
    it('accepts valid registration data', () => {
      const r = validateRegistrationForm({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });
      expect(r.isValid).toBe(true);
    });

    it('detects mismatched passwords and short name', () => {
      const r = validateRegistrationForm({
        name: 'J',
        email: 'bad',
        password: 'pwd',
        confirmPassword: 'no',
      });
      expect(r.isValid).toBe(false);
      expect(Object.keys(r.errors).length).toBeGreaterThan(0);
    });
  });

  describe('sanitizeText', () => {
    it('trims and collapses whitespace', () => {
      expect(sanitizeText('  hello   world  ')).toBe('hello world');
      expect(sanitizeText('\thello\nworld')).toBe('hello world');
    });
  });
});

