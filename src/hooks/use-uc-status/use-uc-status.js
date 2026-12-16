import { useQuery } from 'react-query';

import {
  useNamespace,
  useOkapiKy,
} from '@folio/stripes/core';

// a record view does not need the status to the second: reuse it while moving between records,
// as the check calls EBSCO
const USER_STATUS_STALE_TIME = 30 * 1000;

/**
 * Checks whether Usage Consolidation is set up for the KB credentials the user is assigned to,
 * and can authenticate and reach EBSCO.
 * `data` is the status attributes ({ connected, reason }), where reason is notEnabled when
 * Usage Consolidation is not set up, or null before the status is known.
 */
export const useUserUcStatus = ({
  enabled = true,
} = {}) => {
  const [namespace] = useNamespace({ key: 'uc-status' });
  const ky = useOkapiKy().extend({
    headers: {
      'Accept': 'application/vnd.api+json',
    },
  });

  const {
    data,
    isFetching,
    isError,
  } = useQuery({
    queryKey: [namespace, 'user'],
    queryFn: async () => {
      const response = await ky.get('eholdings/uc/status').json();

      return response.attributes;
    },
    enabled,
    staleTime: USER_STATUS_STALE_TIME,
    // the check calls EBSCO: a failed check is a result to show, not a request to retry
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    data: data ?? null,
    isLoading: isFetching,
    isError,
  };
};
