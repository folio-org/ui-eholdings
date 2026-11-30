import { useMemo } from 'react';
import { FormattedMessage } from 'react-intl';

import {
  Checkbox,
  KeyValue,
} from '@folio/stripes/components';
import VisibilityLabel from '../visibility-label/visibility-label';
import {
  isHiddenByPackage,
  normalizeVisibility,
} from '../../utils/visibility';
import entityTypes from '../../constants/entityTypes';

import css from './visibility-view.css';

export const VisibilityView = ({
  visibility = [],
  packageVisibility = [],
  recordType = 'resource',
}) => {
  const setByPackageMessage = useMemo(() => (
    <span className={css.setByPackageMessage}>
      <FormattedMessage id="ui-eholdings.visibility.setByPackage" />
    </span>
  ), []);

  return (
    <KeyValue label={<VisibilityLabel recordType={recordType} />}>
      {normalizeVisibility(visibility).map(visibilityOption => {
        const isSetByPackage = (
          recordType === entityTypes.RESOURCE
          && (
            visibilityOption.hidden
            || isHiddenByPackage(visibilityOption.category, packageVisibility)
          )
        );

        return (
          <Checkbox
            key={visibilityOption.category}
            label={(
              <>
                <FormattedMessage id={`ui-eholdings.visibility.${visibilityOption.category}`} />
                {isSetByPackage ? setByPackageMessage : null}
              </>
            )}
            checked={visibilityOption.hidden || isSetByPackage}
            disabled
          />
        );
      })}
    </KeyValue>
  );
};
