import PropTypes from 'prop-types';
import { Field } from 'react-final-form';
import { FormattedMessage } from 'react-intl';
import { Checkbox, Headline } from '@folio/stripes/components';

import fieldsetStyles from '../../../fieldset-styles.css';
import VisibilityLabel from '../../../visibility-label/visibility-label';
import {
  isHiddenByPackage,
  VISIBILITY_CATEGORIES,
} from '../../../../utils/visibility';

const VisibilityField = ({ packageVisibility = [] }) => {
  return (
    <fieldset
      data-test-eholdings-resource-visibility-field
      data-testid="resource-visibility-field"
      className={fieldsetStyles.fieldset}
    >
      <Headline
        tag="legend"
        className={fieldsetStyles.label}
      >
        <VisibilityLabel />
      </Headline>
      {VISIBILITY_CATEGORIES.map((category, index) => {
        const isSetByPackage = isHiddenByPackage(category, packageVisibility);

        return (
          <Field
            key={category}
            type="checkbox"
            component={Checkbox}
            disabled={isSetByPackage}
            format={value => isSetByPackage || value}
            label={(
              <>
                <FormattedMessage id={`ui-eholdings.visibility.${category}`} />
                {isSetByPackage && (
                  <span>
                    {' '}
                    <FormattedMessage id="ui-eholdings.resource.visibility.setByPackage" />
                  </span>
                )}
              </>
            )}
            name={`visibility[${index}].hidden`}
          />
        );
      })}
    </fieldset>
  );
};

VisibilityField.propTypes = {
  packageVisibility: PropTypes.arrayOf(PropTypes.object),
};

export default VisibilityField;
