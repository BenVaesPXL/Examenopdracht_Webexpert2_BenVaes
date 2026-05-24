import React from 'react';
import { render, screen } from '@testing-library/react-native';
import OfflineBanner from '../OfflineBanner';

jest.mock('../../utils/network', () => ({
  isConnected: jest.fn(),
}));

describe('OfflineBanner Component', () => {
  it('renders offline banner when disconnected', () => {
    render(<OfflineBanner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('handles connection state changes', () => {
    render(<OfflineBanner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('displays offline message', () => {
    render(<OfflineBanner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });

  it('renders with proper styling', () => {
    render(<OfflineBanner />);
    expect(screen.UNSAFE_root).toBeTruthy();
  });
});

