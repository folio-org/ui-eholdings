import {
  render,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

import { Form } from 'react-final-form';

import VisibilityField from './visibility-field';

const visibility = [
  { category: 'PF', hidden: false, reason: '' },
  { category: 'FTF', hidden: false, reason: '' },
  { category: 'MARC', hidden: true, reason: '' },
];

const renderVisibilityField = ({
  packageVisibility = [],
  initialValues = { visibility },
  onSubmit = jest.fn(),
} = {}) => render(
  <Form
    onSubmit={onSubmit}
    initialValues={initialValues}
    render={({ handleSubmit }) => (
      <form onSubmit={handleSubmit}>
        <VisibilityField packageVisibility={packageVisibility} />
        <button type="submit">Submit</button>
      </form>
    )}
  />
);

describe('Given VisibilityField', () => {
  it('should render a checkbox for each application', () => {
    const { getByRole } = renderVisibilityField();

    expect(getByRole('checkbox', { name: 'ui-eholdings.visibility.PF' })).toBeInTheDocument();
    expect(getByRole('checkbox', { name: 'ui-eholdings.visibility.FTF' })).toBeInTheDocument();
    expect(getByRole('checkbox', { name: 'ui-eholdings.visibility.MARC' })).toBeInTheDocument();
  });

  it('should render the label and visibility information popover', () => {
    const { getByText, getByTestId } = renderVisibilityField();

    expect(getByText('ui-eholdings.resource.visibility')).toBeInTheDocument();
    expect(getByTestId('resource-visibility-info-popover')).toBeInTheDocument();
  });

  it('should show inherited visibility as checked, disabled, and set by the package', () => {
    const { getByRole, getByText } = renderVisibilityField({
      packageVisibility: [
        { category: 'PF', hidden: true },
      ],
    });
    const publicationFinderCheckbox = getByRole('checkbox', {
      name: /ui-eholdings.visibility.PF/,
    });

    expect(publicationFinderCheckbox).toBeChecked();
    expect(publicationFinderCheckbox).toBeDisabled();
    expect(getByText('ui-eholdings.resource.visibility.setByPackage')).toBeInTheDocument();
  });

  it('should allow selecting an application and submit the visibility array', () => {
    const onSubmit = jest.fn();
    const { getByRole, getByText } = renderVisibilityField({ onSubmit });
    const fullTextFinderCheckbox = getByRole('checkbox', {
      name: 'ui-eholdings.visibility.FTF',
    });

    fireEvent.click(fullTextFinderCheckbox);
    fireEvent.click(getByText('Submit'));

    expect(onSubmit).toHaveBeenCalledWith({
      visibility: [
        { category: 'PF', hidden: false, reason: '' },
        { category: 'FTF', hidden: true, reason: '' },
        { category: 'MARC', hidden: true, reason: '' },
      ],
    }, expect.anything(), expect.anything());
  });
});
