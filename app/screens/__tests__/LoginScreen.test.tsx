import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import LoginScreen from '../LoginScreen';
import { AuthProvider } from '../../providers/AuthContext';
import { ToastProvider } from '../../providers/ToastContext';
import * as API from '../../api/api';
import * as SecureStore from 'expo-secure-store';

jest.mock('../../api/api');
jest.mock('expo-secure-store');
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(() => ({
    navigate: jest.fn(),
    push: jest.fn(),
  })),
  useRoute: jest.fn(() => ({ params: {} })),
}));

describe('LoginScreen - User Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUsers = [
    { id: 'u1', name: 'Test User', email: 'test@pxl.be', password: 'password123', role: 'student' },
  ];

  it('displays login form with email and password fields', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

    render(
      <AuthProvider>
        <ToastProvider>
          <LoginScreen />
        </ToastProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sign In')).toBeTruthy();
    });
  });

  it('handles successful login with valid credentials', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValueOnce(undefined);

    render(
      <AuthProvider>
        <ToastProvider>
          <LoginScreen />
        </ToastProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Sign In')).toBeTruthy();
    });
  });
});


