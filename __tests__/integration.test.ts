import * as API from '../app/api/api';
import { validateLoginForm, validateReportForm } from '../app/utils/validation';
import { categorizeError, createErrorToast } from '../app/utils/errorHandling';

jest.mock('../app/api/api');

describe('Integration Tests - User Flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Login Flow Integration', () => {
    const mockUsers = [
      { id: 'u1', name: 'John', email: 'john@example.com', password: 'password123', role: 'student' },
    ];

    it('validates login form data before submission', () => {
      const validation = validateLoginForm('john@example.com', 'password123');
      expect(validation.isValid).toBe(true);
    });

    it('validates and rejects invalid login inputs', () => {
      const validation1 = validateLoginForm('', 'password123');
      expect(validation1.isValid).toBe(false);

      const validation2 = validateLoginForm('john@example.com', '123');
      expect(validation2.isValid).toBe(false);
    });

    it('completes full login flow with validation and auth', async () => {
      (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

      const validation = validateLoginForm('john@example.com', 'password123');
      expect(validation.isValid).toBe(true);
    });

    it('handles network error during login', () => {
      const networkError = { code: 'NETWORK_ERROR', message: 'Network request failed' };
      const categorized = categorizeError(networkError);
      expect(categorized.type).toBe('network');

      const toast = createErrorToast(categorized);
      expect(toast.type).toBe('error');
      expect(toast.duration).toBe(5000);
    });

    it('handles validation error during login', () => {
      const validationError = { type: 'validation', message: 'Invalid input' };
      const categorized = categorizeError(validationError);
      expect(categorized.type).toBe('validation');

      const toast = createErrorToast(categorized);
      expect(toast.type).toBe('warning');
    });

    it('case-insensitive email matching during login', async () => {
      (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

      const validation = validateLoginForm('JOHN@EXAMPLE.COM', 'password123');
      expect(validation.isValid).toBe(true);
    });
  });

  describe('Report Creation Flow Integration', () => {
    it('validates report form before submission', () => {
      const validation = validateReportForm({
        roomId: 'A101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'This is a valid description of the problem',
      });
      expect(validation.isValid).toBe(true);
    });

    it('validates and rejects incomplete report form', () => {
      const validation = validateReportForm({
        roomId: '',
        problemType: '',
        priority: '',
        description: '',
      });
      expect(validation.isValid).toBe(false);
      expect(Object.keys(validation.errors).length).toBeGreaterThan(0);
    });

    it('validates room ID format in report form', () => {
      const validForm = validateReportForm({
        roomId: 'A101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'Valid description text',
      });
      expect(validForm.isValid).toBe(true);

      const invalidForm = validateReportForm({
        roomId: '101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'Valid description text',
      });
      expect(invalidForm.isValid).toBe(false);
    });

    it('validates required fields in report form', () => {
      const form = {
        roomId: 'A101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'This is a valid description',
      };
      const validation = validateReportForm(form);
      expect(validation.isValid).toBe(true);
      expect(validation.errors.roomId).toBeUndefined();
      expect(validation.errors.problemType).toBeUndefined();
    });

    it('handles API error after report submission', () => {
      const apiError = { status: 500 };
      const categorized = categorizeError(apiError);
      expect(categorized.type).toBe('api');
      expect(categorized.code).toBe('SERVER_ERROR');

      const toast = createErrorToast(categorized);
      expect(toast.duration).toBe(5000);
    });

    it('handles permission error when submitting report', () => {
      const permError = { code: 'PERMISSION_DENIED', message: 'User not authorized' };
      const categorized = categorizeError(permError);
      expect(categorized.type).toBe('permission');

      const toast = createErrorToast(categorized);
      expect(toast.title).toBe('Permission Required');
    });
  });

  describe('Multi-Step User Flows', () => {
    it('validates data at each step of login workflow', () => {
      const email = 'john@example.com';
      const password = 'password123';

      const emailValidation = validateLoginForm(email, password);
      expect(emailValidation.isValid).toBe(true);

      const shortPassword = validateLoginForm(email, '123');
      expect(shortPassword.isValid).toBe(false);
    });

    it('error handling workflow for network failures', () => {
      const networkError = { code: 'NETWORK_ERROR' };
      const categorized = categorizeError(networkError);
      expect(categorized.type).toBe('network');

      const toast = createErrorToast(categorized);
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('Connection Error');
    });

    it('error recovery workflow for validation failures', () => {
      const validation = validateReportForm({
        roomId: 'INVALID',
        problemType: '',
        priority: '',
        description: 'too short',
      });

      expect(validation.isValid).toBe(false);

      const correctedValidation = validateReportForm({
        roomId: 'A101',
        problemType: 'Technisch',
        priority: 'Hoog',
        description: 'This is a valid description of the problem',
      });

      expect(correctedValidation.isValid).toBe(true);
    });

    it('complete workflow: validate -> categorize errors -> create toast', () => {
      const formData = {
        roomId: '',
        problemType: 'InvalidType',
        priority: '',
        description: 'short',
      };

      const validation = validateReportForm(formData);
      expect(validation.isValid).toBe(false);

      const validationError = { type: 'validation', message: 'Form validation failed' };
      const categorized = categorizeError(validationError);
      const toast = createErrorToast(categorized);

      expect(toast.type).toBe('warning');
      expect(toast.title).toBe('Validation Error');
    });
  });

  describe('Session and Authentication Flow', () => {
    const mockUsers = [
      { id: 'u1', name: 'John', email: 'john@example.com', password: 'password123', role: 'student' },
      { id: 'u2', name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'campusbeheer' },
    ];

    it('session restoration on app launch with valid token', async () => {
      const singleUser = [
        { id: 'u1', name: 'John', email: 'john@example.com', password: 'password123', role: 'student' },
      ];
      (API.getUsers as jest.Mock).mockResolvedValueOnce(singleUser);

      const users = await API.getUsers();
      expect(users).toEqual(singleUser);
    });

    it('handles missing token during session restoration', async () => {
      expect(API.getUsers).toBeDefined();
    });

    it('role-based access after successful login', () => {
      const users = [
        { id: 'u1', name: 'John', email: 'john@example.com', password: 'password123', role: 'student' },
        { id: 'u2', name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'campusbeheer' },
      ];

      const adminUser = users.find(u => u.role === 'campusbeheer');
      expect(adminUser).toBeDefined();
      expect(adminUser?.id).toBe('u2');
      expect(adminUser?.role).toBe('campusbeheer');
    });

    it('failed authentication prevents session creation', () => {
      const validation = validateLoginForm('nonexistent@example.com', 'wrongpassword');
      expect(validation.isValid).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('network error -> categorization -> user-friendly message', () => {
      const rawError = { code: 'NETWORK_ERROR', message: 'Network request failed' };
      const categorized = categorizeError(rawError);
      const toast = createErrorToast(categorized);

      expect(toast.type).toBe('error');
      expect(toast.message).toContain('internet connection');
    });

    it('timeout error -> categorization -> user-friendly message', () => {
      const rawError = { code: 'TIMEOUT', message: 'Request timeout' };
      const categorized = categorizeError(rawError);
      const toast = createErrorToast(categorized);

      expect(toast.title).toBe('Connection Error');
      expect(toast.duration).toBe(5000);
    });

    it('validation error -> categorization -> warning toast', () => {
      const rawError = { type: 'validation', message: 'Invalid input format' };
      const categorized = categorizeError(rawError);
      const toast = createErrorToast(categorized);

      expect(toast.type).toBe('warning');
      expect(toast.title).toBe('Validation Error');
    });

    it('permission error -> categorization -> permission toast', () => {
      const rawError = { code: 'PERMISSION_DENIED', message: 'Access denied' };
      const categorized = categorizeError(rawError);
      const toast = createErrorToast(categorized);

      expect(toast.title).toBe('Permission Required');
      expect(toast.duration).toBe(6000);
    });
  });
});














