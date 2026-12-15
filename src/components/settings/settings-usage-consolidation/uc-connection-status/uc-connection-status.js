import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import {
  Icon,
  KeyValue,
} from '@folio/stripes/components';

import css from './uc-connection-status.css';

const propTypes = {
  isError: PropTypes.bool,
  isLoading: PropTypes.bool,
  status: PropTypes.shape({
    connected: PropTypes.bool.isRequired,
    reason: PropTypes.oneOf(['notEnabled', 'authenticationFailed', 'verificationFailed']),
  }),
};

const renderValue = ({ isLoading, isError, status }) => {
  if (isLoading) {
    return <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.checking" />;
  }

  if (isError) {
    return <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.unavailable" />;
  }

  if (status.connected) {
    return (
      <Icon icon="check-circle" iconClassName={css.connected}>
        <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.connected" />
      </Icon>
    );
  }

  return (
    <>
      <Icon icon="exclamation-circle" iconClassName={css.notConnected}>
        <FormattedMessage id="ui-eholdings.settings.usageConsolidation.status.notConnected" />
      </Icon>
      {status.reason && (
        <div className={css.reason}>
          <FormattedMessage id={`ui-eholdings.settings.usageConsolidation.status.reason.${status.reason}`} />
        </div>
      )}
    </>
  );
};

/**
 * Shows whether the Usage Consolidation connection to EBSCO works. Shows nothing when
 * Usage Consolidation is not set up. The text label carries the state, so it does not
 * depend on the icon or its color.
 */
const UcConnectionStatus = ({
  isError = false,
  isLoading = false,
  status = null,
}) => {
  if (!isLoading && !isError && !status) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="uc-connection-status"
    >
      <KeyValue
        label={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.status" />}
        value={renderValue({ isLoading, isError, status })}
      />
    </div>
  );
};

UcConnectionStatus.propTypes = propTypes;

export default UcConnectionStatus;
