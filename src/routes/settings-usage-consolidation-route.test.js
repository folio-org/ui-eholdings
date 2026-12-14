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
import { useUcStatus } from '../hooks';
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

jest.mock('../hooks', () => ({
  ...jest.requireActual('../hooks'),
  useUcStatus: jest.fn(),
}));

const connectedStatus = {
  data: { connected: true },
  isError: false,
  isLoading: false,
};
const notEnabledStatus = {
  data: { connected: false, reason: 'notEnabled' },
  isError: false,
  isLoading: false,
};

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
    useUcStatus.mockReset().mockReturnValue(connectedStatus);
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

  describe('when the Usage Consolidation status is being checked', () => {
    it('should not show the form or load the settings', () => {
      useUcStatus.mockReturnValue({ data: null, isError: false, isLoading: true });

      const { queryByTestId } = renderSettingsUsageConsolidationRoute({});

      expect(queryByTestId('field-currency')).toBeNull();
      expect(getUsageConsolidation).not.toHaveBeenCalled();
    });
  });

  describe.each([
    ['connected', connectedStatus],
    ['enabled but rejected by EBSCO', { ...connectedStatus, data: { connected: false, reason: 'authenticationFailed' } }],
    ['unavailable', { data: null, isError: true, isLoading: false }],
    ['unavailable with an outdated result', { ...notEnabledStatus, isError: true }],
  ])('when Usage Consolidation status is %s', (_, status) => {
    it('should load the settings and keep the save button inactive', () => {
      useUcStatus.mockReturnValue(status);

      const { getByTestId } = renderSettingsUsageConsolidationRoute({});

      expect(getUsageConsolidation).toHaveBeenCalledTimes(1);
      expect(getByTestId('settings-form-save-button')).toBeDisabled();
    });
  });

  describe('connection warning', () => {
    const failedStatus = reason => ({ ...connectedStatus, data: { connected: false, reason } });
    const renderWithSettings = (settings = {}, credentials = {}) => renderSettingsUsageConsolidationRoute({
      harnessProps: {
        storeInitialState: {
          data: {
            currencies,
            ucCredentials: {
              ...ucCredentials,
              isPresent: true,
              data: { clientId: '111', clientSecret: '222' },
              ...credentials,
            },
            usageConsolidation: {
              ...usageConsolidation,
              isLoaded: true,
              data: { credentialsId: 'id', currency: 'AFN', platformType: 'all', startMonth: 'jan' },
              ...settings,
            },
          },
        },
      },
    });

    it.each(['authenticationFailed', 'verificationFailed'])('should be shown with the settings for %s', (reason) => {
      useUcStatus.mockReturnValue(failedStatus(reason));

      const { getByTestId, getByText } = renderWithSettings();

      expect(getByText(`ui-eholdings.settings.usageConsolidation.status.${reason}`)).toBeInTheDocument();
      expect(getByTestId('field-currency')).toHaveValue('AFN');
    });

    it.each([
      ['connected', connectedStatus],
      ['not enabled', notEnabledStatus],
      ['unavailable', { data: null, isError: true, isLoading: false }],
    ])('should not be shown when the status is %s', (_, status) => {
      useUcStatus.mockReturnValue(status);

      const { queryByTestId } = renderWithSettings();

      expect(queryByTestId('uc-connection-warning')).toBeNull();
    });

    it('should be removed once the settings are saved', () => {
      useUcStatus.mockReturnValue(failedStatus('verificationFailed'));

      const { queryByTestId } = renderWithSettings({ hasSaved: true });

      expect(queryByTestId('uc-connection-warning')).toBeNull();
    });

    it('should be removed once the credentials sent from the page are accepted', () => {
      useUcStatus.mockReturnValue(failedStatus('authenticationFailed'));

      const { getByTestId, queryByTestId } = renderWithSettings({}, { isUpdated: true });

      // an update made before this page was opened says nothing about the current status
      expect(getByTestId('uc-connection-warning')).toBeInTheDocument();

      fireEvent.change(getByTestId('field-clientSecret'), { target: { value: '333' } });
      fireEvent.click(getByTestId('settings-form-save-button'));

      expect(updateUcCredentials).toHaveBeenCalled();
      expect(queryByTestId('uc-connection-warning')).toBeNull();
    });
  });

  describe('when Usage Consolidation is not enabled', () => {
    const savedCredentials = { clientId: '111', clientSecret: '222' };
    const storeInitialState = {
      data: {
        currencies: {
          ...currencies,
          items: [...currencies.items, { attributes: { code: 'USD', description: 'US Dollar' } }],
        },
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          data: savedCredentials,
        },
        usageConsolidation,
      },
    };

    beforeEach(() => {
      useUcStatus.mockReturnValue(notEnabledStatus);
    });

    it('should show the default values without loading the settings', () => {
      const { getByTestId } = renderSettingsUsageConsolidationRoute({ harnessProps: { storeInitialState } });

      expect(getUsageConsolidation).not.toHaveBeenCalled();
      expect(getByTestId('field-currency')).toHaveValue('USD');
      expect(getByTestId('field-platformType')).toHaveValue('all');
      expect(getByTestId('field-startMonth')).toHaveValue('jan');
    });

    it('should create the settings with the default values on save', () => {
      const { getByTestId } = renderSettingsUsageConsolidationRoute({ harnessProps: { storeInitialState } });

      expect(getByTestId('settings-form-save-button')).toBeEnabled();
      fireEvent.click(getByTestId('settings-form-save-button'));

      expect(updateUcCredentials).not.toHaveBeenCalled();
      expect(patchUsageConsolidation).not.toHaveBeenCalled();
      expect(postUsageConsolidation).toHaveBeenCalledTimes(1);
      expect(postUsageConsolidation.mock.calls[0][0].data).toEqual({
        type: 'ucSettings',
        attributes: {
          currency: 'USD',
          platformType: 'all',
          startMonth: 'jan',
        },
      });
    });

    it('should show the saved settings once they are created', () => {
      const { getByTestId } = renderSettingsUsageConsolidationRoute({
        harnessProps: {
          storeInitialState: {
            data: {
              ...storeInitialState.data,
              usageConsolidation: {
                ...usageConsolidation,
                isLoaded: true,
                data: {
                  credentialsId: 'id',
                  currency: 'AFN',
                  platformType: 'publisher',
                  startMonth: 'feb',
                },
              },
            },
          },
        },
      });

      expect(getByTestId('field-currency')).toHaveValue('AFN');
      expect(getByTestId('settings-form-save-button')).toBeDisabled();
    });
  });

  describe('when the form was filled and click on save button', () => {
    describe('when ucCredentials is not present', () => {
      it('should handle updateUcCredentials', async () => {
        let getByTestId;

        await act(async () => {
          getByTestId = await renderSettingsUsageConsolidationRoute({
            props: { updateUcCredentials },
          }).getByTestId;
        });

        fireEvent.change(getByTestId('field-clientId'), { target: { value: '***' } });
        fireEvent.change(getByTestId('field-clientSecret'), { target: { value: '***' } });
        fireEvent.change(getByTestId('field-currency'), { target: { value: 'AFN' } });
        fireEvent.click(getByTestId('settings-form-save-button'));

        expect(updateUcCredentials).toHaveBeenCalledWith({
          attributes: {
            clientId: '***',
            clientSecret: '***',
          },
          type: 'ucCredentials',
        });
      });
    });

    describe('when ucCredentials is present', () => {
      it('should not handle updateUcCredentials', async () => {
        let getByTestId;

        await act(async () => {
          getByTestId = await renderSettingsUsageConsolidationRoute({
            props: { updateUcCredentials },
            harnessProps: {
              storeInitialState: {
                data: {
                  currencies,
                  ucCredentials: {
                    ...ucCredentials,
                    isPresent: true,
                  },
                  usageConsolidation,
                },
              },
            },
          }).getByTestId;
        });

        fireEvent.change(getByTestId('field-currency'), { target: { value: 'AFN' } });
        fireEvent.click(getByTestId('settings-form-save-button'));

        expect(updateUcCredentials).not.toHaveBeenCalled();
      });
    });

    describe('when credentials id is not present', () => {
      it('should handle postUsageConsolidation', async () => {
        const clientId = '111';
        const clientSecret = '222';
        let getByTestId;

        await act(async () => {
          getByTestId = await renderSettingsUsageConsolidationRoute({
            props: { postUsageConsolidation },
            harnessProps: {
              storeInitialState: {
                data: {
                  currencies,
                  ucCredentials: {
                    ...ucCredentials,
                    isPresent: true,
                    isUpdated: true,
                    data: {
                      clientId,
                      clientSecret,
                    },
                  },
                  usageConsolidation,
                },
              },
            },
          }).getByTestId;
        });

        fireEvent.change(getByTestId('field-clientId'), { target: { value: clientId } });
        fireEvent.change(getByTestId('field-clientSecret'), { target: { value: clientSecret } });
        fireEvent.change(getByTestId('field-currency'), { target: { value: 'AFN' } });
        fireEvent.click(getByTestId('settings-form-save-button'));

        expect(postUsageConsolidation).toHaveBeenCalledWith(expect.objectContaining({
          data: {
            type: 'ucSettings',
            attributes: expect.objectContaining({ currency: 'AFN' }),
          },
        }));
        expect(postUsageConsolidation.mock.calls[0][0].data.attributes).not.toHaveProperty('customerKey');
      });
    });

    describe('when credentials id is present', () => {
      it('should handle patchUsageConsolidation', async () => {
        const clientId = '111';
        const clientSecret = '222';
        let getByTestId;

        await act(async () => {
          getByTestId = await renderSettingsUsageConsolidationRoute({
            props: { patchUsageConsolidation },
            harnessProps: {
              storeInitialState: {
                data: {
                  currencies,
                  ucCredentials: {
                    ...ucCredentials,
                    isPresent: true,
                    isUpdated: true,
                    data: {
                      clientId,
                      clientSecret,
                    },
                  },
                  usageConsolidation: {
                    ...usageConsolidation,
                    data: {
                      credentialsId: 'id',
                    },
                  },
                },
              },
            },
          }).getByTestId;
        });

        fireEvent.change(getByTestId('field-clientId'), { target: { value: clientId } });
        fireEvent.change(getByTestId('field-clientSecret'), { target: { value: clientSecret } });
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
      });
    });
  });
});
