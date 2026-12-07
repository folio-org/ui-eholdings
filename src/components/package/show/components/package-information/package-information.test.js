import {
  render,
  cleanup,
} from '@folio/jest-config-stripes/testing-library/react';

import Harness from '../../../../../../test/jest/helpers/harness';

import PackageInformation from './package-information';

describe('Given PackageInformation', () => {
  let component;
  const onToggleMock = jest.fn();

  const renderPackageInformation = ({ model = {}, ...props } = {}) => render(
    <Harness>
      <PackageInformation
        isOpen
        onToggle={onToggleMock}
        model={{
          providerId: 'provider-id',
          providerName: 'provider-name',
          contentType: 'book',
          packageType: 'complete',
          selectedCount: 10,
          titleCount: 20,
          ...model,
        }}
        {...props}
      />
    </Harness>
  );

  afterEach(() => {
    cleanup();
    onToggleMock.mockClear();
  });

  it('should render an accordion', () => {
    component = renderPackageInformation();
    expect(component.getByText('ui-eholdings.label.packageInformation')).toBeDefined();
  });

  it('should display a link to provider', () => {
    component = renderPackageInformation();
    expect(component.getByText('provider-name').href).toBe('http://localhost/eholdings/providers/provider-id');
  });

  it('should display content type', () => {
    component = renderPackageInformation();
    expect(component.getByTestId('package-details-content-type').textContent).toBe('book');
  });

  it('should display package type', () => {
    component = renderPackageInformation();
    expect(component.getByTestId('package-details-type').textContent).toBe('complete');
  });

  it('should display selected count', () => {
    component = renderPackageInformation();
    expect(component.getByTestId('package-details-titles-selected').textContent).toBe('10');
  });

  it('should display content type', () => {
    component = renderPackageInformation();
    expect(component.getByTestId('package-details-titles-total').textContent).toBe('20');
  });

  it('should display free access when isFreeAccess is true', () => {
    component = renderPackageInformation({ model: { isFreeAccess: true } });

    expect(component.getByText('ui-eholdings.package.public')).toBeDefined();
  });

  it('should display controlled access when isFreeAccess is false', () => {
    component = renderPackageInformation({ model: { isFreeAccess: false } });

    expect(component.getByText('ui-eholdings.package.controlled')).toBeDefined();
  });

  it.each([undefined, null])('should display NoValue when isFreeAccess is %s', (isFreeAccess) => {
    component = renderPackageInformation({ model: { isFreeAccess } });

    expect(component.getByText('NoValue')).toBeDefined();
  });

  it('should hide the subjects row when both subject fields are empty', () => {
    component = renderPackageInformation({
      model: {
        managedSubjects: [],
        customSubjects: [],
      },
    });

    expect(component.queryByTestId('package-details-managed-subjects')).toBeNull();
    expect(component.queryByTestId('package-details-custom-subjects')).toBeNull();
  });

  it('should display subjects in API order separated by semicolons without spaces', () => {
    component = renderPackageInformation({
      model: {
        managedSubjects: ['Statistics', 'Mathematics'],
        customSubjects: ['Open Access Resources', 'Data Science'],
      },
    });

    expect(component.getByTestId('package-details-managed-subjects').textContent).toBe('Statistics;Mathematics');
    expect(component.getByTestId('package-details-custom-subjects').textContent).toBe('Open Access Resources;Data Science');
  });

  it.each([
    [{ managedSubjects: ['Mathematics'], customSubjects: [] }, 'Mathematics', 'NoValue'],
    [{ managedSubjects: [], customSubjects: ['Data Science'] }, 'NoValue', 'Data Science'],
  ])(
    'should display NoValue for the empty subject field when its sibling has values',
    (subjects, managed, custom) => {
      component = renderPackageInformation({
        model: subjects,
      });

      expect(component.getByTestId('package-details-managed-subjects').textContent).toBe(managed);
      expect(component.getByTestId('package-details-custom-subjects').textContent).toBe(custom);
    }
  );

  it('should display all subject values when a field has 100 values', () => {
    const managedSubjects = Array.from({ length: 100 }, (_, index) => `Subject ${index + 1}`);
    const expectedSubjects = managedSubjects.join(';');
    component = renderPackageInformation({
      model: {
        managedSubjects,
        customSubjects: [],
      },
    });

    expect(component.getByTestId('package-details-managed-subjects').textContent).toBe(expectedSubjects);
  });

  describe('when package does not have content type', () => {
    it('should not display content type', () => {
      component = renderPackageInformation({
        model: {
          contentType: null,
        },
      });
      expect(component.queryByTestId('package-details-content-type')).toBeNull();
    });
  });

  describe('when package does not have type', () => {
    it('should not display package type', () => {
      component = renderPackageInformation({
        model: {
          packageType: null,
        },
      });
      expect(component.queryByTestId('package-details-type')).toBeNull();
    });
  });
});
