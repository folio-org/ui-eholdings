import {
  useCallback,
  useEffect,
  useState,
} from 'react';
import {
  useLocation,
  useHistory,
  useParams,
} from 'react-router';
import PropTypes from 'prop-types';
import queryString from 'qs';

import { TitleManager } from '@folio/stripes/core';

import View from '../../components/package/show';
import { SearchSection } from '../../components/search-section';
import TitleSearchFilters from '../../components/title-search-filters';
import { transformQueryParams } from '../../components/utilities';
import {
  usePackageModel,
  useUpdatePackageTitlesSelection,
  useProviderModel,
} from '../../hooks';
import {
  listTypes,
  accessTypesReduxStateShape,
  costPerUse as costPerUseShape,
  PAGE_SIZE,
  FIRST_PAGE,
  tagPaths,
  titleSortFilterConfig,
  selectionStatusFilterConfig,
  publicationTypeFilterConfig,
  packageAccessFilterConfig,
} from '../../constants';

const REFETCH_TITLES_DELAY = 4000;

const propTypes = {
  accessStatusTypes: accessTypesReduxStateShape.isRequired,
  clearCostPerUseData: PropTypes.func.isRequired,
  costPerUse: costPerUseShape.CostPerUseReduxStateShape.isRequired,
  getAccessTypes: PropTypes.func.isRequired,
  getCostPerUse: PropTypes.func.isRequired,
  getCostPerUsePackageTitles: PropTypes.func.isRequired,
  getPackageTitles: PropTypes.func.isRequired,
  getProxyTypes: PropTypes.func.isRequired,
  getTags: PropTypes.func.isRequired,
  packageTitles: PropTypes.shape({
    items: PropTypes.array.isRequired,
    totalResults: PropTypes.number.isRequired,
  }).isRequired,
  proxyTypes: PropTypes.object.isRequired,
  tagsModel: PropTypes.object.isRequired,
  tagsModelOfAlreadyAddedTags: PropTypes.object,
  updateFolioTags: PropTypes.func.isRequired,
};

