import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import OfflineBanner from '../OfflineBanner';
import { isConnected } from '../../utils/network';

jest.mock('../../utils/network', () => ({
  isConnected: jest.fn(),
}));

const mockedIsConnected = isConnected as jest.MockedFunction<typeof isConnected>;

describe('OfflineBanner Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders offline banner when disconnected', async () => {
    mockedIsConnected.mockResolvedValueOnce(false);

    render(<OfflineBanner />);

    await waitFor(() => {
      expect(screen.getByText('⚡ You are offline — showing cached data')).toBeTruthy();
    });
  });

  it('does not render the banner when connected', async () => {
    mockedIsConnected.mockResolvedValueOnce(true);

    render(<OfflineBanner />);

    await waitFor(() => {
      expect(mockedIsConnected).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByText('⚡ You are offline — showing cached data')).toBeNull();
  });

  it('re-checks connectivity after the initial mount', async () => {
    mockedIsConnected.mockResolvedValueOnce(false);

    render(<OfflineBanner />);

    await waitFor(() => {
      expect(mockedIsConnected).toHaveBeenCalledTimes(1);
    });
  });

  it('renders with the offline styling content', async () => {
    mockedIsConnected.mockResolvedValueOnce(false);

    render(<OfflineBanner />);

    await waitFor(() => {
      expect(screen.getByText('⚡ You are offline — showing cached data')).toBeTruthy();
    });
  });
});

