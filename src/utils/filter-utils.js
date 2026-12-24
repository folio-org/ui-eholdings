import omit from 'lodash/omit';

export const selectedFilters = (selected, visibility) => ({
  selected,
  ...(visibility && { visibility }),
});

export const toDataOptions = (options, formatMessage) => options.map(({ labelId, options: groupOptions, ...option }) => {
  const label = formatMessage({ id: labelId });

  // Use the labelID as a unique, stable control identifier
  return groupOptions
    ? { label, options: toDataOptions(groupOptions, formatMessage) }
    : { ...option, label, value: option.value || labelId };
});

export const isCurrentOption = (option, ownedKeys, activeFilters) => {
  const filterComparator = (key) => {
    return Array.isArray(activeFilters[key])
      ? activeFilters[key].map(val => Number.parseInt(val, 10)).includes(Number.parseInt(option.filters[key], 10))
      : activeFilters[key] === option.filters[key];
  };

  return ownedKeys.every(key => filterComparator(key));
};

const findOptionByValue = (leaves, value) => leaves.find(option => option.value === value);

// list of filter names this control can set; they're all reset whenever the selection changes
export const getOwnedKeys = (options) => [...new Set(options.flatMap(({ filters }) => Object.keys(filters)))];

// this formats options from a hardcoded set of filter options
export const createStaticOptions = (res, { options, formatMessage }) => {
  return { options: toDataOptions(options, formatMessage) };
};

// this gets options from facets data available in the search results from BE
// and formats it for filter components
export const createOptionsFromFacets = (res, { facets, formatOptions, name, facetName, activeFilters }) => {
  const optionsFromFacets = formatOptions(facets?.[facetName]);

  if (!activeFilters[name]) {
    return { options: optionsFromFacets };
  }

  const selectedValues = Array.isArray(activeFilters[name]) ? activeFilters[name] : [activeFilters[name]];

  // these are the values that haven't been returned by facets, so we don't know their labels and counts
  const selectedOptions = formatOptions(selectedValues.map(value => ({
    name: value,
    id: Number.parseInt(value, 10),
    count: 0,
  })));


  const selectedValuesNotInFacets = selectedOptions.filter(selectedOption => !optionsFromFacets.some(fromFacets => fromFacets.value === selectedOption.value));

  return { options: [...optionsFromFacets, ...selectedValuesNotInFacets] };
};

// this function flattens options for filters that have groups
export const createFlatOptions = (res) => ({ flatOptions: res.options.flatMap(option => option.options ?? [option]) });


// this function selects current values for single-value type filters
export const getSingleCurrentValue = (res, { hasGroups, activeFilters }) => {
  const options = hasGroups ? res.flatOptions : res.options;

  const matched = options.find(option => isCurrentOption(option, getOwnedKeys(options), activeFilters));
  const current = matched
    ?? options.find(({ isDefault }) => isDefault)
    ?? { isDefault: true };

  return { current };
};

// this function selects current values for multtiple-value type filters
export const getMultipleCurrentValue = (res, { hasGroups, activeFilters }) => {
  const options = hasGroups ? res.flatOptions : res.options;
  const matched = options.filter(option => isCurrentOption(option, getOwnedKeys(options), activeFilters));

  return { current: matched };
};

// this function creates a filter clear handler
export const createHandleClear = (res, { hasGroups, onUpdate, activeFilters }) => ({ onClear: () => onUpdate(omit(activeFilters, getOwnedKeys(hasGroups ? res.flatOptions : res.options))) });

// this function creates a onChange handler for single-value type filters
export const createHandleSelectSingle = (res, { hasGroups, activeFilters, onUpdate }) => ({
  onSelect: (value) => {
    const options = hasGroups ? res.flatOptions : res.options;

    const selected = findOptionByValue(options, value);

    if (!selected) return;

    onUpdate({
      ...omit(activeFilters, getOwnedKeys(options)),
      // if this option is a default, clear the filters
      ...(selected.isDefault ? {} : selected.filters),
    });
  },
});

// this function creates a onChange handler for MultiSelection filters
export const createHandleSelectMultiple = (res, { hasGroups, name, onUpdate, activeFilters }) => ({
  onSelect: (values) => {
    const options = hasGroups ? res.flatOptions : res.options;

    const selectedValues = values.reduce((acc, option) => [...acc, option.filters[name]], []);

    onUpdate({
      ...omit(activeFilters, getOwnedKeys(options)),
      [name]: selectedValues,
    });
  },
});

export const createHasSelectedOptionSingle = (res, { hasGroups, activeFilters }) => {
  const options = hasGroups ? res.flatOptions : res.options;

  const hasUnmatchedFilters = !res.current && getOwnedKeys(options).some(key => activeFilters[key] !== undefined);

  const hasSelectedOption = !res.current?.isDefault || hasUnmatchedFilters;
  return { hasSelectedOption };
};

export const createHasSelectedOptionMultiple = (res, { hasGroups, activeFilters }) => {
  return { hasSelectedOption: getMultipleCurrentValue(res, { hasGroups, activeFilters }).current?.length > 0 };
};

export const createHideCondition = (res, { hasParamsApplied }) => {
  return { hide: !hasParamsApplied };
};

// this function calls all creator functions (createSimpleOptions, createHandleClear, etc...)
// accepted as the `filterParamCreators` argument, and builds an object with filters props
// such as options, onClear, onSelect, current values, hasSelectedOptions
export const composeFilterParams = (filterParamCreators, params) => {
  return filterParamCreators.reduce((acc, filterParamCreator) => {
    return { ...acc, ...filterParamCreator(acc, params) };
  }, {});
};


// Make an options list with simple one-to-one filters given a value for each option.
export const simpleOptions = (name, defaultValue, options) => options.map(({ labelId, label, value }) => ({
  labelId, // for static options defined in config
  label, // for data coming from BE facets response
  filters: { [name]: value },
  value,
  isDefault: value === defaultValue,
}));