const PackageShowRoute = ({
  accessStatusTypes,
  clearCostPerUseData,
  costPerUse,
  getAccessTypes,
  getCostPerUse,
  getCostPerUsePackageTitles,
  getPackageTitles,
  getProxyTypes,
  getTags,
  packageTitles,
  proxyTypes,
  tagsModel,
  tagsModelOfAlreadyAddedTags,
  updateFolioTags,
}) => {
  const history = useHistory();
  const location = useLocation();
  const params = useParams();

  const {
    filterTitles,
    sort,
    tags,
    type,
    'access-type': accessType,
    selected,
    visibility,
    access,
    searchfield = 'title',
    searchmode,
  } = queryString.parse(location.search.substring(1));
  const { packageId } = params;
  const [providerId] = packageId.split('-');

  const [pkgSearchParams, setPkgSearchParams] = useState({
    q: filterTitles,
    sort,
    searchfield,
    searchmode,
    count: PAGE_SIZE,
    page: FIRST_PAGE,
    filter: {
      tags,
      type,
      selected,
      visibility,
      access,
      'access-type': accessType,
    },
  });
  const [isTitlesUpdating, setIsTitlesUpdating] = useState(false);

  const onPackageDeleteSuccess = useCallback(() => {
    // if package was reached based on search we want to keep the search params
    // to show search results
    if (location.search) {
      history.replace({
        pathname: '/eholdings',
        search: location.search,
      }, { eholdings: true });
      // package was reached directly from url not by search, so we can just show the default search page
    } else {
      history.replace('/eholdings?searchType=packages', { eholdings: true });
    }
  }, [history, location.search]);

  const { model: provider } = useProviderModel({ providerId });
  const {
    model,
    deletePackage,
    updatePackageTags,
    selectPackage,
    deselectPackage,
  } = usePackageModel({
    packageId,
    onDeleteSuccess: onPackageDeleteSuccess,
    onUpdateSuccess: () => {},
  });

  useEffect(() => {
    getProxyTypes();
    getTags();
    getAccessTypes();

    return () => {
      clearCostPerUseData();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!packageTitles.isLoading) {
      setIsTitlesUpdating(false);
    }
  }, [packageTitles.isLoading]);

  useEffect(() => {
    const queryParams = transformQueryParams('titles', pkgSearchParams, { omitSearchMode: true });

    setIsTitlesUpdating(true);
    getPackageTitles({ packageId, params: queryParams });
  }, [pkgSearchParams, getPackageTitles, packageId]);

  const { updateTitles } = useUpdatePackageTitlesSelection({
    queryParams: transformQueryParams('titles', pkgSearchParams, { omitSearchMode: true }),
    packageModel: model,
    setIsTitlesUpdating,
    packageTitles,
    getPackageTitles,
  });

  const isFreshlySaved = location.state?.isFreshlySaved;

  // after saving the package in the edit route the backend needs some time to propagate
  // the changes to titles, so we refetch them once shortly after the page is loaded
  useEffect(() => {
    if (!isFreshlySaved) {
      return undefined;
    }

    const timeout = setTimeout(() => {
      const queryParams = transformQueryParams('titles', pkgSearchParams, { omitSearchMode: true });

      getPackageTitles({ packageId, params: queryParams });
    }, REFETCH_TITLES_DELAY);

    return () => clearTimeout(timeout);
  }, [isFreshlySaved, packageId]); // eslint-disable-line react-hooks/exhaustive-deps

  const addPackageToHoldings = () => {
    selectPackage().then(() => updateTitles());
  };

  const toggleSelected = () => {
    // if the package is custom setting the holding status to false
    // or deselecting the package will delete the package from holdings
    if (model.isCustom && !model.isSelected === false) {
      deletePackage(packageId);
    } else if (model.isSelected) {
      deselectPackage().then(() => updateTitles());
    } else {
      selectPackage().then(() => updateTitles());
    }
  };

  const searchTitles = (_params) => {
    const qs = queryString.parse(location.search, { ignoreQueryPrefix: true });
    const search = queryString.stringify({
      ...qs,
      filterTitles: pkgSearchParams.q,
      sort: pkgSearchParams.sort,
      tags: pkgSearchParams.filter?.tags,
      type: pkgSearchParams.filter?.type,
      'access-type': pkgSearchParams.filter?.['access-type'],
      selected: pkgSearchParams.filter?.selected,
      visibility: pkgSearchParams.filter?.visibility,
      access: pkgSearchParams.filter?.access,
      searchfield: pkgSearchParams.searchfield,
      searchmode: pkgSearchParams.searchmode,
    });

    history.replace({
      ...location,
      search,
    });

    setPkgSearchParams({
      ..._params,
      count: PAGE_SIZE,
      page: _params?.page || FIRST_PAGE,
    });
  };

  const fetchPackageTitles = (page) => {
    searchTitles({ ...pkgSearchParams, page });
  };

  const handleAccordionHeaderSearchActionsToggle = (isActionsDropdownOpen) => {
    if (isActionsDropdownOpen) {
      getTags(undefined, { path: tagPaths.alreadyAddedToRecords });
    }
  };

  const fetchPackageCostPerUse = (filterData) => {
    getCostPerUse(listTypes.PACKAGES, model.id, filterData);
  };

  const fetchCostPerUsePackageTitles = (filterData) => {
    getCostPerUsePackageTitles(model.id, filterData);
  };

  const loadMoreCostPerUsePackageTitles = (filterData) => {
    fetchCostPerUsePackageTitles(filterData);
  };

  const handleEdit = () => {
    const editRouteState = {
      pathname: `/eholdings/packages/${model.id}/edit`,
      search: location.search,
      state: {
        eholdings: true,
      },
    };

    history.replace(editRouteState);
  };

  const toggleTitles = () => {
    const queryParams = transformQueryParams('titles', pkgSearchParams);

    getPackageTitles({ packageId, params: queryParams });
  };

  const renderSearchSectionFilters = (props) => {
    return (
      <TitleSearchFilters
        availableFilters={[
          titleSortFilterConfig,
          selectionStatusFilterConfig,
          publicationTypeFilterConfig,
          packageAccessFilterConfig,
        ]}
        renderPackagesFilter={false}
        {...props}
      />
    );
  };

  return (
    <TitleManager record={model.name}>
      <View
        model={model}
        tagsModel={tagsModel}
        packageTitles={packageTitles}
        updateFolioTags={updateFolioTags}
        updatePackageTags={updatePackageTags}
        proxyTypes={proxyTypes}
        provider={provider}
        fetchPackageTitles={fetchPackageTitles}
        fetchPackageCostPerUse={fetchPackageCostPerUse}
        fetchCostPerUsePackageTitles={fetchCostPerUsePackageTitles}
        loadMoreCostPerUsePackageTitles={loadMoreCostPerUsePackageTitles}
        toggleSelected={toggleSelected}
        addPackageToHoldings={addPackageToHoldings}
        onEdit={handleEdit}
        accessStatusTypes={accessStatusTypes}
        costPerUse={costPerUse}
        isTitlesUpdating={isTitlesUpdating}
        pkgSearchParams={pkgSearchParams}
        onToggleTitles={toggleTitles}
        isFreshlySaved={isFreshlySaved}
        isNewRecord={
          history.action === 'REPLACE' &&
          location.state?.isNewRecord
        }
        isDestroyed={
          history.action === 'REPLACE' &&
          location.state?.isDestroyed
        }
        renderAccordionHeaderSearch={(props) => (
          <SearchSection
            queryProp={pkgSearchParams}
            tagsModelOfAlreadyAddedTags={tagsModelOfAlreadyAddedTags}
            accessTypes={accessStatusTypes}
            searchType={listTypes.TITLES}
            hideSearchMode
            onFilter={searchTitles}
            onToggleActions={handleAccordionHeaderSearchActionsToggle}
            renderFilters={renderSearchSectionFilters}
            {...props}
          />
        )}
      />
    </TitleManager>
  );
};

PackageShowRoute.propTypes = propTypes;

export default PackageShowRoute;
