import React from 'react';
import { render, screen } from '@testing-library/react-native';
import ToastNotification from '../ToastNotification';
import { ToastMessage } from '../../utils/errorHandling';

describe('ToastNotification Component', () => {
  const mockToast: ToastMessage = {
    id: 'toast-1',
    type: 'success',
    title: 'Success!',
    message: 'Operation completed',
    duration: 3000,
  };

  const mockOnHide = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders success toast', () => {
    render(
      <ToastNotification
        toast={mockToast}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders error toast', () => {
    const errorToast: ToastMessage = {
      ...mockToast,
      type: 'error',
      title: 'Error!',
      duration: 5000,
    };
    render(
      <ToastNotification
        toast={errorToast}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders warning toast', () => {
    const warningToast: ToastMessage = {
      ...mockToast,
      type: 'warning',
      title: 'Warning!',
      duration: 4000,
    };
    render(
      <ToastNotification
        toast={warningToast}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders info toast', () => {
    const infoToast: ToastMessage = {
      ...mockToast,
      type: 'info',
      title: 'Info',
      duration: 4000,
    };
    render(
      <ToastNotification
        toast={infoToast}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('handles with custom duration', () => {
    const customToast: ToastMessage = {
      ...mockToast,
      duration: 2000,
    };
    render(
      <ToastNotification
        toast={customToast}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('handles without message', () => {
    const toastWithoutMessage: ToastMessage = {
      id: 'toast-2',
      type: 'info',
      title: 'Only Title',
      duration: 3000,
    };
    render(
      <ToastNotification
        toast={toastWithoutMessage}
        onHide={mockOnHide}
      />
    );
    expect(screen.UNSAFE_root).toBeTruthy();
  });
});


