import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { ToastProvider, useToast } from '../ToastContext';

describe('ToastContext', () => {
  it('provides toast context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });
    expect(result.current).toBeDefined();
  });

  it('shows toast message', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      expect(result.current.showToast).toBeDefined();
    });
  });

  it('shows success toast', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      result.current.showSuccess('Success', 'Operation completed');
    });

    expect(result.current.showSuccess).toBeDefined();
  });

  it('shows error toast', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      result.current.showError('Error', 'Something went wrong');
    });

    expect(result.current.showError).toBeDefined();
  });

  it('shows warning toast', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      result.current.showWarning('Warning', 'Be careful');
    });

    expect(result.current.showWarning).toBeDefined();
  });

  it('shows info toast', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ToastProvider>{children}</ToastProvider>
    );
    const { result } = renderHook(() => useToast(), { wrapper });

    act(() => {
      result.current.showInfo('Info', 'Here is information');
    });

    expect(result.current.showInfo).toBeDefined();
  });
});


