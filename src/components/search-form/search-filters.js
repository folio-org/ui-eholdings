import { useRef } from 'react';
import { useIntl } from 'react-intl';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';
import get from 'lodash/get';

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
import { isEmpty } from 'lodash';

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
  facets: PropTypes.shape({
    subjects: PropTypes.array.isRequired,
  }),
  hasAccordion: PropTypes.bool,
  hasColumnManager: PropTypes.bool,
  onUpdate: PropTypes.func.isRequired,
  params: PropTypes.object.isRequired,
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
  params,
  onUpdate,
  facets,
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
            facets,
            hasParamsApplied: !isEmpty(params),
          });

          if (!composedFilter.options.length || composedFilter.hide) {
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

export default connect(
  (store, ownProps) => ({
    facets: get(store, ['eholdings', 'data', ownProps.searchType, 'facets'], []),
  }),
)(SearchFilters);
