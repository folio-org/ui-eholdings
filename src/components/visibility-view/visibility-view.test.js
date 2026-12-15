import {
  render,
  cleanup,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

import Harness from '../../../test/jest/helpers/harness';

import { VisibilityView } from './visibility-view';
import { entityTypes } from '../../constants';

const visibility = [
  { category: 'PF', hidden: false, reason: '' },
  { category: 'FTF', hidden: true, reason: '' },
  { category: 'MARC', hidden: false, reason: '' },
];

const packageVisibility = [
  { category: 'PF', hidden: false, reason: '' },
  { category: 'FTF', hidden: false, reason: '' },
  { category: 'MARC', hidden: false, reason: '' },
];

const renderVisibilityView = (props = {}) => render(
  <Harness>
    <VisibilityView
      visibility={visibility}
      packageVisibility={packageVisibility}
      recordType="package"
      {...props}
    />
  </Harness>
);

describe('Given VisibilityView', () => {
  afterEach(cleanup);

  it('should render the visibility label', () => {
    const { getByText } = renderVisibilityView();

    expect(getByText('ui-eholdings.package.visibility')).toBeDefined();
  });

  it('should render a checkbox for each visibility option', () => {
    const { getByLabelText } = renderVisibilityView();

    expect(getByLabelText('ui-eholdings.visibility.PF')).toBeDefined();
    expect(getByLabelText('ui-eholdings.visibility.FTF')).toBeDefined();
    expect(getByLabelText('ui-eholdings.visibility.MARC')).toBeDefined();
  });

  it('should reflect the hidden state for each visibility option', () => {
    const { getByLabelText } = renderVisibilityView();

    expect(getByLabelText('ui-eholdings.visibility.PF')).not.toBeChecked();
    expect(getByLabelText('ui-eholdings.visibility.FTF')).toBeChecked();
    expect(getByLabelText('ui-eholdings.visibility.MARC')).not.toBeChecked();
  });

  it('should render every checkbox as disabled', () => {
    const { getByLabelText } = renderVisibilityView();

    expect(getByLabelText('ui-eholdings.visibility.PF')).toBeDisabled();
    expect(getByLabelText('ui-eholdings.visibility.FTF')).toBeDisabled();
    expect(getByLabelText('ui-eholdings.visibility.MARC')).toBeDisabled();
  });

  describe('when recordType is resource', () => {
    it('should not render (Set by package) message for hidden options that are not set in package', () => {
      const { queryAllByText } = renderVisibilityView({
        recordType: entityTypes.RESOURCE,
      });

      expect(queryAllByText('ui-eholdings.visibility.setByPackage').length).toEqual(0);
    });

    it('should display package-inherited visibility on a resource', () => {
      const { getByRole, getByText } = renderVisibilityView({
        recordType: entityTypes.RESOURCE,
        visibility: [{ category: 'PF', hidden: false, reason: '' }],
        packageVisibility: [{ category: 'PF', hidden: true }],
      });

      expect(getByRole('checkbox', {
        name: /ui-eholdings.visibility.PF/,
      })).toBeChecked();
      expect(getByText('ui-eholdings.visibility.setByPackage')).toBeInTheDocument();
    });

    it('should display the resource info popover with a new-tab learn-more link', () => {
      const { getByText, getByRole } = renderVisibilityView({
        recordType: entityTypes.RESOURCE,
      });

      fireEvent.click(getByRole('button', { name: 'info' }));

      expect(getByText('ui-eholdings.resource.visibility.infoPopover')).toBeInTheDocument();

      const learnMoreLink = getByRole('button', {
        name: 'ui-eholdings.resource.visibility.infoPopover.buttonLabel',
      });

      expect(learnMoreLink).toHaveAttribute(
        'href',
        'https://connect.ebsco.com/s/article/Holdings-Management-Hiding-Titles-and-Packages-on-Publication-Finder?language=en_US',
      );
      expect(learnMoreLink).toHaveAttribute('target', '_blank');
    });
  });
});
