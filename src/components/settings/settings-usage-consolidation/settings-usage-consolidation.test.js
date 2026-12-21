import { MemoryRouter } from 'react-router-dom';
import noop from 'lodash/noop';

import {
  render,
  cleanup,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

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

const renderSettingsUsageConsolidation = (props = {}) => render(
  <MemoryRouter>
    <SettingsUsageConsolidation
      currencies={currencies}
      ucCredentials={ucCredentials}
      usageConsolidation={usageConsolidation}
      onSubmit={noop}
      {...props}
    />
  </MemoryRouter>
);

describe('Given SettingsUsageConsolidationRoute', () => {
  afterEach(cleanup);

  it('should not fill clientId and clientSecret fields with any value', async () => {
    const { getByTestId } = renderSettingsUsageConsolidation();

    expect(getByTestId('field-clientId').value).toEqual('');
    expect(getByTestId('field-clientSecret').value).toEqual('');
  });

  describe('when usage consolidation settings was successfully saved', () => {
    it('should show toast message', () => {
      const { getByText } = renderSettingsUsageConsolidation({
        usageConsolidation: {
          ...usageConsolidation,
          hasSaved: true,
        },
      });

      expect(getByText('ui-eholdings.settings.usageConsolidation.saved')).toBeDefined();
    });
  });

  describe('when usage consolidation credentials were not saved', () => {
    describe('and it is a validation error', () => {
      it('should show toast message', () => {
        const { getByText } = renderSettingsUsageConsolidation({
          ucCredentials: {
            ...ucCredentials,
            isFailed: true,
            errors: [{ title: 'Invalid Usage Consolidation Credentials' }],
          },
        });

        expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.validation.invalid')).toBeDefined();
      });
    });

    describe('and it is a system error', () => {
      it('should show toast message', () => {
        const { getByText } = renderSettingsUsageConsolidation({
          ucCredentials: {
            ...ucCredentials,
            isFailed: true,
            errors: [{ title: 'system error' }],
          },
        });

        expect(getByText('ui-eholdings.settings.usageConsolidation.credentials.systemError')).toBeDefined();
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
