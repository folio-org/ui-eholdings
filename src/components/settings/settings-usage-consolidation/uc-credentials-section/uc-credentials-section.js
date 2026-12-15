import PropTypes from 'prop-types';
import { Form } from 'react-final-form';
import {
  FormattedMessage,
  useIntl,
} from 'react-intl';

import {
  Button,
  Headline,
  TextField,
} from '@folio/stripes/components';

import ShowHidePasswordField from '../../../show-hide-password-field';

import css from './uc-credentials-section.css';

const propTypes = {
  // shown under the heading, e.g. whether Usage Consolidation is enabled for the knowledge base
  description: PropTypes.node,
  disabled: PropTypes.bool,
  initialValues: PropTypes.shape({
    clientId: PropTypes.string,
    clientSecret: PropTypes.string,
  }),
  isSaving: PropTypes.bool,
  // save: save changed credentials. enable: enable Usage Consolidation with these credentials,
  // which may be submitted unchanged.
  mode: PropTypes.oneOf(['save', 'enable']),
  onSubmit: PropTypes.func.isRequired,
};

const HEADING_ID = 'eholdings-settings-usage-consolidation-credentials-heading';

const validate = values => {
  const errors = {};

  if (!values.clientId) {
    errors.clientId = <FormattedMessage id="ui-eholdings.settings.usageConsolidation.clientId.validation" />;
  }

  if (!values.clientSecret) {
    errors.clientSecret = <FormattedMessage id="ui-eholdings.settings.usageConsolidation.apiKey.validation" />;
  }

  return errors;
};

/**
 * Usage Consolidation API credentials are shared by all KB credentials of the tenant, so they are
 * saved on their own, apart from the settings of the KB. The section sits inside the settings
 * <form> of the page, so it renders a group instead of a nested <form> and handles Enter itself.
 */
const UcCredentialsSection = ({
  description = null,
  disabled = false,
  initialValues = {},
  isSaving = false,
  mode = 'save',
  onSubmit,
}) => {
  const isEnableMode = mode === 'enable';
  const { formatMessage } = useIntl();
  const clientIdLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.clientId' });
  const apiKeyLabel = formatMessage({ id: 'ui-eholdings.settings.usageConsolidation.apiKey' });

  return (
    <Form
      onSubmit={onSubmit}
      initialValues={initialValues}
      validate={validate}
      render={({ handleSubmit, form, pristine, invalid }) => {
        const canSave = !disabled && !isSaving && !invalid && (isEnableMode || !pristine);

        const handleKeyDown = event => {
          if (event.key !== 'Enter' || event.target.tagName !== 'INPUT') {
            return;
          }

          // keep Enter from submitting the settings form this section sits in
          event.preventDefault();

          if (canSave) {
            handleSubmit();
          }
        };

        return (
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
          <section
            aria-labelledby={HEADING_ID}
            className={css.section}
            onKeyDown={handleKeyDown}
            data-testid="uc-credentials-section"
          >
            <Headline
              id={HEADING_ID}
              size="large"
              margin="small"
            >
              <FormattedMessage id="ui-eholdings.settings.usageConsolidation.credentials" />
            </Headline>
            {description}
            <ShowHidePasswordField
              id="eholdings-settings-usage-consolidation-client-id"
              name="clientId"
              className={css.passwordField}
              component={TextField}
              disabled={disabled}
              label={clientIdLabel}
              aria-label={clientIdLabel}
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
              label={apiKeyLabel}
              aria-label={apiKeyLabel}
              showButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.apiKey.show" />}
              hideButtonLabel={<FormattedMessage id="ui-eholdings.settings.usageConsolidation.apiKey.hide" />}
              required
              data-testId="field-clientSecret"
            />
            {!disabled && (
              <div className={css.actions}>
                <Button
                  onClick={() => form.reset()}
                  disabled={isSaving || pristine}
                  data-testid="uc-credentials-cancel-button"
                >
                  <FormattedMessage id="stripes-components.cancel" />
                </Button>
                <Button
                  buttonStyle="primary"
                  onClick={handleSubmit}
                  disabled={!canSave}
                  data-testid={isEnableMode ? 'uc-enable-button' : 'uc-credentials-save-button'}
                >
                  <FormattedMessage
                    id={isEnableMode
                      ? 'ui-eholdings.settings.usageConsolidation.enable'
                      : 'ui-eholdings.settings.usageConsolidation.credentials.save'}
                  />
                </Button>
              </div>
            )}
          </section>
        );
      }}
    />
  );
};

UcCredentialsSection.propTypes = propTypes;

export default UcCredentialsSection;
