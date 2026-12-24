import { iteratee } from 'lodash';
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
} from './filter-utils';

describe('filter utils', () => {
  const formatMessage = ({ id }) => `${id} formatted`;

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
});
