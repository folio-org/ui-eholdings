import {
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  isEmpty,
  every,
} from 'lodash';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { useIntl } from 'react-intl';
import ReactRouterPropTypes from 'react-router-prop-types';

import {
  useStripes,
  TitleManager,
} from '@folio/stripes/core';
import { Icon } from '@folio/stripes/components';

import View from '../components/settings/settings-usage-consolidation';

import { selectPropFromData } from '../redux/selectors';
import {
  clearUsageConsolidation as clearUsageConsolidationAction,
  getUsageConsolidation as getUsageConsolidationAction,
  getUcCredentialsClientId as getUcCredentialsClientIdAction,
  getUcCredentialsClientSecret as getUcCredentialsClientSecretAction,
  patchUsageConsolidation as patchUsageConsolidationAction,
  postUsageConsolidation as postUsageConsolidationAction,
  getCurrencies as getCurrenciesAction,
  getUcCredentials as getUcCredentialsAction,
  updateUcCredentials as updateUcCredentialsAction,
} from '../redux/actions';
import {
  usePrevious,
  useUcSettingsDelete,
  useUcStatus,
} from '../hooks';
import {
  usageConsolidation as ucReduxStateShape,
  ucCredentialsReduxStateShape,
} from '../constants';

const DEFAULT_CURRENCY = 'USD';
const NOT_ENABLED_REASON = 'notEnabled';

