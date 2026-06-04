import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../AuthContext';
import * as SecureStore from 'expo-secure-store';
import * as API from '../../api/api';

jest.mock('../../api/api', () => ({
  getUsers: jest.fn(),
}));

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockUsers = [
    { id: 'u1', name: 'John', email: 'john@example.com', password: 'password123', role: 'student' },
    { id: 'u2', name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'campusbeheer' },
  ];

  const mockAuthUserJson = JSON.stringify(mockUsers[0]);

  it('should initialize with no user and loading true', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.currentUser).toBeNull();
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('should clear loading after the initial session check', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('should restore session on mount if stored user exists', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(mockAuthUserJson);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.currentUser).toEqual(mockUsers[0]);
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('auth_user');
  });

  it('should clear loading if no stored token on mount', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.currentUser).toBeNull();
  });

  it('should login user with correct credentials', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValueOnce(undefined);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('john@example.com', 'password123');
    });

    expect(result.current.currentUser).toEqual(mockUsers[0]);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth_user', JSON.stringify(mockUsers[0]));
  });

  it('should reject login with wrong password', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(async () => {
      await act(async () => {
        await result.current.login('john@example.com', 'wrongpassword');
      });
    }).rejects.toThrow('Invalid email or password');

    expect(result.current.currentUser).toBeNull();
  });

  it('should reject login with non-existent email', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await expect(async () => {
      await act(async () => {
        await result.current.login('unknown@example.com', 'password123');
      });
    }).rejects.toThrow('Invalid email or password');

    expect(result.current.currentUser).toBeNull();
  });

  it('should logout and clear secure store', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValueOnce(undefined);
    (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValueOnce(undefined);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('john@example.com', 'password123');
    });

    expect(result.current.currentUser).toEqual(mockUsers[0]);

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.currentUser).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth_user');
  });

  it('should identify campusbeheer role correctly', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValueOnce(undefined);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('admin@example.com', 'admin123');
    });

    expect(result.current.currentUser?.role).toBe('campusbeheer');
    expect(result.current.isCampusbeheer).toBe(true);
  });

  it('should handle case-insensitive email on login', async () => {
    (API.getUsers as jest.Mock).mockResolvedValueOnce(mockUsers);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValueOnce(undefined);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login('JOHN@EXAMPLE.COM', 'password123');
    });

    expect(result.current.currentUser).toEqual(mockUsers[0]);
  });
});

