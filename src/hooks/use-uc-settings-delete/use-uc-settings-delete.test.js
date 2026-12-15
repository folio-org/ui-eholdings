import {
  QueryClient,
  QueryClientProvider,
} from 'react-query';

import {
  act,
  renderHook,
  waitFor,
} from '@folio/jest-config-stripes/testing-library/react';
import { useOkapiKy } from '@folio/stripes/core';

import { useUcSettingsDelete } from './use-uc-settings-delete';

const credentialsId = 'credentials-id';

const mockDelete = jest.fn();
const mockExtend = jest.fn(() => ({ delete: mockDelete }));

const renderUseUcSettingsDelete = (props) => {
  const queryClient = new QueryClient();
  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return renderHook(() => useUcSettingsDelete(props), { wrapper });
};

describe('Given useUcSettingsDelete', () => {
  beforeEach(() => {
    mockDelete.mockReset();
    useOkapiKy.mockClear().mockReturnValue({
      extend: mockExtend,
    });
  });

  it('should delete the settings of the KB credentials and report success', async () => {
    mockDelete.mockResolvedValue({});
    const onSuccess = jest.fn();
    const onError = jest.fn();

    const { result } = renderUseUcSettingsDelete({ onSuccess, onError });

    act(() => result.current.deleteUcSettings(credentialsId));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(mockDelete).toHaveBeenCalledWith(`eholdings/kb-credentials/${credentialsId}/uc`);
    expect(onError).not.toHaveBeenCalled();
  });

  it('should report a failure', async () => {
    mockDelete.mockRejectedValue(new Error('HTTP error'));
    const onSuccess = jest.fn();
    const onError = jest.fn();

    const { result } = renderUseUcSettingsDelete({ onSuccess, onError });

    act(() => result.current.deleteUcSettings(credentialsId));

    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