const propTypes = {
  clearUsageConsolidation: PropTypes.func.isRequired,
  currencies: PropTypes.shape({
    errors: PropTypes.array.isRequired,
    isLoading: PropTypes.bool.isRequired,
    items: PropTypes.array.isRequired,
  }),
  getCurrencies: PropTypes.func.isRequired,
  getUcCredentials: PropTypes.func.isRequired,
  getUcCredentialsClientId: PropTypes.func.isRequired,
  getUcCredentialsClientSecret: PropTypes.func.isRequired,
  getUsageConsolidation: PropTypes.func.isRequired,
  history: ReactRouterPropTypes.history.isRequired,
  match: PropTypes.shape({
    params: PropTypes.shape({
      kbId: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  patchUsageConsolidation: PropTypes.func.isRequired,
  postUsageConsolidation: PropTypes.func.isRequired,
  ucCredentials: ucCredentialsReduxStateShape,
  updateUcCredentials: PropTypes.func.isRequired,
  usageConsolidation: ucReduxStateShape.UsageConsolidationReduxStateShape.isRequired,
};

const SettingsUsageConsolidationRoute = ({
  clearUsageConsolidation,
  currencies,
  getCurrencies,
  getUcCredentials,
  getUsageConsolidation,
  getUcCredentialsClientId,
  getUcCredentialsClientSecret,
  match: { params: { kbId } },
  patchUsageConsolidation,
  postUsageConsolidation,
  ucCredentials,
  updateUcCredentials,
  usageConsolidation,
  history,
}) => {
  const intl = useIntl();
  const [usageConsolidationWasCleared, setUsageConsolidationWasCleared] = useState({});
  const prevKbId = usePrevious(kbId);
  const stripes = useStripes();
  const {
    data: usageConsolidationData,
    isLoading,
  } = usageConsolidation;

  const hasPermToView = stripes.hasPerm('ui-eholdings.settings.usage-consolidation.view');
  const hasUcSettings = Boolean(usageConsolidationData?.credentialsId);
  // Usage Consolidation counts as enabled for the KB only when the status says it is connected:
  // only then are the KB settings loaded and shown. Until then the page offers Enable,
  // and the status reason says why it is not connected
  const connectionStatus = useUcStatus({
    credentialsId: kbId,
    enabled: hasPermToView,
  });
  const isConnected = Boolean(connectionStatus.data?.connected);
  const isCheckingStatus = connectionStatus.isLoading && !connectionStatus.data;
  const isStatusUnavailable = connectionStatus.isError && !connectionStatus.data;
  const isEnabled = isConnected && hasUcSettings;
  const refetchConnectionStatus = connectionStatus.refetch;
  const prevHasSaved = usePrevious(usageConsolidation.hasSaved);
  const prevCredentialsUpdated = usePrevious(ucCredentials.isUpdated);
  const prevSettingsFailed = usePrevious(usageConsolidation.isFailed);
  const prevCredentialsFailed = usePrevious(ucCredentials.isFailed);
  const [isEnabling, setIsEnabling] = useState(false);
  // the outcome of the last Disable, for its message: { succeeded, at }
  const [disableResult, setDisableResult] = useState(null);
  const {
    deleteUcSettings,
    isLoading: isDisabling,
  } = useUcSettingsDelete({
    onSuccess: () => {
      setDisableResult({ succeeded: true, at: Date.now() });
      // the status then says not enabled, and the page goes back to the API credentials and Enable
      clearUsageConsolidation();
      refetchConnectionStatus();
    },
    onError: () => setDisableResult({ succeeded: false, at: Date.now() }),
  });
  // the settings are loaded only when connected, so any failure to load them is an error
  const isLoadFailed = isConnected
    && !hasUcSettings
    && !usageConsolidation.isFailed
    && usageConsolidation.errors?.length > 0;
  // connected, but the settings are not loaded yet: not the moment to offer Enable
  const isLoadingSettings = isConnected && !hasUcSettings && !isLoadFailed;

  if (!hasPermToView) {
    history.push({
      pathname: '/settings/eholdings',
    });
  }

  useEffect(() => {
    const isNewPage = kbId !== prevKbId;

    if (isNewPage) {
      setUsageConsolidationWasCleared({ [kbId]: false });
    }
  }, [kbId, prevKbId]);

  useEffect(() => {
    if (!usageConsolidationWasCleared[kbId]) {
      clearUsageConsolidation();
    }
  }, [clearUsageConsolidation, kbId, usageConsolidationWasCleared]);

  useEffect(() => {
    if (!usageConsolidationWasCleared[kbId] && every(usageConsolidation, isEmpty)) {
      setUsageConsolidationWasCleared({ [kbId]: true });
    }
  }, [kbId, usageConsolidation, usageConsolidationWasCleared]);

  useEffect(() => {
    if (usageConsolidationWasCleared[kbId] && isConnected) {
      getUsageConsolidation(kbId);
    }
  }, [getUsageConsolidation, isConnected, kbId, usageConsolidationWasCleared]);

  useEffect(() => {
    if (!hasPermToView) {
      return;
    }

    getUcCredentialsClientId();
    getUcCredentialsClientSecret();
    getCurrencies();
    getUcCredentials();
  }, [getUcCredentialsClientId, getUcCredentialsClientSecret, getCurrencies, getUcCredentials, hasPermToView]);

  const updateUsageConsolidation = useCallback(params => {
    const {
      credentialsId,
      ...updatedData
    } = params;

    const attributes = {
      currency: updatedData.currency,
      platformType: updatedData.platformType,
      startMonth: updatedData.startMonth,
    };

    const data = {
      type: 'ucSettings',
      attributes,
    };

    if (!usageConsolidationData?.credentialsId) {
      postUsageConsolidation({ data, credentialsId: kbId });
    } else if (credentialsId) {
      patchUsageConsolidation({ data, credentialsId });
    }
  }, [usageConsolidationData?.credentialsId, postUsageConsolidation, kbId, patchUsageConsolidation]);

  // the connection depends on both the API credentials and the KB settings: check it again after either is saved.
  // While enabling, the check after the credentials are saved is made by the enable flow below
  useEffect(() => {
    const settingsSaved = prevHasSaved === false && usageConsolidation.hasSaved;
    const credentialsSaved = prevCredentialsUpdated === false && ucCredentials.isUpdated;

    if (settingsSaved || (credentialsSaved && !isEnabling)) {
      refetchConnectionStatus();
    }
  }, [
    isEnabling,
    prevCredentialsUpdated,
    prevHasSaved,
    refetchConnectionStatus,
    ucCredentials.isUpdated,
    usageConsolidation.hasSaved,
  ]);

  const onSubmitCredentials = ({ clientId, clientSecret }) => {
    updateUcCredentials({
      type: 'ucCredentials',
      attributes: {
        clientId,
        clientSecret,
      },
    });
  };

  // enabling creates the settings of the KB with defaults: the backend checks them with EBSCO,
  // and the admin can change them once the settings section is shown. The status is checked
  // again after every save, and shows the settings section once it reports connected.
  const createDefaultSettings = useCallback(() => {
    postUsageConsolidation({
      credentialsId: kbId,
      data: {
        type: 'ucSettings',
        attributes: {
          currency: stripes.currency || DEFAULT_CURRENCY,
          platformType: 'all',
          startMonth: 'jan',
        },
      },
    });
  }, [kbId, postUsageConsolidation, stripes.currency]);

  const onEnable = (credentials) => {
    const {
      clientId,
      clientSecret,
    } = ucCredentials.data;
    const credentialsChanged = !ucCredentials.isPresent
      || credentials.clientId !== clientId
      || credentials.clientSecret !== clientSecret;

    // Enable is offered only while the status says not enabled
    setIsEnabling(true);

    if (credentialsChanged) {
      // whether the KB has settings is known once the credentials are saved, see below
      onSubmitCredentials(credentials);
    } else {
      // the API credentials are present, so not enabled means the KB has no settings
      createDefaultSettings();
    }
  };

  useEffect(() => {
    if (!isEnabling) return;

    // with the API credentials saved, the status says whether the KB has settings: still not enabled
    // means it has none, any other reason means it has (the check reached EBSCO)
    if (prevCredentialsUpdated === false && ucCredentials.isUpdated) {
      refetchConnectionStatus().then(({ data }) => {
        if (data?.reason === NOT_ENABLED_REASON) {
          createDefaultSettings();
        } else {
          setIsEnabling(false);
        }
      });
    }

    const enableFinished = (prevHasSaved === false && usageConsolidation.hasSaved)
      || (prevSettingsFailed === false && usageConsolidation.isFailed)
      || (prevCredentialsFailed === false && ucCredentials.isFailed);

    if (enableFinished) {
      setIsEnabling(false);
    }
  }, [
    createDefaultSettings,
    isEnabling,
    prevCredentialsFailed,
    prevCredentialsUpdated,
    prevHasSaved,
    prevSettingsFailed,
    refetchConnectionStatus,
    ucCredentials.isFailed,
    ucCredentials.isUpdated,
    usageConsolidation.hasSaved,
    usageConsolidation.isFailed,
  ]);

  useEffect(() => {
    setIsEnabling(false);
  }, [kbId]);

  return (
    <TitleManager
      page={intl.formatMessage({ id: 'ui-eholdings.label.settings' })}
      record={intl.formatMessage({ id: 'ui-eholdings.settings.usageConsolidation' })}
    >
      {isLoading
        ? <Icon icon="spinner-ellipsis" />
        : (
          <View
            ucCredentials={ucCredentials}
            usageConsolidation={usageConsolidation}
            connectionStatus={connectionStatus}
            isCheckingStatus={isCheckingStatus || isLoadingSettings}
            isEnabled={isEnabled}
            isEnabling={isEnabling}
            isLoadFailed={isLoadFailed}
            isStatusUnavailable={isStatusUnavailable}
            disableResult={disableResult}
            isDisabling={isDisabling}
            onDisable={() => deleteUcSettings(kbId)}
            onEnable={onEnable}
            onSubmit={updateUsageConsolidation}
            onSubmitCredentials={onSubmitCredentials}
            currencies={currencies}
          />
        )
      }
    </TitleManager>
  );
};

SettingsUsageConsolidationRoute.propTypes = propTypes;

export default connect(
  store => ({
    usageConsolidation: selectPropFromData(store, 'usageConsolidation'),
    currencies: selectPropFromData(store, 'currencies'),
    ucCredentials: selectPropFromData(store, 'ucCredentials'),
  }), {
    clearUsageConsolidation: clearUsageConsolidationAction,
    getUsageConsolidation: getUsageConsolidationAction,
    patchUsageConsolidation: patchUsageConsolidationAction,
    postUsageConsolidation: postUsageConsolidationAction,
    getCurrencies: getCurrenciesAction,
    getUcCredentialsClientId: getUcCredentialsClientIdAction,
    getUcCredentialsClientSecret: getUcCredentialsClientSecretAction,
    getUcCredentials: getUcCredentialsAction,
    updateUcCredentials: updateUcCredentialsAction,
  }
)(withRouter(SettingsUsageConsolidationRoute));
