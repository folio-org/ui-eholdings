import { FormattedMessage } from 'react-intl';

import {
  composeFilterParams,
  createStaticOptions,
  createOptionsFromFacets,
  createFlatOptions,
  createHandleClear,
  createHandleSelectSingle,
  createHandleSelectMultiple,
  createHasSelectedOptionSingle,
  createHasSelectedOptionMultiple,
  getSingleCurrentValue,
  getMultipleCurrentValue,
  simpleOptions,
  selectedFilters,
  createHideCondition,
} from '../utils/filter-utils';

export const selectionStatusFilterOptions = {
  ALL: 'all',
  TRUE: 'true',
  FALSE: 'false',
  ORDERED: 'ebsco',
};

export const visibilityStatusFilterOptions = {
  VISIBLE_SOMEWHERE: 'visibleSomewhere',
  HIDDEN_SOMEWHERE: 'hiddenSomewhere',
  HIDDEN_PF: 'hiddenInPF',
  HIDDEN_FTF: 'hiddenInFTF',
  HIDDEN_MARC: 'hiddenInMARC',
};

export const packageAccessFilterOptions = {
  ALL: 'all',
  PUBLIC: 'public',
  CONTROLLED: 'controlled',
};

export const EBSCO_PROVIDER_ID = 19;

export const FILTER_TYPES = {
  SELECT: 'select',
  SELECTION: 'selection',
  CHECKBOX: 'checkbox',
  MULTISELECT: 'multiselect',
};

export const FILTER_OPTIONS_SOURCE = {
  STATIC: 'static',
  FACETS: 'facets',
};


// here we're creating filters types based on their `traits`.
// for example, there could be a simple single-select filter, no groups, with a hardcoded set of options.
// we could also have a single-select grouped filter where data source is some data from back-end
// etc etc. as there is a large possibility of combinations of data sources, data formats, and different
// component APIs - instead of handling these differences with a bunch of if/elses -
// we can define these traits as self-contained functions that return
// some prop value for a filter component and then combine these traits together

const composeSingleSelectNonGroupedStaticFilter = (params) => composeFilterParams([
  createStaticOptions,
  getSingleCurrentValue,
  createHandleSelectSingle,
  createHandleClear,
  createHasSelectedOptionSingle,
], params);

const composeSingleSelectGroupedStaticFilter = (params) => composeFilterParams([
  createStaticOptions,
  createFlatOptions,
  getSingleCurrentValue,
  createHandleSelectSingle,
  createHandleClear,
  createHasSelectedOptionSingle,
], params);

const composeMultiSelectedNonGroupedFacetFilter = (params) => composeFilterParams([
  createOptionsFromFacets,
  getMultipleCurrentValue,
  createHandleSelectMultiple,
  createHandleClear,
  createHasSelectedOptionMultiple,
  createHideCondition,
], params);

export const baseSortFilterConfig = {
  name: 'sort',
  source: FILTER_OPTIONS_SOURCE.STATIC,
  label: <FormattedMessage id="ui-eholdings.label.sortOptions" />,
  compose: composeSingleSelectNonGroupedStaticFilter,
};

export const providerSortFilterConfig = {
  ...baseSortFilterConfig,
  options: simpleOptions('sort', 'relevance', [
    { labelId: 'ui-eholdings.filter.sortOptions.relevance', value: 'relevance' },
    { labelId: 'ui-eholdings.label.provider', value: 'name' }
  ]),
};

export const packageSortFilterConfig = {
  ...baseSortFilterConfig,
  options: simpleOptions('sort', 'relevance', [
    { labelId: 'ui-eholdings.filter.sortOptions.relevance', value: 'relevance' },
    { labelId: 'ui-eholdings.label.package', value: 'name' }
  ]),
};


export const selectionStatusVisibilityFilterConfig = {
  type: FILTER_TYPES.SELECTION,
  source: FILTER_OPTIONS_SOURCE.STATIC,
  name: 'selectedVisibilityStatus',
  label: <FormattedMessage id="ui-eholdings.label.selectionStatus" />,
  hasGroups: true,
  options: [
    {
      labelId: 'ui-eholdings.label.selectionStatus',
      options: [
        {
          labelId: 'ui-eholdings.filter.all',
          filters: {},
          isDefault: true,
        },
        {
          labelId: 'ui-eholdings.selected',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE),
        },
        {
          labelId: 'ui-eholdings.notSelected',
          filters: selectedFilters(selectionStatusFilterOptions.FALSE),
        },
        {
          labelId: 'ui-eholdings.label.orderedThrough',
          filters: selectedFilters(selectionStatusFilterOptions.ORDERED),
        },
      ],
    },
    {
      labelId: 'ui-eholdings.label.visibilityStatus',
      options: [
        {
          labelId: 'ui-eholdings.label.visibleSomewhere',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE, visibilityStatusFilterOptions.VISIBLE_SOMEWHERE),
        },
        {
          labelId: 'ui-eholdings.label.hiddenSomewhere',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE, visibilityStatusFilterOptions.HIDDEN_SOMEWHERE),
        },
        {
          labelId: 'ui-eholdings.label.hiddenPF',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE, visibilityStatusFilterOptions.HIDDEN_PF),
        },
        {
          labelId: 'ui-eholdings.label.hiddenFTF',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE, visibilityStatusFilterOptions.HIDDEN_FTF),
        },
        {
          labelId: 'ui-eholdings.label.hiddenMARC',
          filters: selectedFilters(selectionStatusFilterOptions.TRUE, visibilityStatusFilterOptions.HIDDEN_MARC),
        },
      ],
    },
  ],
  compose: composeSingleSelectGroupedStaticFilter,
};

