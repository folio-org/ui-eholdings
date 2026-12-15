import { useMemo } from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import classNames from 'classnames';

import {
  Icon,
  MCLPagingTypes,
  MultiColumnList,
  TextLink,
} from '@folio/stripes/components';

import { HiddenLabel } from '../../../../hidden-label';
import SelectedLabel from '../../../../selected-label';
import InternalLink from '../../../../internal-link';
import CoverageDateList from '../../../../coverage-date-list';
import {
  PROVIDER_PACKAGES_LIST_COLUMN_MAPPING,
  PROVIDER_PACKAGES_LIST_COLUMNS,
} from '../../../../../constants/list-columns';
import { accessTypesReduxStateShape } from '../../../../../constants';

import styles from './provider-package-list.css';

const MAX_HEIGHT = 520;

const propTypes = {
  accessTypes: accessTypesReduxStateShape,
  providerPackages: PropTypes.shape({
    data: PropTypes.array.isRequired,
    fetchNextPage: PropTypes.func.isRequired,
    fetchPreviousPage: PropTypes.func.isRequired,
    isLoading: PropTypes.bool.isRequired,
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    totalResults: PropTypes.number,
  }),
  visibleColumns: PropTypes.arrayOf(PropTypes.string).isRequired,
};

const ProviderPackageList = ({
  providerPackages,
  accessTypes,
  visibleColumns,
}) => {
  const intl = useIntl();

  const {
    data: providerPackagesList,
    page,
    pageSize,
    isLoading,
    totalResults,
    fetchNextPage,
    fetchPreviousPage,
  } = providerPackages;

  const formatCellStyles = defaultClass => classNames(defaultClass, styles.cellTopAlign);
  const formatHeaderCellStyles = () => styles.headerCell;

  const handleMore = (_askAmount, _index, _firstIndex, direction) => {
    if (direction === 'next') {
      fetchNextPage();
    } else {
      fetchPreviousPage();
    }
  };

  const formatter = {
    [PROVIDER_PACKAGES_LIST_COLUMNS.STATUS]: item => {
      return (
        <div className={styles.statusCellWrapper}>
          <SelectedLabel isSelected={item.attributes.isSelected} />
          <HiddenLabel id={item.id} visibility={item.attributes.visibility} />
        </div>
      );
    },
    [PROVIDER_PACKAGES_LIST_COLUMNS.PACKAGE_NAME]: item => {
      return (
        <TextLink element="span">
          {({ className }) => (
            <InternalLink
              to={`/eholdings/packages/${item.id}`}
              className={className}
            >
              {item.attributes.name}
            </InternalLink>
          )}
        </TextLink>
      );
    },
    [PROVIDER_PACKAGES_LIST_COLUMNS.SELECTED_COUNT]: item => item.attributes.selectedCount,
    [PROVIDER_PACKAGES_LIST_COLUMNS.TITLES_COUNT]: item => item.attributes.titleCount,
    [PROVIDER_PACKAGES_LIST_COLUMNS.CONTENT_TYPE]: item => item.attributes.contentType,
    [PROVIDER_PACKAGES_LIST_COLUMNS.CUSTOM_COVERAGE]: item => {
      return (
        <CoverageDateList coverageArray={[item.attributes.customCoverage]} />
      );
    },
    [PROVIDER_PACKAGES_LIST_COLUMNS.PACKAGE_TYPE]: item => item.attributes.packageType,
    [PROVIDER_PACKAGES_LIST_COLUMNS.ACCESS_STATUS_TYPE]: item => {
      const accessTypeId = item.relationships?.accessType?.data?.id;
      const accessTypeName =
        accessTypes?.items?.data?.find(({ id }) => id === accessTypeId)?.attributes.name;

      return accessTypeName || '';
    },
    [PROVIDER_PACKAGES_LIST_COLUMNS.TAGS]: item => {
      const { tagList } = item.attributes.tags;

      return tagList.join(', ');
    },
  };

  const columnWidths = useMemo(() => ({
    [PROVIDER_PACKAGES_LIST_COLUMNS.STATUS]: '17%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.PACKAGE_NAME]: '25%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.SELECTED_COUNT]: '10%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.TITLES_COUNT]: '10%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.CONTENT_TYPE]: '15%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.CUSTOM_COVERAGE]: '17%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.PACKAGE_TYPE]: '12%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.ACCESS_STATUS_TYPE]: '16%',
    [PROVIDER_PACKAGES_LIST_COLUMNS.TAGS]: '12%',
  }), []);

  return (
    <div className={styles.packagesListContainer}>
      {isLoading
        ? <Icon icon="spinner-ellipsis" width="35px" />
        : (
          <MultiColumnList
            id="provider-package-list"
            maxHeight={MAX_HEIGHT}
            contentData={providerPackagesList}
            visibleColumns={visibleColumns}
            columnMapping={PROVIDER_PACKAGES_LIST_COLUMN_MAPPING}
            columnWidths={columnWidths}
            formatter={formatter}
            isEmptyMessage={intl.formatMessage({ id: 'ui-eholdings.notFound' })}
            loading={isLoading}
            totalCount={totalResults}
            onNeedMoreData={handleMore}
            pageAmount={pageSize}
            pagingType={MCLPagingTypes.PREV_NEXT}
            pagingOffset={pageSize * (page - 1)}
            getCellClass={formatCellStyles}
            getHeaderCellClass={formatHeaderCellStyles}
          />
        )}
    </div>
  );
};

ProviderPackageList.propTypes = propTypes;

export { ProviderPackageList };
