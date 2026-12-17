import {
  QueryClient,
  QueryClientProvider,
} from 'react-query';

import {
  renderHook,
  waitFor,
} from '@folio/jest-config-stripes/testing-library/react';
import { useOkapiKy } from '@folio/stripes/core';

import {
  useUcStatus,
  useUserUcStatus,
} from './use-uc-status';

const credentialsId = 'credentials-id';

const mockGet = jest.fn();
const mockExtend = jest.fn(() => ({ get: mockGet }));

const renderUseUcStatus = (props) => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return renderHook(() => useUcStatus(props), { wrapper });
};

const respondWith = (body) => mockGet.mockReturnValue({ json: jest.fn().mockResolvedValue(body) });
const failWithStatus = (status) => mockGet.mockReturnValue({
  json: jest.fn().mockRejectedValue(Object.assign(new Error('HTTP error'), { response: { status } })),
});

describe('Given useUcStatus', () => {
  beforeEach(() => {
    mockGet.mockReset();
    useOkapiKy.mockClear().mockReturnValue({
      extend: mockExtend,
    });
  });

  it('should request the status of the KB credentials', async () => {
    respondWith({ type: 'ucStatus', attributes: { connected: true } });

    const { result } = renderUseUcStatus({ credentialsId });

    await waitFor(() => expect(result.current.data).toEqual({ connected: true }));
    expect(mockGet).toHaveBeenCalledWith(`eholdings/kb-credentials/${credentialsId}/uc/status`);
  });

  it('should return the reason when not connected', async () => {
    respondWith({ type: 'ucStatus', attributes: { connected: false, reason: 'authenticationFailed' } });

    const { result } = renderUseUcStatus({ credentialsId });

    await waitFor(() => expect(result.current.data).toEqual({ connected: false, reason: 'authenticationFailed' }));
  });

  describe('when Usage Consolidation is not set up', () => {
    it('should return not connected with the reason', async () => {
      respondWith({ type: 'ucStatus', attributes: { connected: false, reason: 'notEnabled' } });

      const { result } = renderUseUcStatus({ credentialsId });

      await waitFor(() => expect(result.current.data).toEqual({ connected: false, reason: 'notEnabled' }));
      expect(result.current.isError).toBe(false);
    });
  });

  describe('when the status request fails', () => {
    it('should report an error', async () => {
      failWithStatus(500);

      const { result } = renderUseUcStatus({ credentialsId });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.data).toBeNull();
    });
  });

  describe('when disabled', () => {
    it('should not send a request', () => {
      renderUseUcStatus({ credentialsId, enabled: false });

      expect(mockGet).not.toHaveBeenCalled();
    });
  });
});

describe('Given useUserUcStatus', () => {
  beforeEach(() => {
    mockGet.mockReset();
    useOkapiKy.mockClear().mockReturnValue({
      extend: mockExtend,
    });
  });

  const renderUseUserUcStatus = (props) => {
    const queryClient = new QueryClient();
    const wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );

    return renderHook(() => useUserUcStatus(props), { wrapper });
  };

  it('should request the status of the user\'s KB credentials', async () => {
    respondWith({ type: 'ucStatus', attributes: { connected: false, reason: 'verificationFailed' } });

    const { result } = renderUseUserUcStatus();

    await waitFor(() => expect(result.current.data).toEqual({ connected: false, reason: 'verificationFailed' }));
    expect(mockGet).toHaveBeenCalledWith('eholdings/uc/status');
  });

  it('should not send a request when disabled', () => {
    renderUseUserUcStatus({ enabled: false });

    expect(mockGet).not.toHaveBeenCalled();
  });
});
