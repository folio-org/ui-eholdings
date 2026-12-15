import { useMutation } from 'react-query';

import { useOkapiKy } from '@folio/stripes/core';

/**
 * Disables Usage Consolidation for the KB credentials: deletes their Usage Consolidation settings.
 * The API credentials are shared by all knowledge bases and are kept.
 */
export const useUcSettingsDelete = ({
  onSuccess,
  onError,
}) => {
  const ky = useOkapiKy().extend({
    headers: {
      'Accept': 'application/vnd.api+json',
    },
  });

  const {
    mutate,
    isLoading,
  } = useMutation({
    // the endpoint responds 204 with no body
    mutationFn: credentialsId => ky.delete(`eholdings/kb-credentials/${credentialsId}/uc`),
    onSuccess,
    onError,
  });

  return {
    deleteUcSettings: mutate,
    isLoading,
  };
};
