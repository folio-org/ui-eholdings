import { FormattedMessage, useIntl } from 'react-intl';
import PropTypes from 'prop-types';

import { InfoPopover } from '@folio/stripes/components';

import css from './visibility-label.css';

const LEARN_MORE_URL = 'https://connect.ebsco.com/s/article/Holdings-Management-Hiding-Titles-and-Packages-on-Publication-Finder?language=en_US';

const VisibilityLabel = ({ recordType = 'resource' }) => {
  const intl = useIntl();

  return (
    <div className={css.visibilityLabel}>
      <FormattedMessage id={`ui-eholdings.${recordType}.visibility`} />
      {recordType === 'resource' && (
        <InfoPopover
          data-testid="resource-visibility-info-popover"
          iconSize="medium"
          content={intl.formatMessage({ id: 'ui-eholdings.resource.visibility.infoPopover' })}
          buttonLabel={intl.formatMessage({ id: 'ui-eholdings.resource.visibility.infoPopover.buttonLabel' })}
          buttonHref={LEARN_MORE_URL}
          buttonTarget="_blank"
          allowAnchorClick
        />
      )}
    </div>
  );
};

VisibilityLabel.propTypes = {
  recordType: PropTypes.string,
};

export default VisibilityLabel;
