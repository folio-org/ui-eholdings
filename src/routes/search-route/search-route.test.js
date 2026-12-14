import { MemoryRouter } from 'react-router-dom';
import noop from 'lodash/noop';
import isEqual from 'lodash/isEqual';

import {
  render,
  cleanup,
  act,
  fireEvent,
  waitFor,
} from '@folio/jest-config-stripes/testing-library/react';

import SearchRoute from './search-route';
import PackagesFilter from '../../components/search-form/components/packages-filter';
import Harness from '../../../test/jest/helpers/harness';
import {
  PAGE_SIZE,
  searchTypes,
} from '../../constants';

const mockGetAccessTypes = jest.fn();
const mockGetTags = jest.fn();

jest.mock('../../redux/actions', () => ({
  ...jest.requireActual('../../redux/actions'),
  getAccessTypes: mockGetAccessTypes,
  getTags: mockGetTags,
}));

jest.mock('../../components/search-form/components/packages-filter', () => jest.fn(() => <div>PackagesFilter</div>));

const mockHistory = {
  replace: jest.fn(),
  push: jest.fn(),
};

const accessTypes = {
  isDeleted: false,
  isLoading: false,
  items: {
    data: [{
      id: 'access-type-id',
      type: 'accessTypes',
      attributes: {
        name: 'access type',
      },
    }],
  },
};

const location = {
  pathname: 'pathname',
  search: '',
  hash: '',
};

const match = {
  isExact: true,
  params: {},
  path: '/eholdings',
  url: '/eholdings',
};

const tagsModelOfAlreadyAddedTags = {
  request: {
    isResolved: true,
  },
};

const recordBySearchType = {
  [searchTypes.PROVIDERS]: {
    data: {
      id: '123355',
      isLoading: false,
      isLoaded: true,
      isSaving: false,
      attributes: {
        name: 'API DEV CORPORATE CUSTOMER',
        packagesTotal: 463,
        packagesSelected: 463,
        supportsCustomPackages: true,
      },
      relationships: {
        packages:{},
      },
    },
    id: '123355',
    name: 'API DEV CORPORATE CUSTOMER',
    packagesTotal: 463,
    packagesSelected: 463,
    providerToken: {},
    proxy: {},
  },
  [searchTypes.PACKAGES]: {
    id: 'package-id',
    name: 'package-name',
    providerName: 'package-provider-name',
    isSelected: true,
    selectedCount: 1,
    titleCount: 2,
    visibility: [
      { category: 'PF', hidden: false },
      { category: 'FTF', hidden: false },
      { category: 'MARC', hidden: false },
    ],
  },
  [searchTypes.TITLES]: {
    id: 'title-id',
    name: 'title-name',
    contributors: [
      {
        type: 'Author',
        contributor: 'Contributor Name',
      },
    ],
    publicationType: 'Book',
    publisherName: 'Publisher Name',
    identifiers: [
      {
        id: 'identifier-id',
        subtype: 'Online',
        type: 'ISBN',
      },
    ],
  },
};

const getCollection = (searchType, params) => {
  const page = {
    records: new Array(PAGE_SIZE).fill(recordBySearchType[searchType]),
    request: { isResolved: true },
  };

  const pages = new Array(3).fill(page);

  return {
    type: searchType,
    params: {
      q: 'test',
      offset: 1,
    },
    path: `/eholdings/${searchType}`,
    resolver: {
      state: {},
      models: {},
    },
    request: {
      errors: [],
      isRejected: false,
    },
    pages,
    pageSize: 100,
    isLoading: false,
    totalResults: 100,
    length: 100,
    currentPage: params.page,
    getPage: p => pages[p],
  };
};

const getComponent = (props = {}) => (
  <MemoryRouter>
    <Harness>
      <SearchRoute
        accessTypes={accessTypes}
        getAccessTypes={noop}
        getTags={noop}
        history={mockHistory}
        location={location}
        match={match}
        resolver={{
          query: jest.fn(getCollection),
        }}
        searchPackages={noop}
        searchProviders={noop}
        searchTitles={noop}
        tagsModelOfAlreadyAddedTags={tagsModelOfAlreadyAddedTags}
        titlesFacets={{}}
        {...props}
      />
    </Harness>
  </MemoryRouter>
);

