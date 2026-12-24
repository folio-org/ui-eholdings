import { useRef } from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';
import extend from 'lodash/extend';

import {
  Accordion,
  FilterAccordionHeader,
  Label,
  RadioButton,
  Select,
  Selection,
  MultiSelection,
} from '@folio/stripes/components';
import { ColumnManagerMenu } from '@folio/stripes/smart-components';

import { ClearButton } from '../clear-button';
import { FILTER_TYPES } from '../../constants';
import {
  COLUMN_MAPPING_BY_LIST_TYPE,
  EXCLUDE_COLUMNS_FROM_ACTION_MENU,
} from '../../constants/list-columns';

import styles from './search-form.css';

const optionShape = PropTypes.shape({
  filters: PropTypes.objectOf(PropTypes.string).isRequired,
  isDefault: PropTypes.bool,
  labelId: PropTypes.string.isRequired,
});

const optionGroupShape = PropTypes.shape({
  labelId: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(optionShape).isRequired,
});

const propTypes = {
  activeFilters: PropTypes.object, // { filterName: filterValue }
  availableFilters: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.node.isRequired,
    name: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(PropTypes.oneOfType([optionShape, optionGroupShape])).isRequired,
    type: PropTypes.oneOf(Object.values(FILTER_TYPES)),
  })).isRequired,
  closedByDefault: PropTypes.bool,
  disabled: PropTypes.bool,
  hasAccordion: PropTypes.bool,
  hasColumnManager: PropTypes.bool,
  onUpdate: PropTypes.func.isRequired,
  results: PropTypes.shape({
    facets: PropTypes.object.isRequired,
  }),
  searchType: PropTypes.string.isRequired,
  toggleColumn: PropTypes.func,
  visibleColumns: PropTypes.arrayOf(PropTypes.string),
};


const filterOptionsByContains = (filterValue, dataOptions = []) => {
  const needle = filterValue.toLowerCase();
  const matches = ({ label }) => label.toLowerCase().includes(needle);

  return dataOptions.reduce((result, option) => {
    if (!option.options) {
      return matches(option) ? [...result, option] : result;
    }

    const options = matches(option) ? option.options : option.options.filter(matches);

    return options.length ? [...result, { ...option, options }] : result;
  }, []);
};

