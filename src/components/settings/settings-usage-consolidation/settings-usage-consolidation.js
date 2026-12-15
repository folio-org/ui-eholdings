import {
  useEffect,
  useState,
} from 'react';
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
  Button,
  ConfirmationModal,
  Headline,
  Select,
  dayjs,
} from '@folio/stripes/components';

import SettingsForm from '../settings-form';
import UcCredentialsSection from './uc-credentials-section';
import UcConnectionStatus from './uc-connection-status';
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
  connectionStatus: PropTypes.shape({
    data: PropTypes.object,
    isError: PropTypes.bool,
    isLoading: PropTypes.bool,
  }),
  currencies: PropTypes.shape({
    errors: PropTypes.array.isRequired,
    isLoading: PropTypes.bool.isRequired,
    items: PropTypes.array.isRequired,
  }),
  disableResult: PropTypes.shape({
    at: PropTypes.number.isRequired,
    succeeded: PropTypes.bool.isRequired,
  }),
  isCheckingStatus: PropTypes.bool,
  isDisabling: PropTypes.bool,
  isEnabled: PropTypes.bool,
  isEnabling: PropTypes.bool,
  isLoadFailed: PropTypes.bool,
  isStatusUnavailable: PropTypes.bool,
  onDisable: PropTypes.func,
  onEnable: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onSubmitCredentials: PropTypes.func.isRequired,
  ucCredentials: ucCredentialsReduxStateShape,
  usageConsolidation: ucReduxStateShape.UsageConsolidationReduxStateShape.isRequired,
};

const INVALID_UC_SETTINGS = 'Invalid UC Credentials';
const MISSING_UC_CREDENTIALS = 'Invalid UC API Credentials';
const INVALID_UC_CREDENTIALS = 'Invalid Usage Consolidation Credentials';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const getSettingsErrorMessageId = errors => {
  switch (errors[0]?.title) {
    case INVALID_UC_SETTINGS:
      return 'ui-eholdings.settings.usageConsolidation.validation.invalid';
    case MISSING_UC_CREDENTIALS:
      return 'ui-eholdings.settings.usageConsolidation.credentials.missing';
    default:
      return 'ui-eholdings.settings.usageConsolidation.credentials.systemError';
  }
};

