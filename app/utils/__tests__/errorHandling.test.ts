import {
  categorizeError,
  createErrorToast,
  createSuccessToast,
  createInfoToast,
  createWarningToast,
  handleApiError,
  handleFormError,
  handleNetworkError,
  getErrorMessage,
  createErrorBoundaryToast,
  ERROR_MESSAGES,
} from '../errorHandling';

describe('Error Handling Utilities', () => {
  describe('categorizeError', () => {
    it('categorizes network errors correctly', () => {
      const error = { code: 'NETWORK_ERROR', message: 'Network request failed' };
      const result = categorizeError(error);
      expect(result.type).toBe('network');
      expect(result.code).toBe('NETWORK_ERROR');
      expect(result.message).toContain('internet connection');
    });

    it('categorizes timeout errors', () => {
      const error = { code: 'TIMEOUT', message: 'Request timeout' };
      const result = categorizeError(error);
      expect(result.type).toBe('network');
      expect(result.code).toBe('TIMEOUT');
    });

    it('categorizes permission errors', () => {
      const error = { code: 'PERMISSION_DENIED', message: 'permission denied' };
      const result = categorizeError(error);
      expect(result.type).toBe('permission');
      expect(result.code).toBe('PERMISSION_DENIED');
    });

    it('categorizes 400 bad request errors', () => {
      const error = { status: 400 };
      const result = categorizeError(error);
      expect(result.type).toBe('api');
      expect(result.code).toBe('BAD_REQUEST');
    });

    it('categorizes 401 unauthorized errors', () => {
      const error = { status: 401 };
      const result = categorizeError(error);
      expect(result.code).toBe('UNAUTHORIZED');
      expect(result.message).toContain('log in');
    });

    it('categorizes 403 forbidden errors', () => {
      const error = { status: 403 };
      const result = categorizeError(error);
      expect(result.code).toBe('FORBIDDEN');
      expect(result.message).toContain('permission');
    });

    it('categorizes 404 not found errors', () => {
      const error = { status: 404 };
      const result = categorizeError(error);
      expect(result.code).toBe('NOT_FOUND');
    });

    it('categorizes 500 server errors', () => {
      const error = { status: 500 };
      const result = categorizeError(error);
      expect(result.code).toBe('SERVER_ERROR');
    });

    it('categorizes validation errors', () => {
      const error = { type: 'validation', message: 'Invalid input' };
      const result = categorizeError(error);
      expect(result.type).toBe('validation');
      expect(result.code).toBe('VALIDATION_ERROR');
    });

    it('defaults to system error for unknown errors', () => {
      const error = { message: 'Unknown error' };
      const result = categorizeError(error);
      expect(result.type).toBe('system');
      expect(result.code).toBe('SYSTEM_ERROR');
    });
  });

  describe('createErrorToast', () => {
    it('creates network error toast', () => {
      const appError = { type: 'network' as const, message: 'No connection', code: 'NETWORK_ERROR' };
      const toast = createErrorToast(appError);
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('Connection Error');
      expect(toast.duration).toBe(5000);
    });

    it('creates permission error toast', () => {
      const appError = { type: 'permission' as const, message: 'Access denied', code: 'PERMISSION_DENIED' };
      const toast = createErrorToast(appError);
      expect(toast.title).toBe('Permission Required');
      expect(toast.duration).toBe(6000);
    });

    it('creates validation error toast', () => {
      const appError = { type: 'validation' as const, message: 'Invalid email', code: 'VALIDATION_ERROR' };
      const toast = createErrorToast(appError);
      expect(toast.type).toBe('warning');
      expect(toast.title).toBe('Validation Error');
    });

    it('creates api error toast', () => {
      const appError = { type: 'api' as const, message: 'Server error', code: 'API_ERROR' };
      const toast = createErrorToast(appError);
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('API Error');
    });

    it('includes unique id in toast', () => {
      const appError = { type: 'system' as const, message: 'Error', code: 'SYSTEM_ERROR' };
      const toast = createErrorToast(appError);
      expect(toast.id).toBeDefined();
      expect(typeof toast.id).toBe('string');
    });
  });

  describe('createSuccessToast', () => {
    it('creates success toast with title only', () => {
      const toast = createSuccessToast('Success');
      expect(toast.type).toBe('success');
      expect(toast.title).toBe('Success');
      expect(toast.duration).toBe(3000);
    });

    it('creates success toast with title and message', () => {
      const toast = createSuccessToast('Report Created', 'Your report was saved successfully');
      expect(toast.message).toBe('Your report was saved successfully');
    });
  });

  describe('createInfoToast', () => {
    it('creates info toast', () => {
      const toast = createInfoToast('Info Title', 'Info message');
      expect(toast.type).toBe('info');
      expect(toast.duration).toBe(4000);
    });
  });

  describe('createWarningToast', () => {
    it('creates warning toast', () => {
      const toast = createWarningToast('Warning', 'Be careful');
      expect(toast.type).toBe('warning');
      expect(toast.duration).toBe(4000);
    });
  });

  describe('handleApiError', () => {
    it('categorizes and creates error toast for API errors', () => {
      const error = { status: 500 };
      const toast = handleApiError(error);
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('API Error');
    });
  });

  describe('handleFormError', () => {
    it('creates form validation error toast', () => {
      const error = { type: 'validation', message: 'Invalid form' };
      const toast = handleFormError(error, 'login');
      expect(toast.type).toBe('warning');
      expect(toast.title).toBe('Form Validation Error');
    });

    it('creates error toast for non-validation form errors', () => {
      const error = { status: 500 };
      const toast = handleFormError(error);
      expect(toast.type).toBe('error');
    });
  });

  describe('handleNetworkError', () => {
    it('creates network error toast with retry suggestion', () => {
      const error = { code: 'NETWORK_ERROR', message: 'No network' };
      const toast = handleNetworkError(error);
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('Network Error');
      expect(toast.message).toContain('internet connection');
      expect(toast.duration).toBe(6000);
    });

    it('creates error toast for non-network errors', () => {
      const error = { status: 500 };
      const toast = handleNetworkError(error);
      expect(toast.type).toBe('error');
    });
  });

  describe('getErrorMessage', () => {
    it('returns offline message', () => {
      const msg = getErrorMessage('OFFLINE');
      expect(msg).toBe(ERROR_MESSAGES.OFFLINE);
      expect(msg).toContain('offline');
    });

    it('returns login failed message', () => {
      const msg = getErrorMessage('LOGIN_FAILED');
      expect(msg).toContain('credentials');
    });

    it('returns invalid email message', () => {
      const msg = getErrorMessage('INVALID_EMAIL');
      expect(msg).toContain('email');
    });

    it('returns password too short message', () => {
      const msg = getErrorMessage('PASSWORD_TOO_SHORT');
      expect(msg).toContain('6 characters');
    });

    it('returns unknown error for invalid code', () => {
      const msg = getErrorMessage('UNKNOWN_ERROR' as any);
      expect(msg).toBeDefined();
    });
  });

  describe('createErrorBoundaryToast', () => {
    it('creates error boundary toast', () => {
      const toast = createErrorBoundaryToast();
      expect(toast.type).toBe('error');
      expect(toast.title).toBe('Application Error');
      expect(toast.duration).toBe(8000);
    });
  });
});

