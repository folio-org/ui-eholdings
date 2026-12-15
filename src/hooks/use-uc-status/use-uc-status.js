import { useQuery } from 'react-query';

import {
  useNamespace,
  useOkapiKy,
} from '@folio/stripes/core';

/**
 * Checks whether Usage Consolidation is set up for the KB credentials and can authenticate and reach EBSCO.
 * `data` is the status attributes ({ connected, reason }), where reason is notEnabled when
 * Usage Consolidation is not set up, or null before the status is known.
 */
export const useUcStatus = ({
  credentialsId,
  enabled = true,
}) => {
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
    refetch,
  } = useQuery({
    queryKey: [namespace, credentialsId],
    queryFn: async () => {
      const response = await ky.get(`eholdings/kb-credentials/${credentialsId}/uc/status`).json();

      return response.attributes;
    },
    enabled: Boolean(credentialsId) && enabled,
    // the check calls EBSCO: a failed check is a result to show, not a request to retry
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    data: data ?? null,
    isLoading: isFetching,
    isError,
    refetch,
  };
};
