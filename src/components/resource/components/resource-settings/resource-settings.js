import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import {
  Accordion,
  Headline,
  KeyValue,
  Icon,
  Row,
  Col,
} from '@folio/stripes/components';

import AccessTypeDisplay from '../../../access-type-display';
import { VisibilityView } from '../../../visibility-view';
import ProxyDisplay from '../../../proxy-display';
import ExternalLink from '../../../external-link/external-link';
import { getAccessTypeId } from '../../../utilities';
import {
  accessTypesReduxStateShape,
  entityTypes,
} from '../../../../constants';

const propTypes = {
  accessStatusTypes: accessTypesReduxStateShape.isRequired,
  isOpen: PropTypes.bool.isRequired,
  model: PropTypes.object.isRequired,
  onToggle: PropTypes.func.isRequired,
  proxyTypes: PropTypes.object.isRequired,
  resourceSelected: PropTypes.bool.isRequired,
};

const COL_SIZES = {
  md: 6,
  xs: 12,
};

const ResourceSettings = ({
  isOpen,
  onToggle,
  model,
  accessStatusTypes,
  proxyTypes,
}) => {
  const hasInheritedProxy = !!model.package?.proxy?.id;
  const hasProxiedUrl = !!model.proxy?.proxiedUrl;

  const haveAccessTypesLoaded = !accessStatusTypes?.isLoading && !model.isLoading;
  const isAccessStatusTypes = accessStatusTypes?.items?.data?.length > 0;

  return (
    <Accordion
      label={(
        <Headline size="large" tag="h3">
          <FormattedMessage id="ui-eholdings.resource.resourceSettings" />
        </Headline>
      )}
      open={isOpen}
      id="resourceShowSettings"
      onToggle={onToggle}
    >
      <Row>
        <Col {...COL_SIZES}>
          <VisibilityView
            visibility={model.visibility}
            packageVisibility={model.package.visibility}
            recordType={entityTypes.RESOURCE}
          />
        </Col>
        {model.url && (
          <Col {...COL_SIZES}>
            <KeyValue label={model.package.isCustom
              ? <FormattedMessage id="ui-eholdings.custom" />
              : <FormattedMessage id="ui-eholdings.managed" />}
            >
              <div data-test-eholdings-resource-show-url>
                <ExternalLink
                  href={model.url}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              </div>
            </KeyValue>
          </Col>
        )}
        {hasInheritedProxy && (
          <Col {...COL_SIZES}>
            {!proxyTypes.request.isResolved || model.isLoading
              ? <Icon icon="spinner-ellipsis" />
              : (
                <ProxyDisplay
                  proxy={model.proxy}
                  proxyTypesRecords={proxyTypes.resolver.state.proxyTypes.records}
                  inheritedProxyId={model.package.proxy.id}
                />
              )}
          </Col>
        )}
        {hasProxiedUrl && (
          <Col {...COL_SIZES}>
            <KeyValue label={<FormattedMessage id="ui-eholdings.proxiedUrl" />}>
              <ExternalLink
                href={model.proxy.proxiedUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            </KeyValue>
          </Col>
        )}
        {isAccessStatusTypes && (
          <Col {...COL_SIZES}>
            <div data-test-eholdings-access-type>
              {haveAccessTypesLoaded
                ? (
                  <AccessTypeDisplay
                    accessTypeId={getAccessTypeId(model)}
                    accessStatusTypes={accessStatusTypes}
                  />
                )
                : <Icon icon="spinner-ellipsis" />
              }
            </div>
          </Col>
        )}
      </Row>
    </Accordion>
  );
};

ResourceSettings.propTypes = propTypes;

export default ResourceSettings;