const renderSearchRoute = (props = {}) => render(getComponent(props));

describe('Given SearchRoute', () => {
  beforeEach(() => {
    mockGetAccessTypes.mockClear();
    mockGetTags.mockClear();
  });

  afterEach(cleanup);

  it('should handle getAccessTypes', async () => {
    await act(async () => {
      await renderSearchRoute({
        getAccessTypes: mockGetAccessTypes,
      });
    });

    expect(mockGetAccessTypes).toHaveBeenCalled();
  });

  it('should handle getTags', async () => {
    await act(async () => {
      await renderSearchRoute({
        getTags: mockGetTags,
      });
    });

    expect(mockGetTags).toHaveBeenCalledWith(
      undefined,
      {
        path: '/eholdings/tags/summary?filter[rectype]=provider&filter[rectype]=package&filter[rectype]=title&filter[rectype]=resource'
      },
    );
  });

  describe('when search type is providers', () => {
    it('should render providers search filters', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=providers&sort=name',
        },
      });

      expect(getByTestId('providers-search-filters')).toBeDefined();
    });

    it('should render ProvidersSearchList', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=providers&q=a',
        },
      });

      expect(getByTestId('providers')).toBeDefined();
    });

    describe('when loaded more then 100 records and click on next button', () => {
      it('should handle searchProviders action', () => {
        const mockSearchProviders = jest.fn();
        const { getByTestId } = renderSearchRoute({
          searchProviders: mockSearchProviders,
          location: {
            ...location,
            search: '?searchType=providers&q=a',
          },
        });

        fireEvent.click(getByTestId('next-button'));

        expect(mockSearchProviders).toHaveBeenCalled();
      });
    });
  });

  describe('when search type is packages', () => {
    it('should render providers search filters', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=packages',
        },
      });

      expect(getByTestId('packages-search-filters')).toBeDefined();
    });

    it('should render PackagesSearchList with only a query', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=packages&q=a',
        },
      });

      expect(getByTestId('packages')).toBeDefined();
    });

    it('should render PackagesSearchList with only a content type filter', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=packages&filter[type]=b',
        },
      });

      expect(getByTestId('packages')).toBeDefined();
    });

    it('should render PackagesSearchList with only a selection filter', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=packages&filter[selected]=b',
        },
      });

      expect(getByTestId('packages')).toBeDefined();
    });

    it('should render PackagesSearchList with only an access filter', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=packages&filter[access]=b',
        },
      });

      expect(getByTestId('packages')).toBeDefined();
    });

    describe('when enter the value to search field and click on search', () => {
      it('should handle history push', () => {
        const {
          getByLabelText,
          getByText,
        } = renderSearchRoute({
          location: {
            ...location,
            search: '?searchType=packages',
          },
        });

        fireEvent.change(getByLabelText('ui-eholdings.search.enterYourSearch'), {
          target: { value: 'package' },
        });
        fireEvent.click(getByText('ui-eholdings.label.search'));

        expect(mockHistory.push).toHaveBeenCalled();
      });

      it('should apply a changed search field only when the search is submitted', () => {
        mockHistory.push.mockClear();
        const {
          getByLabelText,
          getByTestId,
          getByText,
        } = renderSearchRoute({
          location: {
            ...location,
            search: '?searchType=packages',
          },
        });

        fireEvent.change(getByLabelText('ui-eholdings.search.enterYourSearch'), {
          target: { value: 'package' },
        });
        fireEvent.change(getByTestId('field-to-search-select'), {
          target: { value: 'keyword' },
        });

        expect(mockHistory.push).not.toHaveBeenCalled();

        fireEvent.click(getByText('ui-eholdings.label.search'));

        expect(mockHistory.push).toHaveBeenCalledWith(expect.stringContaining('searchfield=keyword'));
      });

      it('should apply a changed search mode only when the search is submitted', () => {
        mockHistory.push.mockClear();
        const {
          getByLabelText,
          getByTestId,
          getByText,
        } = renderSearchRoute({
          location: {
            ...location,
            search: '?searchType=packages',
          },
        });

        fireEvent.change(getByLabelText('ui-eholdings.search.enterYourSearch'), {
          target: { value: 'package' },
        });
        fireEvent.change(getByTestId('search-mode-select'), {
          target: { value: 'exactmatch' },
        });

        expect(mockHistory.push).not.toHaveBeenCalled();

        fireEvent.click(getByText('ui-eholdings.label.search'));

        expect(mockHistory.push).toHaveBeenCalledWith(expect.stringContaining('searchmode=exactmatch'));
      });
    });

    describe('when loaded more then 100 records and click on next button', () => {
      it('should handle searchPackages action', () => {
        const mockSearchPackages = jest.fn();
        const { getByTestId } = renderSearchRoute({
          searchPackages: mockSearchPackages,
          location: {
            ...location,
            search: '?searchType=packages&q=a',
          },
        });

        fireEvent.click(getByTestId('next-button'));

        expect(mockSearchPackages).toHaveBeenCalled();
      });
    });

    describe('when click on item from list', () => {
      it('should handle history.push action', () => {
        const { getAllByTestId } = renderSearchRoute({
          location: {
            ...location,
            search: '?searchType=packages&q=a',
          },
        });

        fireEvent.click(getAllByTestId('search-package-list-item-link')[0]);

        expect(mockHistory.push).toHaveBeenCalled();
      });
    });
  });

  describe('when search type is titles', () => {
    it('should render providers search filters', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=titles',
        },
      });

      expect(getByTestId('titles-search-filters')).toBeDefined();
    });

    it('should render TitlesSearchList', () => {
      const { getByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=titles&q=a',
        },
      });

      expect(getByTestId('titles')).toBeDefined();
    });

    it('should not render TitlesSearchList for filter without query', () => {
      const { queryByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=titles&filter[type]=a',
        },
      });

      expect(queryByTestId('titles')).toBeNull();
    });

    it('should not render TitlesSearchList for only an access filter', () => {
      const { queryByTestId } = renderSearchRoute({
        location: {
          ...location,
          search: '?searchType=titles&filter[access]=public',
        },
      });

      expect(queryByTestId('titles')).toBeNull();
    });

    it('should pass the access filter to searchTitles', () => {
      const mockSearchTitles = jest.fn();
      const { getByTestId } = renderSearchRoute({
        searchTitles: mockSearchTitles,
        location: {
          ...location,
          search: '?searchType=titles&q=a&filter[access]=public',
        },
      });

      fireEvent.click(getByTestId('next-button'));

      expect(mockSearchTitles).toHaveBeenCalledWith(expect.objectContaining({
        filter: expect.objectContaining({ access: 'public' }),
      }));
    });

    describe('when loaded more then 100 records and click on next button', () => {
      it('should handle searchTitles action', () => {
        const mockSearchTitles = jest.fn();
        const { getByTestId } = renderSearchRoute({
          searchTitles: mockSearchTitles,
          location: {
            ...location,
            search: '?searchType=titles&q=a',
          },
        });

        fireEvent.click(getByTestId('next-button'));

        expect(mockSearchTitles).toHaveBeenCalled();
      });
    });

    describe('when searching titles by a lone query string', () => {
      it('should look up the same request that is dispatched, so loading state can clear', () => {
        const mockSearchTitles = jest.fn();
        const query = jest.fn(getCollection);

        const { getByTestId } = renderSearchRoute({
          searchTitles: mockSearchTitles,
          resolver: { query },
          location: { ...location, search: '?searchType=titles&q=a' },
        });

        fireEvent.click(getByTestId('next-button'));

        const { count, page, ...dispatched } = mockSearchTitles.mock.calls[0][0];

        expect(dispatched.filter).toBeUndefined();

        // every lookup (results + packages facet) must match the dispatched request
        query.mock.calls.forEach(([, lookup]) => {
          const { page: lookupPage, ...lookupParams } = lookup;

          expect(lookupParams).toEqual(dispatched);
        });
      });
    });

    describe('when a package filter is selected', () => {
      it('should dispatch and look up the facet request without packageIds', async () => {
        const mockSearchTitles = jest.fn();
        const query = jest.fn(getCollection);

        const { getByTestId } = renderSearchRoute({
          searchTitles: mockSearchTitles,
          resolver: { query },
          location: { ...location, search: '?searchType=titles&q=a&filter[packageIds]=4591' },
        });

        fireEvent.click(getByTestId('next-button'));

        // the facet request is dispatched deferred
        await waitFor(() => expect(mockSearchTitles).toHaveBeenCalledTimes(2));

        const [mainCall, facetCall] = mockSearchTitles.mock.calls.map(([p]) => p);

        expect(mainCall.filter).toEqual({ packageIds: '4591' });
        expect(facetCall.filter).toBeUndefined();

        const { count, page: facetPage, ...facetParams } = facetCall;
        const { count: mainCount, page: mainPage, filter, ...mainParams } = mainCall;

        // facet differs from the main request only by the dropped packageIds
        expect(facetParams).toEqual({ ...mainParams, filter: undefined });

        // and the facet lookup matches the dispatched facet request
        expect(query.mock.calls.some(([, lookup]) => {
          const { page, ...rest } = lookup;

          return isEqual(rest, facetParams);
        })).toBe(true);
      });
    });

    it('should cache selected package data to restore missing filter option', () => {
      const props = {
        location: {
          ...location,
          search: '?searchType=titles&q=a&filter[packageIds]=4591',
        },
        titlesFacets: {
          packages: [
            { count: 100, id: 4591, name: 'name1' },
            { count: 200, id: 5478, name: 'name2' },
          ],
        },
      };
      const { rerender } = renderSearchRoute(props);

      const expectedProps = {
        prevDataOfOptedPackage: { count: 100, id: '4591', name: 'name1' },
      };

      rerender(getComponent(props));
      rerender(getComponent(props));

      expect(PackagesFilter).toHaveBeenLastCalledWith(expect.objectContaining(expectedProps), {});
    });
  });

  describe('reset all', () => {
    const resetLabel = 'stripes-smart-components.resetAll';
    const renderPackages = (search = '?searchType=packages') => renderSearchRoute({
      location: { ...location, search },
    });

    beforeEach(() => {
      mockHistory.push.mockClear();
    });

    it('should be disabled with default search state', () => {
      const { getByText } = renderPackages();

      expect(getByText(resetLabel).closest('button')).toBeDisabled();
    });

    it('should be enabled when a search string is entered', () => {
      const { getByText, getByLabelText } = renderPackages();

      fireEvent.change(getByLabelText('ui-eholdings.search.enterYourSearch'), {
        target: { value: 'package' },
      });

      expect(getByText(resetLabel).closest('button')).toBeEnabled();
    });

    it('should be enabled when the url contains submitted params', () => {
      const { getByText } = renderPackages('?searchType=packages&q=a');

      expect(getByText(resetLabel).closest('button')).toBeEnabled();
    });

    it('should be enabled when only a search mode is selected', () => {
      const { getByText, getByTestId } = renderPackages();

      fireEvent.change(getByTestId('search-mode-select'), {
        target: { value: 'exactphrase' },
      });

      expect(getByText(resetLabel).closest('button')).toBeEnabled();
    });

    it('should push the default url for the current search type when clicked', () => {
      const { getByText } = renderPackages('?searchType=packages&q=a');

      fireEvent.click(getByText(resetLabel));

      expect(mockHistory.push).toHaveBeenCalledWith('/eholdings?searchType=packages');
    });

    it('should clear the search field when clicked', () => {
      const { getByText, getByLabelText } = renderPackages();
      const input = getByLabelText('ui-eholdings.search.enterYourSearch');

      fireEvent.change(input, { target: { value: 'package' } });
      fireEvent.click(getByText(resetLabel));

      expect(input).toHaveValue('');
    });
  });

  describe('when form is loading', () => {
    it('should show spinner in search input', () => {
      const { container } = renderSearchRoute({
        resolver: {
          query: () => {
            const result = {};

            result.hasLoaded = false;

            return result;
          },
        },
      });

      expect(container.querySelector('[icon=spinner-ellipsis]')).toBeDefined();
    });
  });
});
