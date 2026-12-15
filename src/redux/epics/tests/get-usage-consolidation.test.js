import { TestScheduler } from 'rxjs/testing';

import createGetUsageConsolidationEpic from '../get-usage-consolidation';
import usageConsolidationReducer from '../../reducers/usageConsolidation';

import {
  GET_USAGE_CONSOLIDATION,
  GET_USAGE_CONSOLIDATION_FAILURE,
} from '../../actions';

describe('(epic) getUsageConsolidation', () => {
  let testScheduler;

  beforeEach(() => {
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  const state$ = {
    value: {
      okapi: {
        url: 'https://folio-snapshot',
        tenant: 'diku',
        token: 'token',
      },
    },
  };

  const notEnabledBody = {
    errors: [{ title: 'Usage Consolidation is not enabled for KB credentials with id [id]' }],
  };

  it('should pass the error response body as the failure payload', () => {
    const action$ = testScheduler.createHotObservable('-a', {
      a: { type: GET_USAGE_CONSOLIDATION, payload: 'id' },
    });

    const dependencies = {
      usageConsolidationApi: {
        getUsageConsolidation: () => testScheduler.createColdObservable('--#', null, notEnabledBody),
      },
    };

    const output$ = createGetUsageConsolidationEpic(dependencies)(action$, state$);

    testScheduler.expectObservable(output$).toBe('---a', {
      a: {
        type: GET_USAGE_CONSOLIDATION_FAILURE,
        payload: notEnabledBody,
      },
    });

    testScheduler.flush();
  });

  it('should keep the backend error title in the state', () => {
    const state = usageConsolidationReducer(undefined, {
      type: GET_USAGE_CONSOLIDATION_FAILURE,
      payload: notEnabledBody,
    });

    expect(state.errors).toEqual(notEnabledBody.errors);
  });
});
