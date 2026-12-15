import { MemoryRouter } from 'react-router-dom';
import noop from 'lodash/noop';

import {
  render,
  cleanup,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

import { useStripes } from '@folio/stripes/core';

import SettingsUsageConsolidation from './settings-usage-consolidation';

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
  isClientIdFailed: false,
  isClientIdLoaded: false,
  isClientSecretLoading: false,
  isClientSecretFailed: false,
  isClientSecretLoaded: false,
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

const getComponent = (props = {}) => (
  <MemoryRouter>
    <SettingsUsageConsolidation
      currencies={currencies}
      ucCredentials={ucCredentials}
      usageConsolidation={usageConsolidation}
      isEnabled
      onEnable={noop}
      onSubmit={noop}
      onSubmitCredentials={noop}
      {...props}
    />
  </MemoryRouter>
);

const renderSettingsUsageConsolidation = (props = {}) => render(getComponent(props));

describe('Given SettingsUsageConsolidationRoute', () => {
  afterEach(cleanup);

  it('should not fill clientId and clientSecret fields with any value', async () => {
    const { getByTestId } = renderSettingsUsageConsolidation();

    expect(getByTestId('field-clientId').value).toEqual('');
    expect(getByTestId('field-clientSecret').value).toEqual('');
  });

  describe('when usage consolidation settings were successfully saved', () => {
    it('should show toast message', () => {
      const enabledUsageConsolidation = {
        ...usageConsolidation,
        isLoaded: true,
        data: { credentialsId: 'id' },
      };
      const { getByText, rerender } = renderSettingsUsageConsolidation({
        usageConsolidation: enabledUsageConsolidation,
      });

      rerender(getComponent({
        usageConsolidation: {
          ...enabledUsageConsolidation,
          hasSaved: true,
        },
      }));

      expect(getByText('ui-eholdings.settings.usageConsolidation.saved')).toBeDefined();
    });
  });

  describe('when usage consolidation is not enabled', () => {
    const renderNotEnabled = (props = {}) => renderSettingsUsageConsolidation({
      isEnabled: false,
      ...props,
    });

    it('should show only the API credentials with the Enable button', () => {
      const {
        getByTestId,
        getByText,
        queryByTestId,
      } = renderNotEnabled();

      expect(getByTestId('uc-credentials-section')).toContainElement(getByTestId('uc-not-enabled'));
      expect(getByTestId('uc-credentials-section')).toContainElement(getByTestId('uc-enable-button'));

      expect(getByText('ui-eholdings.settings.usageConsolidation.notEnabled')).toBeDefined();
      expect(getByText('ui-eholdings.settings.usageConsolidation.notEnabled.instructions')).toBeDefined();
      expect(getByTestId('field-clientId')).toBeDefined();
      expect(getByTestId('uc-enable-button')).toBeDefined();
      expect(queryByTestId('uc-credentials-save-button')).toBeNull();
      expect(queryByTestId('uc-kb-settings-section')).toBeNull();
      expect(queryByTestId('field-currency')).toBeNull();
      expect(queryByTestId('settings-form-save-button')).toBeNull();
    });

    it('should enable with the entered credentials', () => {
      const onEnable = jest.fn();
      const { getByTestId } = renderNotEnabled({ onEnable });

      fireEvent.change(getByTestId('field-clientId'), { target: { value: 'client-id' } });
      fireEvent.change(getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
      fireEvent.click(getByTestId('uc-enable-button'));

      expect(onEnable).toHaveBeenCalledWith(
        { clientId: 'client-id', clientSecret: 'client-secret' },
        expect.anything(),
        expect.anything(),
      );
    });

    it('should allow enabling with the saved credentials unchanged', () => {
      const { getByTestId } = renderNotEnabled({
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          data: { clientId: 'client-id', clientSecret: 'client-secret' },
        },
      });

      expect(getByTestId('uc-enable-button')).toBeEnabled();
    });

    it('should not allow enabling without credentials', () => {
      const { getByTestId } = renderNotEnabled();

      expect(getByTestId('uc-enable-button')).toBeDisabled();
    });

    it('should not allow enabling twice while enabling', () => {
      const { getByTestId } = renderNotEnabled({
        isEnabling: true,
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          data: { clientId: 'client-id', clientSecret: 'client-secret' },
        },
      });

      expect(getByTestId('uc-enable-button')).toBeDisabled();
    });

    it('should show toast message once enabled', () => {
      const { getByText, rerender } = renderNotEnabled();

      rerender(getComponent({
        usageConsolidation: {
          ...usageConsolidation,
          hasSaved: true,
          isLoaded: true,
          data: { credentialsId: 'id' },
        },
      }));

      expect(getByText('ui-eholdings.settings.usageConsolidation.enabled')).toBeDefined();
    });
  });

  describe('Disable', () => {
    afterEach(() => {
      useStripes().hasPerm.mockImplementation(() => true);
    });

    it('should be offered in the settings section when enabled', () => {
      const { getByTestId } = renderSettingsUsageConsolidation();

      expect(getByTestId('uc-kb-settings-section')).toContainElement(getByTestId('uc-disable-button'));
    });

    it('should not be offered when not enabled', () => {
      const { queryByTestId } = renderSettingsUsageConsolidation({ isEnabled: false });

      expect(queryByTestId('uc-disable-button')).toBeNull();
    });

    it('should not be offered without the permission to edit', () => {
      useStripes().hasPerm.mockReturnValue(false);

      const { queryByTestId } = renderSettingsUsageConsolidation();

      expect(queryByTestId('uc-disable-button')).toBeNull();
    });

    it('should not be clickable while disabling', () => {
      const { getByTestId } = renderSettingsUsageConsolidation({ isDisabling: true });

      expect(getByTestId('uc-disable-button')).toBeDisabled();
    });

    it('should disable only once confirmed', () => {
      const onDisable = jest.fn();
      const { getByTestId, getByText } = renderSettingsUsageConsolidation({ onDisable });

      fireEvent.click(getByTestId('uc-disable-button'));

      expect(getByText('ui-eholdings.settings.usageConsolidation.disable.message')).toBeDefined();
      expect(onDisable).not.toHaveBeenCalled();

      fireEvent.click(document.querySelector('#clickable-uc-disable-confirmation-modal-confirm'));

      expect(onDisable).toHaveBeenCalledTimes(1);
    });

    it('should not disable when cancelled', () => {
      const onDisable = jest.fn();
      const { getByTestId } = renderSettingsUsageConsolidation({ onDisable });

      fireEvent.click(getByTestId('uc-disable-button'));
      fireEvent.click(document.querySelector('#clickable-uc-disable-confirmation-modal-cancel'));

      expect(onDisable).not.toHaveBeenCalled();
    });

    it('should show toast message once disabled', () => {
      const { getByText, rerender } = renderSettingsUsageConsolidation();

      rerender(getComponent({ disableResult: { succeeded: true, at: 1 } }));

      expect(getByText('ui-eholdings.settings.usageConsolidation.disabled')).toBeDefined();
    });

    it('should show toast message when disabling failed', () => {
      const { getByText, rerender } = renderSettingsUsageConsolidation();

      rerender(getComponent({ disableResult: { succeeded: false, at: 1 } }));

      expect(getByText('ui-eholdings.settings.usageConsolidation.disable.failed')).toBeDefined();
    });
  });

  describe('when Usage Consolidation is set up but not connected', () => {
    it('should say why in the credentials section and offer only to update the API credentials', () => {
      const { getByTestId, getByText, queryByTestId } = renderSettingsUsageConsolidation({
        isEnabled: false,
        connectionStatus: {
          data: { connected: false, reason: 'verificationFailed' },
        },
      });

      expect(getByTestId('uc-credentials-section')).toContainElement(getByTestId('uc-not-connected'));
      expect(getByText('ui-eholdings.settings.usageConsolidation.status.notConnected')).toBeDefined();
      expect(getByText('ui-eholdings.settings.usageConsolidation.status.reason.verificationFailed')).toBeDefined();
      expect(getByText('ui-eholdings.settings.usageConsolidation.notConnected.instructions')).toBeDefined();
      expect(getByTestId('uc-credentials-save-button')).toBeDefined();
      expect(queryByTestId('uc-enable-button')).toBeNull();
      expect(queryByTestId('uc-not-enabled')).toBeNull();
      expect(queryByTestId('uc-kb-settings-section')).toBeNull();
    });
  });

  describe('when the status says Usage Consolidation is not enabled', () => {
    it('should say it is not enabled', () => {
      const { getByTestId, queryByTestId } = renderSettingsUsageConsolidation({
        isEnabled: false,
        connectionStatus: {
          data: { connected: false, reason: 'notEnabled' },
        },
      });

      expect(getByTestId('uc-not-enabled')).toBeDefined();
      expect(queryByTestId('uc-not-connected')).toBeNull();
    });
  });

  describe('while the status is being checked', () => {
    it('should say so in the credentials section and not allow enabling yet', () => {
      const { getByTestId, queryByTestId } = renderSettingsUsageConsolidation({
        isEnabled: false,
        isCheckingStatus: true,
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          data: { clientId: 'client-id', clientSecret: 'client-secret' },
        },
      });

      expect(getByTestId('uc-credentials-section')).toContainElement(getByTestId('uc-checking-status'));
      expect(getByTestId('uc-enable-button')).toBeDisabled();
      expect(queryByTestId('uc-not-enabled')).toBeNull();
    });
  });

  describe('when usage consolidation settings could not be loaded', () => {
    it('should say so and not offer to enable', () => {
      const { getByText, getByTestId, queryByTestId } = renderSettingsUsageConsolidation({
        isEnabled: false,
        isLoadFailed: true,
      });

      expect(getByText('ui-eholdings.settings.usageConsolidation.loadFailed')).toBeDefined();
      expect(queryByTestId('uc-enable-button')).toBeNull();
      expect(getByTestId('uc-credentials-save-button')).toBeDefined();
      expect(queryByTestId('uc-kb-settings-section')).toBeNull();
    });
  });

  describe('when usage consolidation credentials were not saved', () => {
    describe('and it is a validation error', () => {
      it('should show toast message', () => {
        const { getByText, rerender } = renderSettingsUsageConsolidation();

        rerender(getComponent({
          ucCredentials: {
            ...ucCredentials,
            isFailed: true,
            errors: [{ title: 'Invalid Usage Consolidation Credentials' }],
          },
        }));

        expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.validation.invalid')).toBeDefined();
      });
    });

    describe('and it is a system error', () => {
      it('should show toast message', () => {
        const { getByText, rerender } = renderSettingsUsageConsolidation();

        rerender(getComponent({
          ucCredentials: {
            ...ucCredentials,
            isFailed: true,
            errors: [{ title: 'system error' }],
          },
        }));

        expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.systemError')).toBeDefined();
      });
    });

    describe('and the failure happened before the page was opened', () => {
      it('should not show toast message', () => {
        const { queryByText } = renderSettingsUsageConsolidation({
          ucCredentials: {
            ...ucCredentials,
            isFailed: true,
            errors: [{ title: 'system error' }],
          },
        });

        expect(queryByText('ui-eholdings.settings.usageConsolidation.credentials.systemError')).toBeNull();
      });
    });
  });

  describe('when usage consolidation credentials were saved', () => {
    it('should show toast message', () => {
      const { getByText, rerender } = renderSettingsUsageConsolidation();

      rerender(getComponent({
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          isUpdated: true,
        },
      }));

      expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.saved')).toBeDefined();
    });
  });

  describe('when usage consolidation settings were not saved', () => {
    describe('because the API credentials are missing', () => {
      it('should show toast message asking to save the credentials first', () => {
        const { getAllByText } = renderSettingsUsageConsolidation({
          usageConsolidation: {
            ...usageConsolidation,
            isFailed: true,
            errors: [{ title: 'Invalid UC API Credentials' }],
          },
        });

        // the page shows the same text as a hint while the credentials are missing
        expect(getAllByText('ui-eholdings.settings.usageConsolidation.credentials.missing')).toHaveLength(2);
      });
    });

    describe('and the backend could not verify the usage consolidation settings', () => {
      it('should show toast message about checking the credentials and customer ID', () => {
        const {
          getByText,
          queryByText,
        } = renderSettingsUsageConsolidation({
          usageConsolidation: {
            ...usageConsolidation,
            isFailed: true,
            errors: [{ title: 'Invalid UC Credentials' }],
          },
        });

        expect(getByText('ui-eholdings.settings.usageConsolidation.validation.invalid')).toBeDefined();
        expect(queryByText('ui-eholdings.settings.usageConsolidation.credentials.systemError')).toBeNull();
      });
    });

    describe('and it is a usageConsolidation error', () => {
      it('should show toast message', () => {
        const { getByText } = renderSettingsUsageConsolidation({
          usageConsolidation: {
            ...usageConsolidation,
            isFailed: true,
            errors: [{ title: 'usageConsolidation error' }],
          },
        });

        expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.systemError')).toBeDefined();
      });
    });
  });

  it('should not show the usage consolidation ID field', () => {
    const {
      queryByTestId,
      queryByText,
    } = renderSettingsUsageConsolidation();

    expect(queryByTestId('field-customerKey')).toBeNull();
    expect(queryByText('ui-eholdings.settings.usageConsolidation.id')).toBeNull();
  });

  describe('when the API credentials are not present', () => {
    it('should ask to save the credentials before the settings', () => {
      const { getByText } = renderSettingsUsageConsolidation();

      expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.missing')).toBeDefined();
    });
  });

  describe('when the API credentials are saved', () => {
    it('should submit only the credentials', () => {
      const onSubmit = jest.fn();
      const onSubmitCredentials = jest.fn();
      const { getByTestId } = renderSettingsUsageConsolidation({ onSubmit, onSubmitCredentials });

      fireEvent.change(getByTestId('field-clientId'), { target: { value: 'client-id' } });
      fireEvent.change(getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
      fireEvent.click(getByTestId('uc-credentials-save-button'));

      expect(onSubmitCredentials).toHaveBeenCalledWith(
        { clientId: 'client-id', clientSecret: 'client-secret' },
        expect.anything(),
        expect.anything(),
      );
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should submit only the credentials on Enter in a credentials field', () => {
      const onSubmit = jest.fn();
      const onSubmitCredentials = jest.fn();
      const { getByTestId } = renderSettingsUsageConsolidation({ onSubmit, onSubmitCredentials });

      fireEvent.change(getByTestId('field-clientId'), { target: { value: 'client-id' } });
      fireEvent.change(getByTestId('field-clientSecret'), { target: { value: 'client-secret' } });
      fireEvent.keyDown(getByTestId('field-clientSecret'), { key: 'Enter' });

      expect(onSubmitCredentials).toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should not allow saving empty credentials', () => {
      const { getByTestId } = renderSettingsUsageConsolidation();

      fireEvent.change(getByTestId('field-clientId'), { target: { value: 'client-id' } });

      expect(getByTestId('uc-credentials-save-button')).toBeDisabled();
    });
  });

  describe('when the knowledge base settings are saved', () => {
    it('should submit only the settings, even with empty credentials', () => {
      const onSubmit = jest.fn();
      const onSubmitCredentials = jest.fn();
      const { getByTestId } = renderSettingsUsageConsolidation({ onSubmit, onSubmitCredentials });

      fireEvent.change(getByTestId('field-currency'), { target: { value: 'AFN' } });
      fireEvent.click(getByTestId('settings-form-save-button'));

      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ currency: 'AFN' }),
        expect.anything(),
        expect.anything(),
      );
      expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('clientId');
      expect(onSubmitCredentials).not.toHaveBeenCalled();
    });
  });

  describe('connection status', () => {
    it('should show the status of the connection', () => {
      const { getByText } = renderSettingsUsageConsolidation({
        connectionStatus: { data: { connected: false, reason: 'verificationFailed' } },
      });

      expect(getByText('ui-eholdings.settings.usageConsolidation.status.notConnected')).toBeDefined();
      expect(getByText('ui-eholdings.settings.usageConsolidation.status.reason.verificationFailed')).toBeDefined();
    });

    it('should show nothing when Usage Consolidation is not set up', () => {
      const { queryByTestId } = renderSettingsUsageConsolidation({
        connectionStatus: { data: null },
      });

      expect(queryByTestId('uc-connection-status')).toBeNull();
    });

    it('should keep the form editable when the status request fails', () => {
      const { getByText, getByTestId } = renderSettingsUsageConsolidation({
        connectionStatus: { data: null, isError: true },
      });

      expect(getByText('ui-eholdings.settings.usageConsolidation.status.unavailable')).toBeDefined();
      expect(getByTestId('field-currency')).toBeEnabled();
      expect(getByTestId('field-clientId')).toBeEnabled();
    });
  });

  describe('when currency was not choosed', () => {
    it('should show error message', () => {
      const {
        getByText,
        getByTestId,
      } = renderSettingsUsageConsolidation();

      fireEvent.blur(getByTestId('field-currency'));

      expect(getByText('ui-eholdings.settings.usageConsolidation.currency.validation')).toBeDefined();
    });
  });

  describe('when customer uc credentials is present', () => {
    it('should show asterisks in clientId and clientSecret fields', () => {
      const { getByTestId } = renderSettingsUsageConsolidation({
        ucCredentials: {
          ...ucCredentials,
          isPresent: true,
          data: {
            clientId: 'client-id',
            clientSecret: 'client-secret',
          }
        },
      });

      expect(getByTestId('field-clientId').value).toEqual('client-id');
      expect(getByTestId('field-clientSecret').value).toEqual('client-secret');
    });
  });
});
