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
  toDataOptions,
  isCurrentOption,
  getOwnedKeys,
  selectedFilters,
} from './filter-utils';

describe('filter utils', () => {
  const formatMessage = ({ id }) => `${id} formatted`;

  const sortOptions = simpleOptions('sort', 'relevance', [
    { labelId: 'relevance', value: 'relevance' },
    { labelId: 'name', value: 'name' },
  ]);
  const [relevanceOption, nameOption] = sortOptions;

  describe('toDataOptions', () => {
    describe('when options are not grouped', () => {
      it('should populate result with required properties', () => {
        const options = [{ labelId: 'label-id', value: 'value' }];

        expect(toDataOptions(options, formatMessage)).toEqual([{
          label: 'label-id formatted',
          value: 'value',
        }]);
      });
    });

    describe('when value is not present', () => {
      it('should use labelId as value', () => {
        const options = [{ labelId: 'label-id' }];

        expect(toDataOptions(options, formatMessage)).toEqual([{
          label: 'label-id formatted',
          value: 'label-id',
        }]);
      });
    });

    describe('when options are grouped', () => {
      it('should keep grouped options together', () => {
        const options = [{
          labelId: 'label-id',
          options: [{
            labelId: 'option-1-label',
            value: 'value-1',
          }, {
            labelId: 'option-2-label',
            value: 'value-2',
          }],
        }];

        expect(toDataOptions(options, formatMessage)).toEqual([{
          label: 'label-id formatted',
          options: [{
            label: 'option-1-label formatted',
            value: 'value-1',
          }, {
            label: 'option-2-label formatted',
            value: 'value-2',
          }],
        }]);
      });
    });
  });

  describe('simpleOptions', () => {
    describe('when options have a labelId and a value', () => {
      it('should build one-to-one filter options and mark the default', () => {
        expect(sortOptions).toEqual([
          { labelId: 'relevance', filters: { sort: 'relevance' }, value: 'relevance', isDefault: true },
          { labelId: 'name', filters: { sort: 'name' }, value: 'name', isDefault: false },
        ]);
      });
    });

    describe('when options come from facets', () => {
      it('should keep the label', () => {
        const [option] = simpleOptions('tags', undefined, [{ label: 'Tag', value: 'tag' }]);

        expect(option.label).toBe('Tag');
      });
    });
  });

  describe('selectedFilters', () => {
    describe('when visibility is not provided', () => {
      it('should return only selected', () => {
        expect(selectedFilters('a')).toEqual({ selected: 'a' });
      });
    });

    describe('when visibility is provided', () => {
      it('should return selected and visibility', () => {
        expect(selectedFilters('a', 'b')).toEqual({ selected: 'a', visibility: 'b' });
      });
    });
  });

  describe('isCurrentOption', () => {
    describe('when active filter is a scalar', () => {
      it('should return true if values are equal', () => {
        expect(isCurrentOption(nameOption, ['sort'], { sort: 'name' })).toBe(true);
      });

      it('should return false if values are different', () => {
        expect(isCurrentOption(nameOption, ['sort'], { sort: 'relevance' })).toBe(false);
      });
    });

    describe('when active filter is an array', () => {
      const option = { filters: { type: '2' } };

      it('should return true if the array contains the option value compared numerically', () => {
        expect(isCurrentOption(option, ['type'], { type: ['1', 2] })).toBe(true);
      });

      it('should return false if the array does not contain the option value', () => {
        expect(isCurrentOption(option, ['type'], { type: ['1', '3'] })).toBe(false);
      });
    });

    describe('when there are multiple owned keys', () => {
      const option = { filters: { a: '1', b: '2' } };

      it('should return true if every key matches', () => {
        expect(isCurrentOption(option, ['a', 'b'], { a: '1', b: '2' })).toBe(true);
      });

      it('should return false if any key does not match', () => {
        expect(isCurrentOption(option, ['a', 'b'], { a: '1', b: '3' })).toBe(false);
      });
    });
  });

  describe('getOwnedKeys', () => {
    describe('when options have overlapping filters', () => {
      it('should return unique filter keys', () => {
        const options = [{ filters: { a: 1, b: 2 } }, { filters: { b: 3, c: 4 } }];

        expect(getOwnedKeys(options)).toEqual(['a', 'b', 'c']);
      });
    });

    describe('when there are no options', () => {
      it('should return an empty array', () => {
        expect(getOwnedKeys([])).toEqual([]);
      });
    });
  });

  describe('getSingleCurrentValue', () => {
    const res = { options: sortOptions };

    describe('when an option matches active filters', () => {
      it('should return the matching option', () => {
        expect(getSingleCurrentValue(res, { activeFilters: { sort: 'name' } })).toEqual({ current: nameOption });
      });
    });

    describe('when no option matches active filters', () => {
      it('should return the default option', () => {
        expect(getSingleCurrentValue(res, { activeFilters: {} })).toEqual({ current: relevanceOption });
      });
    });

    describe('when no option matches and there is no default option', () => {
      it('should return a default placeholder', () => {
        const options = [{ filters: { sort: 'name' }, value: 'name' }];

        expect(getSingleCurrentValue({ options }, { activeFilters: {} })).toEqual({ current: { isDefault: true } });
      });
    });

    describe('when options are grouped', () => {
      it('should read flatOptions', () => {
        const params = { hasGroups: true, activeFilters: { sort: 'name' } };

        expect(getSingleCurrentValue({ options: [], flatOptions: sortOptions }, params)).toEqual({ current: nameOption });
      });
    });
  });

  describe('getMultipleCurrentValue', () => {
    const tagOptions = [
      { filters: { tags: '1' } },
      { filters: { tags: '2' } },
      { filters: { tags: '3' } },
    ];

    describe('when some options match active filters', () => {
      it('should return only matching options', () => {
        expect(getMultipleCurrentValue({ options: tagOptions }, { activeFilters: { tags: ['1', '3'] } }))
          .toEqual({ current: [tagOptions[0], tagOptions[2]] });
      });
    });

    describe('when no options match active filters', () => {
      it('should return an empty array', () => {
        expect(getMultipleCurrentValue({ options: tagOptions }, { activeFilters: {} })).toEqual({ current: [] });
      });
    });

    describe('when options are grouped', () => {
      it('should read flatOptions', () => {
        const params = { hasGroups: true, activeFilters: { tags: ['2'] } };

        expect(getMultipleCurrentValue({ flatOptions: tagOptions }, params).current).toEqual([tagOptions[1]]);
      });
    });
  });

  describe('createHandleSelectSingle', () => {
    const res = { options: sortOptions };

    describe('when a non-default option is selected', () => {
      it('should replace owned filters with the option filters and keep others', () => {
        const onUpdate = jest.fn();
        const { onSelect } = createHandleSelectSingle(res, { activeFilters: { sort: 'relevance', q: 'abc' }, onUpdate });

        onSelect('name');

        expect(onUpdate).toHaveBeenCalledWith({ q: 'abc', sort: 'name' });
      });
    });

    describe('when the default option is selected', () => {
      it('should clear owned filters and keep others', () => {
        const onUpdate = jest.fn();
        const { onSelect } = createHandleSelectSingle(res, { activeFilters: { sort: 'name', q: 'abc' }, onUpdate });

        onSelect('relevance');

        expect(onUpdate).toHaveBeenCalledWith({ q: 'abc' });
      });
    });

    describe('when the value is unknown', () => {
      it('should not call onUpdate', () => {
        const onUpdate = jest.fn();
        const { onSelect } = createHandleSelectSingle(res, { activeFilters: {}, onUpdate });

        onSelect('unknown');

        expect(onUpdate).not.toHaveBeenCalled();
      });
    });

    describe('when options are grouped', () => {
      it('should read flatOptions', () => {
        const onUpdate = jest.fn();
        const { onSelect } = createHandleSelectSingle({ flatOptions: sortOptions }, { hasGroups: true, activeFilters: {}, onUpdate });

        onSelect('name');

        expect(onUpdate).toHaveBeenCalledWith({ sort: 'name' });
      });
    });
  });

  describe('createHandleSelectMultiple', () => {
    describe('when values are selected', () => {
      it('should set selected values for the filter name and drop previous owned values', () => {
        const onUpdate = jest.fn();
        const options = [{ filters: { tags: 'a' } }, { filters: { tags: 'b' } }];
        const { onSelect } = createHandleSelectMultiple({ options }, {
          name: 'tags',
          activeFilters: { tags: ['a'], q: 'abc' },
          onUpdate,
        });

        onSelect([options[1]]);

        expect(onUpdate).toHaveBeenCalledWith({ q: 'abc', tags: ['b'] });
      });
    });
  });

  describe('createHandleClear', () => {
    describe('when options are not grouped', () => {
      it('should omit owned filters', () => {
        const onUpdate = jest.fn();
        const { onClear } = createHandleClear({ options: sortOptions }, { activeFilters: { sort: 'name', q: 'abc' }, onUpdate });

        onClear();

        expect(onUpdate).toHaveBeenCalledWith({ q: 'abc' });
      });
    });

    describe('when options are grouped', () => {
      it('should read flatOptions', () => {
        const onUpdate = jest.fn();
        const { onClear } = createHandleClear({ flatOptions: sortOptions }, { hasGroups: true, activeFilters: { sort: 'name' }, onUpdate });

        onClear();

        expect(onUpdate).toHaveBeenCalledWith({});
      });
    });
  });

  describe('createStaticOptions', () => {
    describe('when options are provided', () => {
      it('should format them', () => {
        expect(createStaticOptions({}, { options: [{ labelId: 'id', value: 'v' }], formatMessage }))
          .toEqual({ options: [{ label: 'id formatted', value: 'v' }] });
      });
    });
  });

  describe('createFlatOptions', () => {
    describe('when options are a mix of grouped and ungrouped', () => {
      it('should flatten groups and keep ungrouped options', () => {
        const res = { options: [{ label: 'group', options: [{ value: 1 }, { value: 2 }] }, { value: 3 }] };

        expect(createFlatOptions(res)).toEqual({ flatOptions: [{ value: 1 }, { value: 2 }, { value: 3 }] });
      });
    });
  });

  describe('createOptionsFromFacets', () => {
    const formatOptions = (facets = []) => facets.map(({ id, name, count }) => ({ value: String(id), label: name, count }));
    const facets = { tags: [{ id: 1, name: 'one', count: 5 }] };
    const params = { facets, formatOptions, name: 'tags', facetName: 'tags' };

    describe('when there is no active filter', () => {
      it('should return only facet options', () => {
        expect(createOptionsFromFacets({}, { ...params, activeFilters: {} }))
          .toEqual({ options: [{ value: '1', label: 'one', count: 5 }] });
      });
    });

    describe('when active value is present in facets', () => {
      it('should not duplicate it', () => {
        const { options } = createOptionsFromFacets({}, { ...params, activeFilters: { tags: '1' } });

        expect(options).toHaveLength(1);
      });
    });

    describe('when active value is missing from facets', () => {
      it('should append it with zero count', () => {
        const { options } = createOptionsFromFacets({}, { ...params, activeFilters: { tags: ['1', '2'] } });

        expect(options).toEqual([
          { value: '1', label: 'one', count: 5 },
          { value: '2', label: '2', count: 0 },
        ]);
      });
    });

    describe('when facets are undefined', () => {
      it('should return an empty options list', () => {
        expect(createOptionsFromFacets({}, { ...params, facets: undefined, activeFilters: {} }))
          .toEqual({ options: [] });
      });
    });

    describe('when facets do not contain the requested facet name', () => {
      it('should return an empty options list', () => {
        expect(createOptionsFromFacets({}, { ...params, facets: {}, activeFilters: {} }))
          .toEqual({ options: [] });
      });
    });
  });

  describe('createHasSelectedOptionSingle', () => {
    const options = sortOptions;

    describe('when current option is not default', () => {
      it('should return true', () => {
        expect(createHasSelectedOptionSingle({ options, current: nameOption }, { activeFilters: {} }))
          .toEqual({ hasSelectedOption: true });
      });
    });

    describe('when current option is default', () => {
      it('should return false', () => {
        expect(createHasSelectedOptionSingle({ options, current: relevanceOption }, { activeFilters: {} }))
          .toEqual({ hasSelectedOption: false });
      });
    });

    describe('when there is no current option but an owned filter is active', () => {
      it('should return true', () => {
        expect(createHasSelectedOptionSingle({ options }, { activeFilters: { sort: 'unknown' } }))
          .toEqual({ hasSelectedOption: true });
      });
    });
  });

  describe('createHasSelectedOptionMultiple', () => {
    const options = [{ filters: { tags: '1' } }];

    describe('when at least one option is selected', () => {
      it('should return true', () => {
        expect(createHasSelectedOptionMultiple({ options }, { activeFilters: { tags: ['1'] } }))
          .toEqual({ hasSelectedOption: true });
      });
    });

    describe('when no option is selected', () => {
      it('should return false', () => {
        expect(createHasSelectedOptionMultiple({ options }, { activeFilters: {} }))
          .toEqual({ hasSelectedOption: false });
      });
    });
  });

  describe('composeFilterParams', () => {
    describe('when multiple creators are provided', () => {
      it('should pass accumulated results to each creator and merge the output', () => {
        const onUpdate = jest.fn();
        const params = {
          options: [
            { labelId: 'relevance', value: 'relevance', filters: { sort: 'relevance' }, isDefault: true },
            { labelId: 'name', value: 'name', filters: { sort: 'name' } },
          ],
          formatMessage,
          activeFilters: { sort: 'name' },
          onUpdate,
        };

        const result = composeFilterParams([
          createStaticOptions,
          getSingleCurrentValue,
          createHasSelectedOptionSingle,
          createHandleClear,
        ], params);

        expect(result.current.value).toBe('name');
        expect(result.hasSelectedOption).toBe(true);

        result.onClear();

        expect(onUpdate).toHaveBeenCalledWith({});
      });
    });
  });
});
