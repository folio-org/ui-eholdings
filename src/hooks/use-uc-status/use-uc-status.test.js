import {
  QueryClient,
  QueryClientProvider,
} from 'react-query';

import {
  renderHook,
  waitFor,
} from '@folio/jest-config-stripes/testing-library/react';
import { useOkapiKy } from '@folio/stripes/core';

import { useUserUcStatus } from './use-uc-status';

const mockGet = jest.fn();
const mockExtend = jest.fn(() => ({ get: mockGet }));

const renderUseUserUcStatus = (props) => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return renderHook(() => useUserUcStatus(props), { wrapper });
};

const respondWith = (body) => mockGet.mockReturnValue({ json: jest.fn().mockResolvedValue(body) });
const failWithStatus = (status) => mockGet.mockReturnValue({
  json: jest.fn().mockRejectedValue(Object.assign(new Error('HTTP error'), { response: { status } })),
});

describe('Given useUserUcStatus', () => {
  beforeEach(() => {
    mockGet.mockReset();
    useOkapiKy.mockClear().mockReturnValue({
      extend: mockExtend,
    });
  });

  it('should request the status of the user\'s KB credentials', async () => {
    respondWith({ type: 'ucStatus', attributes: { connected: true } });

    const { result } = renderUseUserUcStatus();

    await waitFor(() => expect(result.current.data).toEqual({ connected: true }));
    expect(mockGet).toHaveBeenCalledWith('eholdings/uc/status');
  });

  it('should return the reason when not connected', async () => {
    respondWith({ type: 'ucStatus', attributes: { connected: false, reason: 'verificationFailed' } });

    const { result } = renderUseUserUcStatus();

    await waitFor(() => expect(result.current.data).toEqual({ connected: false, reason: 'verificationFailed' }));
    expect(result.current.isError).toBe(false);
  });

  describe('when the status request fails', () => {
    it('should report an error', async () => {
      failWithStatus(500);

      const { result } = renderUseUserUcStatus();

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.data).toBeNull();
    });
  });

  it('should not send a request when disabled', () => {
    renderUseUserUcStatus({ enabled: false });

    expect(mockGet).not.toHaveBeenCalled();
  });
});
