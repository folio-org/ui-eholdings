import { MemoryRouter } from 'react-router-dom';
import noop from 'lodash/noop';

import {
  render,
  cleanup,
  act,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

import SettingsUsageConsolidationRoute from './settings-usage-consolidation-route';
import Harness from '../../test/jest/helpers/harness';
import {
  useUcSettingsDelete,
  useUcStatus,
} from '../hooks';
import {
  getCurrencies,
  getUcCredentials,
  getUcCredentialsClientId,
  getUcCredentialsClientSecret,
  getUsageConsolidation,
  patchUsageConsolidation,
  postUsageConsolidation,
  updateUcCredentials,
} from '../redux/actions';

const fakeAction = { type: 'FAKE_ACTION' };
const mockRefetchStatus = jest.fn();

const notEnabledStatus = { connected: false, reason: 'notEnabled' };

const mockStatus = (status = {}) => useUcStatus.mockReturnValue({
  data: null,
  isLoading: false,
  isError: false,
  refetch: mockRefetchStatus,
  ...status,
});

jest.mock('../hooks', () => ({
  ...jest.requireActual('../hooks'),
  useUcStatus: jest.fn(),
  useUcSettingsDelete: jest.fn(),
}));

const mockDeleteUcSettings = jest.fn();

jest.mock('../redux/actions', () => ({
  ...jest.requireActual('../redux/actions'),
  getUsageConsolidation: jest.fn(),
  patchUsageConsolidation: jest.fn(),
  postUsageConsolidation: jest.fn(),
  getCurrencies: jest.fn(),
  getUcCredentials: jest.fn(),
  getUcCredentialsClientId: jest.fn(),
  getUcCredentialsClientSecret: jest.fn(),
  updateUcCredentials: jest.fn(),
}));

const currencies = {
  isLoading: false,
  items: [{
    attributes: {
      code: 'AFN',
      description: 'Afghan Afghani',
    },
  }, {
    attributes: {
      code: 'ALL',
      description: 'Albanian Lek',
    },
  }],
  errors: [],
};
const ucCredentials = {
  isPresent: false,
  isLoading: false,
  isFailed: false,
  isUpdated: false,
  isClientIdLoading: false,
  isClientIdLoaded: false,
  isClientIdFailed: false,
  isClientSecretLoading: false,
  isClientSecretLoaded: false,
  isClientSecretFailed: false,
  data: {},
  errors: [],
};
const usageConsolidation = {
  isLoading: false,
  isLoaded: false,
  isFailed: false,
  hasSaved: false,
  data: {},
  errors: [],
};

const renderSettingsUsageConsolidationRoute = ({ harnessProps = {}, props = {} }) => render(
  <MemoryRouter>
    <Harness
      storeInitialState={{
        data: {
          currencies,
          ucCredentials,
          usageConsolidation,
        },
      }}
      {...harnessProps}
    >
      <SettingsUsageConsolidationRoute
        getUsageConsolidation={noop}
        patchUsageConsolidation={noop}
        postUsageConsolidation={noop}
        getCurrencies={noop}
        getUcCredentials={noop}
        getUcCredentialsClientId={noop}
        getUcCredentialsClientSecret={noop}
        updateUcCredentials={noop}
        {...props}
      />
    </Harness>
  </MemoryRouter>
);

describe('Given SettingsUsageConsolidationRoute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getUsageConsolidation.mockClear().mockReturnValue(fakeAction);
    patchUsageConsolidation.mockClear().mockReturnValue(fakeAction);
    postUsageConsolidation.mockClear().mockReturnValue(fakeAction);
    getCurrencies.mockClear().mockReturnValue(fakeAction);
    getUcCredentials.mockClear().mockReturnValue(fakeAction);
    getUcCredentialsClientId.mockClear().mockReturnValue(fakeAction);
    getUcCredentialsClientSecret.mockClear().mockReturnValue(fakeAction);
    updateUcCredentials.mockClear().mockReturnValue(fakeAction);
    mockStatus({ data: { connected: true } });
    mockRefetchStatus.mockResolvedValue({ data: notEnabledStatus });
    useUcSettingsDelete.mockReturnValue({ deleteUcSettings: mockDeleteUcSettings, isLoading: false });
  });

  afterEach(cleanup);

  it('should handle getCurrencies', async () => {
    await act(async () => {
      await renderSettingsUsageConsolidationRoute({
        props: { getCurrencies },
      });
    });

    expect(getCurrencies).toHaveBeenCalled();
  });

  it('should handle getUcCredentials', async () => {
    await act(async () => {
      await renderSettingsUsageConsolidationRoute({
        props: { getUcCredentials },
      });
    });

    expect(getUcCredentials).toHaveBeenCalled();
  });

  it('should handle getUcCredentialsClientId', async () => {
    await act(async () => {
      await renderSettingsUsageConsolidationRoute({
        props: { getUcCredentialsClientId },
      });
    });

    expect(getUcCredentialsClientId).toHaveBeenCalled();
  });

  it('should handle getUcCredentialsClientSecret', async () => {
    await act(async () => {
      await renderSettingsUsageConsolidationRoute({
        props: { getUcCredentialsClientSecret },
      });
    });

    expect(getUcCredentialsClientSecret).toHaveBeenCalled();
  });

  describe('when usage consolidation is loading', () => {
    it('should show spinner', () => {
      const { container } = renderSettingsUsageConsolidationRoute({
        harnessProps: {
          storeInitialState: {
            data: {
              currencies,
              ucCredentials,
              usageConsolidation: {
                ...usageConsolidation,
                isLoading: true,
              },
            },
          },
        },
      });

      expect(container.querySelector('.icon-spinner-ellipsis')).toBeDefined();
    });
  });

  const enabledState = (overrides = {}) => ({
    storeInitialState: {
      data: {
        currencies,
        ucCredentials: overrides.ucCredentials || ucCredentials,
        usageConsolidation: {
          ...usageConsolidation,
          isLoaded: true,
          data: { credentialsId: 'id' },
          ...overrides.usageConsolidation,
        },
      },
    },
  });

  describe('when Usage Consolidation is not enabled', () => {
    const savedCredentials = {
      ...ucCredentials,
      isPresent: true,
      data: {
        clientId: 'client-id',
        clientSecret: 'client-secret',
      },
    };
    const notEnabledState = (credentials = ucCredentials) => ({
      storeInitialState: {
        data: {
          currencies,
          ucCredentials: credentials,
          usageConsolidation: {
            ...usageConsolidation,
            errors: [{ title: 'Usage Consolidation is not enabled for KB credentials with id [id]' }],
          },
        },
      },
    });
    const expectedDefaultSettings = {
      credentialsId: undefined,
      data: {
        type: 'ucSettings',
        attributes: {
          currency: 'USD',
          platformType: 'all',
          startMonth: 'jan',
        },
      },
    };

    beforeEach(() => {
      mockStatus({ data: notEnabledStatus });
    });

    it('should show only the API credentials and Enable', async () => {
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState() });
      });

      expect(queries.getByTestId('uc-enable-button')).toBeDefined();
      expect(queries.queryByTestId('uc-kb-settings-section')).toBeNull();
    });

    describe('and Enable is clicked with new credentials', () => {
      it('should save the credentials, then create the settings with defaults', async () => {
        let queries;

        await act(async () => {
          queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState() });
        });

        fireEvent.change(queries.getByTestId('field-clientId'), { target: { value: 'client-id' } });
        fireEvent.change(queries.getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
        fireEvent.click(queries.getByTestId('uc-enable-button'));

        expect(updateUcCredentials).toHaveBeenCalledWith({
          type: 'ucCredentials',
          attributes: {
            clientId: 'client-id',
            clientSecret: 'client-secret',
          },
        });
        expect(postUsageConsolidation).not.toHaveBeenCalled();

        mockRefetchStatus.mockResolvedValue({ data: notEnabledStatus });

        await act(async () => {
          queries.rerender(
            <MemoryRouter>
              <Harness {...notEnabledState({ ...savedCredentials, isUpdated: true })}>
                <SettingsUsageConsolidationRoute />
              </Harness>
            </MemoryRouter>
          );
        });

        expect(mockRefetchStatus).toHaveBeenCalledTimes(1);
        expect(postUsageConsolidation).toHaveBeenCalledWith(expectedDefaultSettings);
      });

      it('should not create the settings when the credentials are rejected', async () => {
        let queries;

        await act(async () => {
          queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState() });
        });

        fireEvent.change(queries.getByTestId('field-clientId'), { target: { value: 'client-id' } });
        fireEvent.change(queries.getByTestId('field-clientSecret'), { target: { value: 'wrong' } });
        fireEvent.click(queries.getByTestId('uc-enable-button'));

        await act(async () => {
          queries.rerender(
            <MemoryRouter>
              <Harness {...notEnabledState({ ...ucCredentials, isFailed: true })}>
                <SettingsUsageConsolidationRoute />
              </Harness>
            </MemoryRouter>
          );
        });

        expect(postUsageConsolidation).not.toHaveBeenCalled();
        expect(queries.queryByTestId('uc-kb-settings-section')).toBeNull();
      });
    });

    describe('and the status checked after saving the credentials shows the KB has settings', () => {
      it('should not create the settings again', async () => {
        let queries;

        await act(async () => {
          queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState() });
        });

        fireEvent.change(queries.getByTestId('field-clientId'), { target: { value: 'client-id' } });
        fireEvent.change(queries.getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
        fireEvent.click(queries.getByTestId('uc-enable-button'));

        mockRefetchStatus.mockResolvedValue({ data: { connected: false, reason: 'verificationFailed' } });

        await act(async () => {
          queries.rerender(
            <MemoryRouter>
              <Harness {...notEnabledState({ ...savedCredentials, isUpdated: true })}>
                <SettingsUsageConsolidationRoute />
              </Harness>
            </MemoryRouter>
          );
        });

        expect(mockRefetchStatus).toHaveBeenCalledTimes(1);
        expect(postUsageConsolidation).not.toHaveBeenCalled();
      });
    });

    describe('and Enable is clicked again after changed credentials were rejected', () => {
      it('should try to save the credentials again, not create the settings', async () => {
        const oldCredentials = {
          ...ucCredentials,
          isPresent: true,
          data: { clientId: 'client-id', clientSecret: 'old-secret' },
        };
        let queries;

        await act(async () => {
          queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState(oldCredentials) });
        });

        fireEvent.change(queries.getByTestId('field-clientSecret'), { target: { value: 'wrong-secret' } });
        fireEvent.click(queries.getByTestId('uc-enable-button'));

        // rejected: the saved credentials are still the old ones
        await act(async () => {
          queries.rerender(
            <MemoryRouter>
              <Harness {...notEnabledState({ ...oldCredentials, isFailed: true })}>
                <SettingsUsageConsolidationRoute />
              </Harness>
            </MemoryRouter>
          );
        });

        fireEvent.click(queries.getByTestId('uc-enable-button'));

        expect(updateUcCredentials).toHaveBeenCalledTimes(2);
        expect(updateUcCredentials).toHaveBeenLastCalledWith({
          type: 'ucCredentials',
          attributes: { clientId: 'client-id', clientSecret: 'wrong-secret' },
        });
        expect(postUsageConsolidation).not.toHaveBeenCalled();
      });
    });

    describe('and Enable is clicked with the saved credentials', () => {
      it('should create the settings with defaults without saving the credentials', async () => {
        let queries;

        await act(async () => {
          queries = await renderSettingsUsageConsolidationRoute({ harnessProps: notEnabledState(savedCredentials) });
        });

        fireEvent.click(queries.getByTestId('uc-enable-button'));

        expect(updateUcCredentials).not.toHaveBeenCalled();
        expect(postUsageConsolidation).toHaveBeenCalledWith(expectedDefaultSettings);
      });
    });
  });

  describe('while the status is being checked', () => {
    it('should not allow enabling yet', async () => {
      mockStatus({ data: null, isLoading: true });
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({
          harnessProps: {
            storeInitialState: {
              data: {
                currencies,
                ucCredentials: {
                  ...ucCredentials,
                  isPresent: true,
                  data: { clientId: 'client-id', clientSecret: 'client-secret' },
                },
                usageConsolidation,
              },
            },
          },
        });
      });

      expect(queries.getByTestId('uc-checking-status')).toBeDefined();
      expect(queries.getByTestId('uc-enable-button')).toBeDisabled();
      expect(queries.queryByTestId('uc-kb-settings-section')).toBeNull();
    });
  });

  describe('when the status says Usage Consolidation is enabled', () => {
    it('should show the settings section', async () => {
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState() });
      });

      expect(queries.getByTestId('uc-kb-settings-section')).toBeDefined();
      expect(queries.queryByTestId('uc-enable-button')).toBeNull();
    });
  });

  describe('when Usage Consolidation is enabled but the check fails', () => {
    it('should offer only to update the API credentials, without loading or showing the settings', async () => {
      mockStatus({ data: { connected: false, reason: 'authenticationFailed' } });
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState(), props: { getUsageConsolidation } });
      });

      expect(queries.getByTestId('uc-credentials-save-button')).toBeDefined();
      expect(queries.queryByTestId('uc-enable-button')).toBeNull();
      expect(getUsageConsolidation).not.toHaveBeenCalled();
      expect(queries.getByText('ui-eholdings.settings.usageConsolidation.status.reason.authenticationFailed')).toBeDefined();
      expect(queries.queryByTestId('uc-kb-settings-section')).toBeNull();
    });
  });

  describe('when the API credentials of an enabled KB whose check fails are updated', () => {
    it('should only save them and check the status again', async () => {
      mockStatus({ data: { connected: false, reason: 'authenticationFailed' } });
      const savedCredentials = {
        ...ucCredentials,
        isPresent: true,
        data: { clientId: 'client-id', clientSecret: 'old-secret' },
      };
      const stateWith = credentials => ({
        storeInitialState: {
          data: { currencies, ucCredentials: credentials, usageConsolidation },
        },
      });
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: stateWith(savedCredentials) });
      });

      fireEvent.change(queries.getByTestId('field-clientSecret'), { target: { value: 'new-secret' } });
      fireEvent.click(queries.getByTestId('uc-credentials-save-button'));

      expect(updateUcCredentials).toHaveBeenCalledWith({
        type: 'ucCredentials',
        attributes: { clientId: 'client-id', clientSecret: 'new-secret' },
      });

      await act(async () => {
        queries.rerender(
          <MemoryRouter>
            <Harness {...stateWith({ ...savedCredentials, isUpdated: true })}>
              <SettingsUsageConsolidationRoute />
            </Harness>
          </MemoryRouter>
        );
      });

      expect(mockRefetchStatus).toHaveBeenCalled();
      expect(postUsageConsolidation).not.toHaveBeenCalled();
    });
  });

  describe('when the status cannot be checked', () => {
    it('should say so and offer only to save the API credentials', async () => {
      mockStatus({ data: null, isError: true });
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState() });
      });

      expect(queries.getByTestId('uc-status-unavailable')).toBeDefined();
      expect(queries.getByTestId('uc-credentials-save-button')).toBeDefined();
      expect(queries.queryByTestId('uc-enable-button')).toBeNull();
      expect(queries.queryByTestId('uc-kb-settings-section')).toBeNull();
    });
  });

  describe('loading the settings', () => {
    it('should not load them when not connected', async () => {
      mockStatus({ data: notEnabledStatus });

      await act(async () => {
        await renderSettingsUsageConsolidationRoute({ props: { getUsageConsolidation } });
      });

      expect(getUsageConsolidation).not.toHaveBeenCalled();
    });

    it('should not load them while the status is being checked', async () => {
      mockStatus({ data: null, isLoading: true });

      await act(async () => {
        await renderSettingsUsageConsolidationRoute({ props: { getUsageConsolidation } });
      });

      expect(getUsageConsolidation).not.toHaveBeenCalled();
    });

    it('should load them when connected', async () => {
      await act(async () => {
        await renderSettingsUsageConsolidationRoute({ props: { getUsageConsolidation } });
      });

      expect(getUsageConsolidation).toHaveBeenCalled();
    });

    it('should not offer Enable while they load', async () => {
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({});
      });

      expect(queries.getByTestId('uc-checking-status')).toBeDefined();
      expect(queries.getByTestId('uc-enable-button')).toBeDisabled();
    });
  });

  describe('when the Usage Consolidation settings could not be loaded', () => {
    it('should not offer to enable', async () => {
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({
          harnessProps: {
            storeInitialState: {
              data: {
                currencies,
                ucCredentials,
                usageConsolidation: {
                  ...usageConsolidation,
                  errors: [{ title: 'Internal server error' }],
                },
              },
            },
          },
        });
      });

      expect(queries.getByText('ui-eholdings.settings.usageConsolidation.loadFailed')).toBeDefined();
      expect(queries.queryByTestId('uc-enable-button')).toBeNull();
    });
  });

  describe('when Usage Consolidation is enabled', () => {
    it('should save only the API credentials with their own button', async () => {
      let getByTestId;

      await act(async () => {
        getByTestId = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState() }).getByTestId;
      });

      fireEvent.change(getByTestId('field-clientId'), { target: { value: 'client-id' } });
      fireEvent.change(getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
      fireEvent.click(getByTestId('uc-credentials-save-button'));

      expect(updateUcCredentials).toHaveBeenCalledWith({
        attributes: {
          clientId: 'client-id',
          clientSecret: 'client-secret',
        },
        type: 'ucCredentials',
      });
      expect(postUsageConsolidation).not.toHaveBeenCalled();
      expect(patchUsageConsolidation).not.toHaveBeenCalled();
    });

    it('should patch only the settings', async () => {
      let getByTestId;

      await act(async () => {
        getByTestId = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState() }).getByTestId;
      });

      fireEvent.change(getByTestId('field-currency'), { target: { value: 'AFN' } });
      fireEvent.click(getByTestId('settings-form-save-button'));

      expect(patchUsageConsolidation).toHaveBeenCalledWith({
        credentialsId: 'id',
        data: {
          type: 'ucSettings',
          attributes: expect.objectContaining({ currency: 'AFN' }),
        },
      });
      expect(patchUsageConsolidation.mock.calls[0][0].data.attributes).not.toHaveProperty('customerKey');
      expect(updateUcCredentials).not.toHaveBeenCalled();
    });
  });

  describe('when Usage Consolidation is disabled', () => {
    const disable = async () => {
      let queries;

      await act(async () => {
        queries = await renderSettingsUsageConsolidationRoute({ harnessProps: enabledState() });
      });

      fireEvent.click(queries.getByTestId('uc-disable-button'));
      fireEvent.click(document.querySelector('#clickable-uc-disable-confirmation-modal-confirm'));

      return queries;
    };

    it('should delete the settings of the KB', async () => {
      await disable();

      expect(mockDeleteUcSettings).toHaveBeenCalledTimes(1);
    });

    it('should check the status again once the settings are deleted', async () => {
      await disable();
      mockRefetchStatus.mockClear();

      const { onSuccess } = useUcSettingsDelete.mock.calls.at(-1)[0];

      await act(async () => onSuccess());

      expect(mockRefetchStatus).toHaveBeenCalled();
    });

    it('should say when disabling failed', async () => {
      const queries = await disable();

      const { onError } = useUcSettingsDelete.mock.calls.at(-1)[0];

      await act(async () => onError(new Error('HTTP error')));

      expect(queries.getByText('ui-eholdings.settings.usageConsolidation.disable.failed')).toBeDefined();
    });
  });

  describe('connection status', () => {
    const withSettings = enabledState;

    it('should check the status when the page opens, even before Usage Consolidation is set up', async () => {
      await act(async () => {
        await renderSettingsUsageConsolidationRoute({});
      });

      expect(useUcStatus).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: true }));
    });

    it('should check the status again after the settings are saved', async () => {
      let rerender;

      await act(async () => {
        rerender = (await renderSettingsUsageConsolidationRoute({ harnessProps: withSettings() })).rerender;
      });

      mockRefetchStatus.mockClear();

      await act(async () => {
        rerender(
          <MemoryRouter>
            <Harness {...withSettings({ usageConsolidation: { hasSaved: true } })}>
              <SettingsUsageConsolidationRoute />
            </Harness>
          </MemoryRouter>
        );
      });

      expect(mockRefetchStatus).toHaveBeenCalled();
    });

    it('should check the status again after the API credentials are saved', async () => {
      let rerender;

      await act(async () => {
        rerender = (await renderSettingsUsageConsolidationRoute({ harnessProps: withSettings() })).rerender;
      });

      mockRefetchStatus.mockClear();

      await act(async () => {
        rerender(
          <MemoryRouter>
            <Harness {...withSettings({ ucCredentials: { ...ucCredentials, isPresent: true, isUpdated: true } })}>
              <SettingsUsageConsolidationRoute />
            </Harness>
          </MemoryRouter>
        );
      });

      expect(mockRefetchStatus).toHaveBeenCalled();
    });

    it('should show the status on the page', async () => {
      let getByText;

      await act(async () => {
        getByText = (await renderSettingsUsageConsolidationRoute({ harnessProps: withSettings() })).getByText;
      });

      expect(getByText('ui-eholdings.settings.usageConsolidation.status.connected')).toBeDefined();
    });
  });
});
