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
  useUcStatus,
} from '../hooks';
import {
  usageConsolidation as ucReduxStateShape,
  ucCredentialsReduxStateShape,
} from '../constants';

const UC_STATUS_REASONS = {
  NOT_ENABLED: 'notEnabled',
  AUTHENTICATION_FAILED: 'authenticationFailed',
  VERIFICATION_FAILED: 'verificationFailed',
};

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
  const [formData, setFormData] = useState({});
  const [usageConsolidationWasCleared, setUsageConsolidationWasCleared] = useState({});
  const prevKbId = usePrevious(kbId);
  const stripes = useStripes();
  const {
    data: usageConsolidationData,
    isLoading,
  } = usageConsolidation;

  const hasPermToView = stripes.hasPerm('ui-eholdings.settings.usage-consolidation.view');

  const {
    data: ucStatus,
    isError: isStatusFailed,
    isLoading: isStatusLoading,
  } = useUcStatus({
    credentialsId: kbId,
    enabled: hasPermToView,
  });
  // settings exist even when the connection to EBSCO does not work, and they are also loaded
  // when the status is unavailable (e.g. a backend that has no status endpoint)
  const hasNoSettings = !isStatusFailed && ucStatus?.reason === UC_STATUS_REASONS.NOT_ENABLED;
  const shouldLoadSettings = !isStatusLoading && !hasNoSettings;

  if (!hasPermToView) {
    history.push({
      pathname: '/settings/eholdings',
    });
  }

  useEffect(() => {
    const isNewPage = kbId !== prevKbId;

    if (isNewPage) {
      setFormData({});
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
    if (usageConsolidationWasCleared[kbId] && shouldLoadSettings) {
      getUsageConsolidation(kbId);
    }
  }, [getUsageConsolidation, kbId, shouldLoadSettings, usageConsolidationWasCleared]);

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

  useEffect(() => {
    if (
      usageConsolidationWasCleared[kbId] &&
      ucCredentials.isUpdated &&
      ucCredentials.isPresent &&
      !isEmpty(formData)
    ) {
      updateUsageConsolidation(formData);
    }
  }, [ucCredentials, formData, updateUsageConsolidation, usageConsolidationWasCleared, kbId]);

  const onSubmit = (params) => {
    const {
      clientId,
      clientSecret,
    } = params;
    const {
      clientId: initialClientId,
      clientSecret: initialClientSecret,
    } = ucCredentials.data;

    if (
      clientId !== initialClientId ||
      clientSecret !== initialClientSecret
    ) {
      updateUcCredentials({
        type: 'ucCredentials',
        attributes: {
          clientId,
          clientSecret,
        },
      });

      setFormData(params);
    } else {
      updateUsageConsolidation(params);
    }
  };

  const getConnectionFailure = () => {
    // saving settings checks the connection, so it worked after a save
    if (isStatusFailed || usageConsolidation.hasSaved) {
      return undefined;
    }

    // formData holds the credentials sent from this page: once saved, EBSCO has accepted them
    const areNewCredentialsAccepted = ucCredentials.isUpdated && !isEmpty(formData);

    if (ucStatus?.reason === UC_STATUS_REASONS.AUTHENTICATION_FAILED && !areNewCredentialsAccepted) {
      return UC_STATUS_REASONS.AUTHENTICATION_FAILED;
    }

    if (ucStatus?.reason === UC_STATUS_REASONS.VERIFICATION_FAILED) {
      return UC_STATUS_REASONS.VERIFICATION_FAILED;
    }

    return undefined;
  };

  return (
    <TitleManager
      page={intl.formatMessage({ id: 'ui-eholdings.label.settings' })}
      record={intl.formatMessage({ id: 'ui-eholdings.settings.usageConsolidation' })}
    >
      {isLoading || isStatusLoading
        ? <Icon icon="spinner-ellipsis" />
        : (
          <View
            connectionFailure={getConnectionFailure()}
            ucCredentials={ucCredentials}
            usageConsolidation={usageConsolidation}
            isNotEnabled={hasNoSettings && !usageConsolidationData?.credentialsId}
            onSubmit={onSubmit}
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