const SearchFilters = ({
  activeFilters = {},
  availableFilters,
  closedByDefault = true,
  disabled = false,
  hasAccordion = true,
  hasColumnManager = false,
  onUpdate,
  results,
  searchType,
  toggleColumn = noop,
  visibleColumns = [],
}) => {
  const { formatMessage } = useIntl();
  const labelRef = useRef(null);
  const columnManagerPrefix = `eholdings-${searchType}`;

  const handleClearButtonClick = (labelId, onClear) => {
    onClear();

    // focus on the default option for radio output
    setTimeout(() => {
      document.querySelector(`[aria-labelledby="${labelId}"] input[tabindex="0"]`)?.focus();
    });
  };

  const renderSingleSelection = ({ options, current, accordionLabelId, onSelect }) => {
    return (
      <div // NOSONAR - no element is more appropriate
        role="group"
        aria-labelledby={accordionLabelId}
      >
        <Selection
          dataOptions={options}
          value={current.value}
          onChange={onSelect}
          onFilter={filterOptionsByContains}
        />
      </div>
    );
  };

  const renderMultiselect = ({ options, current, accordionLabelId, onSelect }) => {
    return (
      <div // NOSONAR - no element is more appropriate
        role="group"
        aria-labelledby={accordionLabelId}
      >
        <MultiSelection
          dataOptions={options}
          onChange={onSelect}
          value={current}
          filterProps={{
            useContainsMatch: true,
          }}
        />
      </div>
    );
  };

  const renderSingleSelect = ({ options, current, accordionLabelId, onSelect }) => {
    return (
      <div // NOSONAR - no element is more appropriate
        role="group"
        aria-labelledby={accordionLabelId}
      >
        <Select
          dataOptions={options}
          validationEnabled={false}
          value={current.value}
          onChange={(e) => onSelect(e.target.value)}
        />
      </div>
    );
  };

  const renderRadioGroup = ({ name, options, current, accordionLabelId, onSelect }) => {
    return (
      <div
        role="radiogroup"
        aria-labelledby={accordionLabelId}
      >
        {options.map(({ label: radioBtnLabel, value }, i) => {
          const isChecked = value === current.value;

          return (
            <RadioButton
              role="radio"
              aria-checked={isChecked}
              tabIndex={isChecked ? 0 : -1}
              key={i}
              name={name}
              id={`eholdings-search-filters-${searchType}-${name}-${value}`}
              label={radioBtnLabel}
              value={value}
              checked={isChecked}
              disabled={disabled}
              onChange={() => onSelect(value)}
            />
          );
        })}
      </div>
    );
  };

  const typeRenderer = (type, filterProps) => {
    switch (type) {
      case FILTER_TYPES.SELECT:
        return renderSingleSelect(filterProps);
      case FILTER_TYPES.SELECTION:
        return renderSingleSelection(filterProps);
      case FILTER_TYPES.MULTISELECT:
        return renderMultiselect(filterProps);
      case FILTER_TYPES.CHECKBOX:
      default:
        return renderRadioGroup(filterProps);
    }
  };

  const renderFilters = () => {
    // there's some mutation magic happening here - before this call `results.pages` is empty
    // but right after the call it has entries. no idea why, but it works
    // why can't we simply get search results that we got from BE? why does redux and all this
    // eholdings data management complicate such a simple thing?
    // that's just another reason to get rid of redux in eholdings once and for all
    const collection = results
      ? extend(Object.create(results), {
        totalResults: results.length,
        hasFailed: results.request.isRejected,
        errors: results.request.errors,
        isLoading: results.isLoading,
        page: results.currentPage,
      })
      : null;

    return (
      <>
        {availableFilters.map(filterConfig => {
          const accordionLabelId = `filter-${searchType}-${filterConfig.name}-label`;

          // filterConfig object contains static data about a filter, such as the name,
          // accordion label, filter type. it also has `options` but this `options` property shouldn't
          // be passed to filters directly - they need to be formatted first according the the filter type
          // and data source. this is done via the `compose` step.

          // composedFilter is an object that contains props that will be passed to a filter component
          // such as options, values, onClear, onSelect etc. for more details see explanation in filterConfigs.js
          const composedFilter = filterConfig.compose({
            ...filterConfig,
            onUpdate,
            activeFilters,
            formatMessage,
            collection,
          });

          if (!composedFilter.options.length) {
            return null;
          }


          const filterProps = {
            name: filterConfig.name,
            options: composedFilter.options,
            current: composedFilter.current,
            accordionLabelId,
            onSelect: composedFilter.onSelect,
            label: filterConfig.label,
          };

          if (!hasAccordion) {
            return (
              <div
                key={filterConfig.name}
                className={styles.groupContainer}
              >
                <div className={styles.groupTitle}>
                  <Label
                    id={accordionLabelId}
                    ref={labelRef}
                  >
                    {filterConfig.label}
                  </Label>
                  <ClearButton
                    show={composedFilter.hasSelectedOption}
                    label={filterConfig.label}
                    className={styles.clearButton}
                    onClick={() => handleClearButtonClick(accordionLabelId, composedFilter.onClear)}
                  />
                </div>
                {typeRenderer(filterConfig.type, filterProps)}
              </div>
            );
          }

          return (
            <Accordion
              key={filterConfig.name}
              name={filterConfig.name}
              label={
                <span id={accordionLabelId}>
                  {filterConfig.label}
                </span>
              }
              separator={false}
              closedByDefault={closedByDefault}
              header={FilterAccordionHeader}
              displayClearButton={composedFilter.hasSelectedOption}
              onClearFilter={composedFilter.onClear}
              id={`filter-${searchType}-${filterConfig.name}`}
              className={styles['search-filter-accordion']}
            >
              {typeRenderer(filterConfig.type, filterProps)}
            </Accordion>
          );
        })}
      </>
    );
  };

  const renderColumnManager = () => {
    return (
      <ColumnManagerMenu
        prefix={columnManagerPrefix}
        columnMapping={COLUMN_MAPPING_BY_LIST_TYPE[searchType] || {}}
        visibleColumns={visibleColumns}
        excludeColumns={EXCLUDE_COLUMNS_FROM_ACTION_MENU[searchType]}
        toggleColumn={toggleColumn}
      />
    );
  };

  return (
    <div
      className={styles['search-filters']}
      role="tab"
      data-test-eholdings-search-filters={searchType}
      data-testid={`${searchType}-search-filters`}
    >
      {renderFilters()}
      {hasColumnManager && renderColumnManager()}
    </div>
  );
};

SearchFilters.propTypes = propTypes;

export default SearchFilters;
