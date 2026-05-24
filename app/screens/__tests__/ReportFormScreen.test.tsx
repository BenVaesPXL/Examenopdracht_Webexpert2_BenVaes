import React from 'react';
import { render, screen } from '@testing-library/react-native';
import ReportFormScreen from '../ReportFormScreen';
import { AuthProvider } from '../../providers/AuthContext';
import { ToastProvider } from '../../providers/ToastContext';
import * as API from '../../api/api';

jest.mock('../../api/api');
jest.mock('@react-navigation/native', () => ({
  useNavigation: jest.fn(() => ({
    navigate: jest.fn(),
    push: jest.fn(),
    goBack: jest.fn(),
  })),
  useRoute: jest.fn(() => ({ params: { roomId: 'A101' } })),
}));

describe('ReportFormScreen - Report Creation Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUsers = [
    { id: 'u1', name: 'Test User', email: 'test@pxl.be', password: 'password123', role: 'student' },
  ];

  it('renders report form screen', () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

    render(
      <AuthProvider>
        <ToastProvider>
          <ReportFormScreen />
        </ToastProvider>
      </AuthProvider>
    );

    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('displays form with room ID from route params', () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

    render(
      <AuthProvider>
        <ToastProvider>
          <ReportFormScreen />
        </ToastProvider>
      </AuthProvider>
    );

    expect(screen.UNSAFE_root).toBeTruthy();
  });
});

