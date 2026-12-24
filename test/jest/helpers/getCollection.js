import {
  PAGE_SIZE,
  searchTypes,
} from '../../../src/constants';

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

export const getCollection = (searchType, params) => {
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