const SettingsUsageConsolidation = ({
  connectionStatus = {},
  currencies,
  isCheckingStatus = false,
  isEnabled = false,
  isEnabling = false,
  isLoadFailed = false,
  isStatusUnavailable = false,
  disableResult = null,
  isDisabling = false,
  onDisable = () => {},
  ucCredentials,
  usageConsolidation,
  onEnable,
  onSubmit,
  onSubmitCredentials,
}) => {
  const [toasts, setToasts] = useState([]);
  const [isDisableConfirmationOpen, setIsDisableConfirmationOpen] = useState(false);
  const prevUsageConsolidation = usePrevious(usageConsolidation);
  const prevUcCredentials = usePrevious(ucCredentials);
  const stripes = useStripes();
  const disabled = !stripes.hasPerm('ui-eholdings.settings.usage-consolidation.create-edit');
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (isEqual(usageConsolidation, prevUsageConsolidation)) return;

    if (usageConsolidation.hasSaved) {
      const wasEnabled = Boolean(prevUsageConsolidation?.data?.credentialsId);

      setToasts([{
        id: `settings-uc-${Date.now()}`,
        message: (
          <FormattedMessage
            id={wasEnabled
              ? 'ui-eholdings.settings.usageConsolidation.saved'
              : 'ui-eholdings.settings.usageConsolidation.enabled'}
          />
        ),
        type: 'success',
      }]);
    }

    if (usageConsolidation.isFailed) {
      setToasts([{
        id: `settings-uc-${Date.now()}`,
        message: <FormattedMessage id={getSettingsErrorMessageId(usageConsolidation.errors)} />,
        type: 'error',
      }]);
    }
  }, [prevUsageConsolidation, usageConsolidation]);

  useEffect(() => {
    // credentials state outlives this page: react only to changes made while it is open
    if (!prevUcCredentials || isEqual(ucCredentials, prevUcCredentials)) return;

    if (ucCredentials.isUpdated && !prevUcCredentials.isUpdated) {
      setToasts([{
        id: `settings-uc-credentials-${Date.now()}`,
        message: <FormattedMessage id="ui-eholdings.settings.usageConsolidation.credentials.saved" />,
        type: 'success',
      }]);
    }

    if (ucCredentials.isFailed && !prevUcCredentials.isFailed) {
      const errorMessageId = ucCredentials.errors[0]?.title === INVALID_UC_CREDENTIALS
        ? 'ui-eholdings.settings.usageConsolidation.credentials.validation.invalid'
        : 'ui-eholdings.settings.usageConsolidation.credentials.systemError';

      setToasts([{
        id: `settings-uc-credentials-${Date.now()}`,
        message: <FormattedMessage id={errorMessageId} />,
        type: 'error',
      }]);
    }
  }, [prevUcCredentials, ucCredentials]);

  useEffect(() => {
    if (!disableResult) return;

    setToasts([{
      id: `settings-uc-disable-${disableResult.at}`,
      message: (
        <FormattedMessage
          id={disableResult.succeeded
            ? 'ui-eholdings.settings.usageConsolidation.disabled'
            : 'ui-eholdings.settings.usageConsolidation.disable.failed'}
        />
      ),
      type: disableResult.succeeded ? 'success' : 'error',
    }]);
  }, [disableResult]);

  const confirmDisable = () => {
    setIsDisableConfirmationOpen(false);
    onDisable();
  };

  const usageConsolidationStartMonthLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.startMonth' });
  const currencyLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.currency' });
  const usageConsolidationPlatformTypeLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.platformType' });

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

  const notConnectedReason = connectionStatus.data?.reason;
  // a check that failed after authentication or at EBSCO means the KB already has settings:
  // it is enabled, and only the API credentials can be updated
  const isEnabledButNotConnected = Boolean(notConnectedReason) && notConnectedReason !== 'notEnabled';
  // without the status or the settings, it is unknown whether enabling would create settings
  // that already exist: only the API credentials can be saved then
  const canEnable = !isEnabled && !isEnabledButNotConnected && !isLoadFailed && !isStatusUnavailable;

  const renderEnablementDescription = () => {
    if (isLoadFailed) {
      return (
        <p className={css.hint}>
          <FormattedMessage id="ui-eholdings.settings.usageConsolidation.loadFailed" />
        </p>
      );
    }

    if (isStatusUnavailable) {
      return (
        <p className={css.hint} role="status" data-testid="uc-status-unavailable">
          <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.unavailable" />
        </p>
      );
    }

    if (isCheckingStatus) {
      return (
        <p className={css.hint} role="status" data-testid="uc-checking-status">
          <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.checking" />
        </p>
      );
    }

    if (isEnabled) {
      return null;
    }

    // enabled, but the check failed: say why, and let the admin correct the API credentials
    if (isEnabledButNotConnected) {
      return (
        <div data-testid="uc-not-connected">
          <UcConnectionStatus status={connectionStatus.data} />
          {!disabled && (
            <p className={css.hint}>
              <FormattedMessage id="ui-eholdings.settings.usageConsolidation.notConnected.instructions" />
            </p>
          )}
        </div>
      );
    }

    return (
      <p className={css.hint} data-testid="uc-not-enabled">
        <span>
          <FormattedMessage id="ui-eholdings.settings.usageConsolidation.notEnabled" />
        </span>
        {!disabled && (
          <>
            {' '}
            <span>
              <FormattedMessage id="ui-eholdings.settings.usageConsolidation.notEnabled.instructions" />
            </span>
          </>
        )}
      </p>
    );
  };

  return (
    <Form
      onSubmit={onSubmit}
      initialValues={usageConsolidation.data}
      validate={validate}
      render={formState => (
        <SettingsForm
          data-test-eholdings-settings-usage-consolidation
          id="usage-consolidation-form"
          formState={formState}
          title={<FormattedMessage id="ui-eholdings.settings.usageConsolidation" />}
          toasts={toasts}
          hasFooter={!disabled && isEnabled}
          // the credentials section inside this form has its own required fields and Save:
          // leave validation to the forms, so empty credentials do not block saving the settings
          noValidate
        >
          <UcCredentialsSection
            description={renderEnablementDescription()}
            disabled={disabled}
            initialValues={ucCredentials.isPresent ? ucCredentials.data : {}}
            isSaving={ucCredentials.isLoading || isEnabling || isCheckingStatus}
            mode={canEnable ? 'enable' : 'save'}
            onSubmit={canEnable ? onEnable : onSubmitCredentials}
          />
          {isEnabled && (
            <section data-testid="uc-kb-settings-section">
              <div className={css.sectionHeader}>
                <Headline
                  size="large"
                  margin="small"
                >
                  <FormattedMessage id="ui-eholdings.settings.usageConsolidation.kbSettings" />
                </Headline>
                {!disabled && (
                  <Button
                    buttonStyle="danger"
                    marginBottom0
                    disabled={isDisabling}
                    onClick={() => setIsDisableConfirmationOpen(true)}
                    data-testid="uc-disable-button"
                  >
                    <FormattedMessage id="ui-eholdings.settings.usageConsolidation.disable" />
                  </Button>
                )}
              </div>
              {!ucCredentials.isPresent && (
                <p className={css.hint}>
                  <FormattedMessage id="ui-eholdings.settings.usageConsolidation.credentials.missing" />
                </p>
              )}
              <UcConnectionStatus
                status={connectionStatus.data}
                isLoading={connectionStatus.isLoading}
                isError={connectionStatus.isError}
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
            </section>
          )}
          <ConfirmationModal
            id="uc-disable-confirmation-modal"
            open={isDisableConfirmationOpen}
            heading={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.disable.heading" />}
            ariaLabel={formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.disable.heading' })}
            message={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.disable.message" />}
            confirmLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.disable" />}
            buttonStyle="danger"
            onConfirm={confirmDisable}
            onCancel={() => setIsDisableConfirmationOpen(false)}
          />
        </SettingsForm>
      )}
    />
  );
};

SettingsUsageConsolidation.propTypes = propTypes;

export default SettingsUsageConsolidation;
