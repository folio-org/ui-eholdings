import { useEffect, useState } from 'react';
import { isEqual } from 'lodash';
import PropTypes from 'prop-types';
import {
  Form,
  Field,
} from 'react-final-form';
import {
  FormattedMessage,
  useIntl,
} from 'react-intl';

import {
  useStripes,
} from '@folio/stripes/core';
import {
  MessageBanner,
  Select,
  TextField,
  dayjs,
} from '@folio/stripes/components';

import SettingsForm from '../settings-form';
import ShowHidePasswordField from '../../show-hide-password-field';
import {
  usePrevious,
} from '../../../hooks';
import {
  platformTypes,
  usageConsolidation as ucReduxStateShape,
  ucCredentialsReduxStateShape,
} from '../../../constants';

import css from './settings-usage-consolidation.css';

const propTypes = {
  connectionFailure: PropTypes.oneOf(['authenticationFailed', 'verificationFailed']),
  currencies: PropTypes.shape({
    errors: PropTypes.array.isRequired,
    isLoading: PropTypes.bool.isRequired,
    items: PropTypes.array.isRequired,
  }),
  isNotEnabled: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
  ucCredentials: ucCredentialsReduxStateShape,
  usageConsolidation: ucReduxStateShape.UsageConsolidationReduxStateShape.isRequired,
};

const INVALID_UC_SETTINGS = 'Invalid UC Credentials';
const INVALID_UC_CREDENTIALS = 'Invalid Usage Consolidation Credentials';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const DEFAULT_CURRENCY = 'USD';
const DEFAULT_START_MONTH = 'jan';

const SettingsUsageConsolidation = ({
  connectionFailure,
  currencies,
  isNotEnabled = false,
  ucCredentials,
  usageConsolidation,
  onSubmit,
}) => {
  const [toasts, setToasts] = useState([]);
  const prevUsageConsolidation = usePrevious(usageConsolidation);
  const stripes = useStripes();
  const disabled = !stripes.hasPerm('ui-eholdings.settings.usage-consolidation.create-edit');
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (isEqual(usageConsolidation, prevUsageConsolidation)) return;

    if (usageConsolidation.hasSaved) {
      setToasts([{
        id: `settings-uc-${Date.now()}`,
        message: <FormattedMessage id="ui-eholdings.settings.usageConsolidation.saved" />,
        type: 'success',
      }]);
    }

    if (usageConsolidation.isFailed) {
      const errorMessageId = usageConsolidation.errors[0]?.title === INVALID_UC_SETTINGS
        ? 'ui-eholdings.settings.usageConsolidation.validation.invalid'
        : 'ui-eholdings.settings.usageConsolidation.credentials.systemError';

      setToasts([{
        id: `settings-uc-${Date.now()}`,
        message: <FormattedMessage id={errorMessageId} />,
        type: 'error',
      }]);
    }
  }, [prevUsageConsolidation, usageConsolidation]);

  useEffect(() => {
    if (ucCredentials.isFailed) {
      const errorMessageId = ucCredentials.errors[0]?.title === INVALID_UC_CREDENTIALS
        ? 'ui-eholdings.settings.usageConsolidation.credentials.validation.invalid'
        : 'ui-eholdings.settings.usageConsolidation.credentials.systemError';

      setToasts([{
        id: `settings-uc-${Date.now()}`,
        message: <FormattedMessage id={errorMessageId} />,
        type: 'error',
      }]);
    }
  }, [ucCredentials]);

  const usageConsolidationStartMonthLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.startMonth' });
  const currencyLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.currency' });
  const usageConsolidationPlatformTypeLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.platformType' });
  const usageConsolidationClientId = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.clientId' });
  const usageConsolidationApiKey = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.apiKey' });

  const validate = values => {
    const errors = {};

    if (!values.currency) {
      errors.currency = (
        <FormattedMessage id="ui-eholdings.settings.usageConsolidation.currency.validation" />
      );
    }

    return errors;
  };

  const monthDataOptions = MONTHS.map((month, index) => ({
    value: month.toLowerCase().substring(0, 3),
    label: dayjs.months()[index],
  }));

  const defaultCurrency = {
    value: '',
    label: formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.currency.default' }),
  };

  const currencyDataOptions = currencies.items.map(({ attributes: {
    code,
    description,
  } }) => ({
    value: code,
    label: description,
  }));

  const platformTypesDataOptions = Object.values(platformTypes).map(platformType => ({
    label: formatMessage({ id: `ui-eholdings.settings.usageConsolidation.platformType.${platformType}` }),
    value: platformType,
  }));

  // there are no settings to show yet: offer the defaults, ready to be saved as they are
  let initialValues = isNotEnabled
    ? {
      currency: stripes.currency || DEFAULT_CURRENCY,
      platformType: platformTypes.ALL,
      startMonth: DEFAULT_START_MONTH,
    }
    : usageConsolidation.data;

  if (ucCredentials.isPresent) {
    initialValues = {
      ...initialValues,
      ...ucCredentials.data,
    };
  }

  return (
    <Form
      onSubmit={onSubmit}
      initialValues={initialValues}
      validate={validate}
      render={formState => (
        <SettingsForm
          data-test-eholdings-settings-usage-consolidation
          id="usage-consolidation-form"
          formState={formState}
          title={<FormattedMessage id="ui-eholdings.settings.usageConsolidation" />}
          toasts={toasts}
          hasFooter={!disabled}
          canSavePristine={isNotEnabled}
        >
          {connectionFailure && (
            <div
              className={css.connectionWarning}
              data-testid="uc-connection-warning"
            >
              <MessageBanner type="warning">
                <FormattedMessage id={`ui-eholdings.settings.usageConsolidation.status.${connectionFailure}`} />
              </MessageBanner>
            </div>
          )}
          <ShowHidePasswordField
            id="eholdings-settings-usage-consolidation-client-id"
            name="clientId"
            className={css.passwordField}
            component={TextField}
            disabled={disabled}
            label={usageConsolidationClientId}
            aria-label={usageConsolidationClientId}
            showButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.clientId.show" />}
            hideButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.clientId.hide" />}
            required
            data-testId="field-clientId"
          />
          <ShowHidePasswordField
            id="eholdings-settings-usage-consolidation-api-key"
            name="clientSecret"
            className={css.passwordField}
            component={TextField}
            disabled={disabled}
            label={usageConsolidationApiKey}
            aria-label={usageConsolidationApiKey}
            showButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.apiKey.show" />}
            hideButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.apiKey.hide" />}
            required
            data-testId="field-clientSecret"
          />
          <Field
            id="eholdings-settings-usage-consolidation-month"
            name="startMonth"
            component={Select}
            dataOptions={monthDataOptions}
            label={usageConsolidationStartMonthLabel}
            disabled={disabled}
            data-testId="field-startMonth"
          />
          <Field
            id="eholdings-settings-usage-consolidation-platform-type"
            name="platformType"
            component={Select}
            dataOptions={platformTypesDataOptions}
            label={usageConsolidationPlatformTypeLabel}
            disabled={disabled}
            data-testId="field-platformType"
          />
          <Field
            id="eholdings-settings-usage-consolidation-currency"
            name="currency"
            component={Select}
            dataOptions={[defaultCurrency, ...currencyDataOptions]}
            label={currencyLabel}
            required
            disabled={disabled}
            data-testId="field-currency"
          />
        </SettingsForm>
      )}
    />
  );
};

SettingsUsageConsolidation.propTypes = propTypes;

export default SettingsUsageConsolidation;
