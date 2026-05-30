import { isConnected } from '../network';
import * as Network from 'expo-network';

jest.mock('expo-network');

describe('Network Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns true when connected and internet reachable', async () => {
    (Network.getNetworkStateAsync as jest.Mock).mockResolvedValueOnce({
      isConnected: true,
      isInternetReachable: true,
    });

    const result = await isConnected();
    expect(result).toBe(true);
  });

  it('returns false when not connected', async () => {
    (Network.getNetworkStateAsync as jest.Mock).mockResolvedValueOnce({
      isConnected: false,
      isInternetReachable: true,
    });

    const result = await isConnected();
    expect(result).toBe(false);
  });

  it('returns false when internet not reachable', async () => {
    (Network.getNetworkStateAsync as jest.Mock).mockResolvedValueOnce({
      isConnected: true,
      isInternetReachable: false,
    });

    const result = await isConnected();
    expect(result).toBe(false);
  });

  it('returns false on error', async () => {
    (Network.getNetworkStateAsync as jest.Mock).mockRejectedValueOnce(
      new Error('Network error')
    );

    const result = await isConnected();
    expect(result).toBe(false);
  });

  it('returns false when both disconnected', async () => {
    (Network.getNetworkStateAsync as jest.Mock).mockResolvedValueOnce({
      isConnected: false,
      isInternetReachable: false,
    });

    const result = await isConnected();
    expect(result).toBe(false);
  });
});