export const selectionStatusFilterConfig = {
  type: FILTER_TYPES.CHECKBOX,
  source: FILTER_OPTIONS_SOURCE.STATIC,
  name: 'selected',
  label: <FormattedMessage id="ui-eholdings.label.selectionStatus" />,
  options: simpleOptions('selected', selectionStatusFilterOptions.ALL, [
    {
      labelId: 'ui-eholdings.filter.all',
      value: selectionStatusFilterOptions.ALL,
    },
    {
      labelId: 'ui-eholdings.selected',
      value: selectionStatusFilterOptions.TRUE,
    },
    {
      labelId: 'ui-eholdings.notSelected',
      value: selectionStatusFilterOptions.FALSE,
    },
  ]),
  compose: composeSingleSelectNonGroupedStaticFilter,
};

export const publicationTypeFilterConfig = {
  type: FILTER_TYPES.SELECT,
  source: FILTER_OPTIONS_SOURCE.STATIC,
  name: 'type',
  label: <FormattedMessage id="ui-eholdings.label.publicationType" />,
  options: simpleOptions('type', 'all', [
    { labelId: 'ui-eholdings.filter.all', value: 'all' },
    { labelId: 'ui-eholdings.filter.pubType.audiobook', value: 'audiobook' },
    { labelId: 'ui-eholdings.filter.pubType.book', value: 'book' },
    { labelId: 'ui-eholdings.filter.pubType.book_series', value: 'bookseries' },
    { labelId: 'ui-eholdings.filter.pubType.database', value: 'database' },
    { labelId: 'ui-eholdings.filter.pubType.journal', value: 'journal' },
    { labelId: 'ui-eholdings.filter.pubType.newsletter', value: 'newsletter' },
    { labelId: 'ui-eholdings.filter.pubType.newspaper', value: 'newspaper' },
    { labelId: 'ui-eholdings.filter.pubType.proceedings', value: 'proceedings' },
    { labelId: 'ui-eholdings.filter.pubType.report', value: 'report' },
    { labelId: 'ui-eholdings.filter.pubType.streaming_audio', value: 'streamingaudio' },
    { labelId: 'ui-eholdings.filter.pubType.streaming_video', value: 'streamingvideo' },
    { labelId: 'ui-eholdings.filter.pubType.thesis_dissertation', value: 'thesisdissertation' },
    { labelId: 'ui-eholdings.filter.pubType.website', value: 'website' },
    { labelId: 'ui-eholdings.filter.pubType.unspecified', value: 'unspecified' }
  ]),
  compose: composeSingleSelectNonGroupedStaticFilter,
};

export const titleSortFilterConfig = {
  ...baseSortFilterConfig,
  options: simpleOptions('sort', 'relevance', [
    { labelId: 'ui-eholdings.filter.sortOptions.relevance', value: 'relevance' },
    { labelId: 'ui-eholdings.label.title', value: 'name' }
  ]),
};

export const contentTypeFilterConfig = {
  type: FILTER_TYPES.SELECT,
  source: FILTER_OPTIONS_SOURCE.STATIC,
  name: 'type',
  label: <FormattedMessage id="ui-eholdings.package.contentType" />,
  options: simpleOptions('type', 'all', [
    { labelId: 'ui-eholdings.filter.all', value: 'all' },
    { labelId: 'ui-eholdings.filter.contentType.aggregated', value: 'aggregatedfulltext' },
    { labelId: 'ui-eholdings.filter.contentType.abstract', value: 'abstractandindex' },
    { labelId: 'ui-eholdings.filter.contentType.ebook', value: 'ebook' },
    { labelId: 'ui-eholdings.filter.contentType.ejournal', value: 'ejournal' },
    { labelId: 'ui-eholdings.filter.contentType.mixed_content', value: 'mixedcontent' },
    { labelId: 'ui-eholdings.filter.contentType.online_reference', value: 'onlinereference' },
    { labelId: 'ui-eholdings.filter.contentType.print', value: 'print' },
    { labelId: 'ui-eholdings.filter.contentType.streaming_media', value: 'streamingmedia' },
    { labelId: 'ui-eholdings.filter.contentType.unknown', value: 'unknown' }
  ]),
  compose: composeSingleSelectNonGroupedStaticFilter,
};

export const packageAccessFilterConfig = {
  type: FILTER_TYPES.CHECKBOX,
  source: FILTER_OPTIONS_SOURCE.STATIC,
  name: 'access',
  label: <FormattedMessage id="ui-eholdings.package.packageAccess" />,
  options: simpleOptions('access', packageAccessFilterOptions.ALL, [
    {
      labelId: 'ui-eholdings.filter.all',
      value: packageAccessFilterOptions.ALL,
    },
    {
      labelId: 'ui-eholdings.filter.packageAccess.public',
      value: packageAccessFilterOptions.PUBLIC,
    },
    {
      labelId: 'ui-eholdings.filter.packageAccess.controlled',
      value: packageAccessFilterOptions.CONTROLLED,
    },
  ]),
  compose: composeSingleSelectNonGroupedStaticFilter,
};

export const subjectsMajorHeadingsFilterConfig = {
  type: FILTER_TYPES.MULTISELECT,
  source: FILTER_OPTIONS_SOURCE.FACETS,
  facetName: 'subjects',
  name: 'subject',
  label: <FormattedMessage id="ui-eholdings.package.subjects" />,
  formatOptions: (options = []) => simpleOptions('subject', null, options.map(option => ({
    value: option.id,
    label: `${option.name} (${option.count})`,
  }))),
  compose: composeMultiSelectedNonGroupedFacetFilter,
};
