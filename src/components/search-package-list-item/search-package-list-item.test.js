import {
  screen,
  render,
  fireEvent
} from '@folio/jest-config-stripes/testing-library/react';

import { Router } from 'react-router';
import { createMemoryHistory } from 'history';

import SearchPackageListItem from './search-package-list-item';
import { HIDDEN_LABEL_RECORD_TYPES } from '../hidden-label';

jest.mock('../tags-label', () => () => (<div>TagsLabel component</div>));

const routerHistory = createMemoryHistory();

const testTags = ['first', 'second', 'third'];

const testPropsWithoutItem = {
  link: 'test-link-url',
};

const testBasicProps = {
  ...testPropsWithoutItem,
  item: {
    name: 'test-package-name',
    providerName: 'test-provider-name',
    isSelected: true,
    titleCount: 1,
    visibility: [
      {
        category: 'PF',
        reason: '',
        hidden: false,
      },
      {
        category: 'FTF',
        reason: '',
        hidden: false,
      },
      {
        category: 'MARC',
        reason: '',
        hidden: false,
      },
    ],
    tags: {
      tagList: testTags,
    },
  },
};

const testFullProps = {
  ...testBasicProps,
  item: {
    ...testBasicProps.item,
    customDisplayName: 'custom-name',
    visibility: [
      {
        category: 'PF',
        reason: '',
        hidden: false,
      },
      {
        category: 'FTF',
        reason: '',
        hidden: true,
      },
      {
        category: 'MARC',
        reason: '',
        hidden: true,
      },
    ],
  },
  showProviderName: true,
  showTitleCount: true,
  showTags: true,
};

describe('Given SearchPackageListItem', () => {
  const mockOnClick = jest.fn();

  const renderSearchPackageListItem = ({ ...props }) => render(
    <Router history={routerHistory}>
      <SearchPackageListItem {...props} />
    </Router>
  );

  it('should render skeleton when item is not provided', () => {
    const { getByTestId } = renderSearchPackageListItem(testPropsWithoutItem);

    expect(getByTestId('skeleton-element')).toBeDefined();
  });

  it('should render SearchPackageListItem link', () => {
    const { getByTestId } = renderSearchPackageListItem(testBasicProps);

    expect(getByTestId('search-package-list-item-link')).toBeDefined();
  });

  it('should not invoke onClick callback', () => {
    renderSearchPackageListItem(testBasicProps);
    fireEvent.click(screen.getByRole('link', { name: /test-package-name/ }));

    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('should not render HiddenLabel component', () => {
    const { queryByText } = renderSearchPackageListItem(testBasicProps);

    expect(queryByText('ui-eholdings.hidden')).toBeNull();
  });

  it('should invoke onClick callback', () => {
    const testPropsWithOnClick = {
      ...testBasicProps,
      onClick: mockOnClick,
    };

    renderSearchPackageListItem(testPropsWithOnClick);

    fireEvent.click(screen.getByRole('link', { name: /test-package-name/ }));

    expect(mockOnClick).toHaveBeenCalled();
  });

  it('should display package display name alongside name', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('test-package-name')).toBeDefined();
    expect(getByText('(custom-name)')).toBeDefined();
  });

  it('should display provider name', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('test-provider-name')).toBeDefined();
  });

  it('should display title count', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('ui-eholdings.label.totalTitles')).toBeDefined();
  });

  it('should render HiddenLabel component', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('ui-eholdings.hidden')).toBeDefined();
  });

  it('should show package hover text for HiddenLabel by default', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('ui-eholdings.hiddenDualCategories')).toBeDefined();
  });

  describe('when hiddenLabelRecordType is title', () => {
    it('should show title hover text for HiddenLabel', () => {
      const { getByText } = renderSearchPackageListItem({
        ...testFullProps,
        hiddenLabelRecordType: HIDDEN_LABEL_RECORD_TYPES.TITLE,
      });

      expect(getByText('ui-eholdings.title.hiddenDualCategories')).toBeDefined();
    });
  });

  it('should render TagsLabel component', () => {
    const { getByText } = renderSearchPackageListItem(testFullProps);

    expect(getByText('TagsLabel component')).toBeDefined();
  });
});
