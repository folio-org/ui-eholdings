import {
  render,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';

import { useStripes } from '@folio/stripes/core';

import Harness from '../../../../test/jest/helpers/harness';
import { useUserUcStatus } from '../../../hooks';

import UsageConsolidationAccordion from './usage-consolidation-accordion';

jest.mock('../../../hooks', () => ({
  ...jest.requireActual('../../../hooks'),
  useUserUcStatus: jest.fn(),
}));

const mockStatus = (status = {}) => useUserUcStatus.mockReturnValue({
  data: { connected: true },
  isLoading: false,
  isError: false,
  refetch: jest.fn(),
  ...status,
});

jest.mock('../usage-consolidation-content-title', () => () => (<div>UsageConsolidationContentTitle component</div>));
jest.mock('../usage-consolidation-content-resource', () => () => (<div>UsageConsolidationContentResource component</div>));

const costPerUseData = {
  data: {
    packageCostPerUse: {
      attributes: {
        analysis: {
          cost: 10,
          costPerUse: 10,
          usage: 10,
        },
      },
    },
    platformType: 'all',
  },
  errors: [],
  isFailed: false,
  isLoaded: true,
  isLoading: false,
  isPackageTitlesFailed: false,
  isPackageTitlesLoaded: false,
  isPackageTitlesLoading: false,
};

const usageConsolidation = {
  data: {
    credentialsId: 'credentials-id',
    currency: 'currency',
    platformType: 'platform-type',
    startMonth: 'January',
  },
  errors: [],
  isFailed: false,
  isLoaded: true,
  isLoading: false,
};

const renderUsageConsolidationAccordion = (props = {}) => render(
  <Harness>
    <UsageConsolidationAccordion
      costPerUseData={costPerUseData}
      getUsageConsolidation={() => {}}
      id="test-id"
      isOpen
      onFilterSubmit={() => {}}
      onToggle={() => {}}
      onViewTitles={() => {}}
      recordName="record-name"
      recordType="package"
      usageConsolidation={usageConsolidation}
      {...props}
    />
  </Harness>
);

describe('Given UsageConsolidationAccordion', () => {
  const mockOnFilterSubmit = jest.fn();
  const mockOnToggle = jest.fn();
  const mockOnViewTitles = jest.fn();

  beforeEach(() => {
    mockStatus();
  });

  afterEach(() => {
    jest.clearAllMocks();
    useStripes().hasPerm.mockImplementation(() => true);
  });

  it('should render UsageConsolidationAccordion', () => {
    const { getByTestId } = renderUsageConsolidationAccordion();

    expect(getByTestId('usage-consolidation-accordion')).toBeDefined();
  });

  it('should display accordion headline', () => {
    const { getByText } = renderUsageConsolidationAccordion();

    expect(getByText('ui-eholdings.usageConsolidation')).toBeDefined();
  });

  describe('when click on accordion headline', () => {
    it('should handle onToggle', () => {
      const { getByText } = renderUsageConsolidationAccordion({
        onToggle: mockOnToggle,
      });

      fireEvent.click(getByText('ui-eholdings.usageConsolidation'));

      expect(mockOnToggle).toHaveBeenCalled();
    });
  });

  it('should display info popover button in the header', () => {
    const { getByTestId } = renderUsageConsolidationAccordion();

    expect(getByTestId('usage-consolidation-header-info-popover')).toBeDefined();
  });

  describe('when click on info popover button in the header', () => {
    it('should not handle onToggle', () => {
      const { getByTestId } = renderUsageConsolidationAccordion({
        onToggle: mockOnToggle,
      });

      fireEvent.click(getByTestId('usage-consolidation-header-info-popover'));

      expect(mockOnToggle).not.toHaveBeenCalled();
    });
  });

  it('should display usage condolidation filters', () => {
    const { getByText } = renderUsageConsolidationAccordion();

    expect(getByText('ui-eholdings.usageConsolidation.filters.year')).toBeDefined();
    expect(getByText('ui-eholdings.usageConsolidation.filters.platformType')).toBeDefined();
  });

  describe('when click on View button under filters', () => {
    it('should handle onFilterSubmit', () => {
      const { getByRole } = renderUsageConsolidationAccordion({
        onFilterSubmit: mockOnFilterSubmit,
      });

      fireEvent.click(getByRole('button', { name: 'ui-eholdings.usageConsolidation.filters.view' }));

      expect(mockOnFilterSubmit).toHaveBeenCalled();
    });
  });

  describe('when isOpen set to false', () => {
    it('should not display usage condolidation filters', () => {
      const { queryByText } = renderUsageConsolidationAccordion({
        isOpen: false,
      });

      expect(queryByText('ui-eholdings.usageConsolidation.filters.year')).toBeNull();
      expect(queryByText('ui-eholdings.usageConsolidation.filters.platformType')).toBeNull();
    });
  });

  describe('when record type is package', () => {
    it('should display table columns titles', () => {
      const { getByText } = renderUsageConsolidationAccordion();

      expect(getByText('ui-eholdings.usageConsolidation.summary.packageCost')).toBeDefined();
      expect(getByText('ui-eholdings.usageConsolidation.summary.totalUsage')).toBeDefined();
      expect(getByText('ui-eholdings.usageConsolidation.summary.costPerUse')).toBeDefined();
    });
  });

  describe('when record type is title', () => {
    it('should render UsageConsolidationContentTitle component', () => {
      const { getByText } = renderUsageConsolidationAccordion({
        recordType: 'title',
      });

      expect(getByText('UsageConsolidationContentTitle component')).toBeDefined();
    });
  });

  describe('when record type is resource', () => {
    it('should render UsageConsolidationContentTitle component', () => {
      const { getByText } = renderUsageConsolidationAccordion({
        recordType: 'resource',
      });

      expect(getByText('UsageConsolidationContentResource component')).toBeDefined();
    });
  });

  describe('when record type is not package/title/resource', () => {
    it('should not render content', () => {
      const { queryByText } = renderUsageConsolidationAccordion({
        recordType: 'non-existing',
      });

      expect(queryByText('ui-eholdings.usageConsolidation.summary.packageCost')).toBeNull();
      expect(queryByText('ui-eholdings.usageConsolidation.summary.totalUsage')).toBeNull();
      expect(queryByText('ui-eholdings.usageConsolidation.summary.costPerUse')).toBeNull();

      expect(queryByText('UsageConsolidationContentTitle component')).toBeNull();
      expect(queryByText('UsageConsolidationContentResource component')).toBeNull();
    });
  });

  it('should display Actions button', () => {
    const { getByRole } = renderUsageConsolidationAccordion();

    expect(getByRole('button', { name: 'ui-eholdings.usageConsolidation.summary.actions' })).toBeDefined();
  });

  describe('when click on Actions button', () => {
    it('should display View and Export options', () => {
      const { getByRole } = renderUsageConsolidationAccordion();

      fireEvent.click(getByRole('button', { name: 'ui-eholdings.usageConsolidation.summary.actions' }));

      expect(getByRole('menuitem', { name: 'ui-eholdings.usageConsolidation.summary.actions.view' })).toBeDefined();
      expect(getByRole('menuitem', { name: 'ui-eholdings.usageConsolidation.summary.actions.export' })).toBeDefined();
    });

    describe('when click on View option', () => {
      it('should handle onViewTitles', () => {
        const { getByRole } = renderUsageConsolidationAccordion({
          onViewTitles: mockOnViewTitles,
        });

        fireEvent.click(getByRole('button', { name: 'ui-eholdings.usageConsolidation.summary.actions' }));
        fireEvent.click(getByRole('menuitem', { name: 'ui-eholdings.usageConsolidation.summary.actions.view' }));

        expect(mockOnViewTitles).toHaveBeenCalled();
      });
    });
  });

  describe('when there are usageConsolidation errors', () => {
    it('should display error toast message', () => {
      const { getByText } = renderUsageConsolidationAccordion({
        usageConsolidation: {
          ...usageConsolidation,
          errors: [{ title: 'Usage consolidation error' }],
        },
      });

      expect(getByText('Usage consolidation error')).toBeDefined();
    });
  });

  describe('when costPerUseData is not loaded and is not failed', () => {
    it('should not render content', () => {
      const { queryByText } = renderUsageConsolidationAccordion({
        costPerUseData: {
          ...costPerUseData,
          isLoaded: false,
        },
      });

      expect(queryByText('ui-eholdings.usageConsolidation.summary.packageCost')).toBeNull();
      expect(queryByText('ui-eholdings.usageConsolidation.summary.totalUsage')).toBeNull();
      expect(queryByText('ui-eholdings.usageConsolidation.summary.costPerUse')).toBeNull();

      expect(queryByText('UsageConsolidationContentTitle component')).toBeNull();
      expect(queryByText('UsageConsolidationContentResource component')).toBeNull();
    });
  });

  describe('when costPerUseData is failed', () => {
    it('should display an error message', () => {
      const { getByText } = renderUsageConsolidationAccordion({
        costPerUseData: {
          ...costPerUseData,
          isFailed: true,
        },
      });

      expect(getByText('ui-eholdings.usageConsolidation.summary.error')).toBeDefined();
    });
  });

  describe('when usageConsolidation is failed', () => {
    it('should not render usage consolidation accordion', () => {
      const { queryByTestId } = renderUsageConsolidationAccordion({
        usageConsolidation: {
          ...usageConsolidation,
          isFailed: true,
        },
      });

      expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
    });
  });

  describe('when usageConsolidation data credentialsId is not provided', () => {
    it('should not render usage consolidation accordion', () => {
      const { queryByTestId } = renderUsageConsolidationAccordion({
        usageConsolidation: {
          ...usageConsolidation,
          data: {},
        },
      });

      expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
    });
  });

  describe('when costPerUseData is loading', () => {
    it('should render spinner', () => {
      const { container } = renderUsageConsolidationAccordion({
        costPerUseData: {
          ...costPerUseData,
          isLoading: true,
        },
      });

      expect(container.querySelector('.icon-spinner-ellipsis')).toBeDefined();
    });
  });

  describe('Usage Consolidation connection', () => {
    const settingsLoadFailed = {
      ...usageConsolidation,
      data: {},
      isLoaded: false,
      errors: [{ title: 'Failed to obtain Usage Consolidation token' }],
    };

    describe('when the settings fail to load while the status says connected', () => {
      it('should show the accordion with the connection message, not hide it', () => {
        const { getByTestId, queryByText } = renderUsageConsolidationAccordion({
          usageConsolidation: settingsLoadFailed,
        });

        expect(getByTestId('usage-consolidation-accordion')).toBeDefined();
        expect(getByTestId('usage-consolidation-not-connected')).toBeDefined();
        expect(queryByText('Failed to obtain Usage Consolidation token')).toBeNull();
      });
    });

    describe.each([
      'authenticationFailed',
      'verificationFailed',
    ])('when set up but not connected (%s)', reason => {
      it('should show the connection message without loading the settings or usage', () => {
        mockStatus({ data: { connected: false, reason } });
        const getUsageConsolidation = jest.fn();

        const { getByTestId, getByText, queryByText } = renderUsageConsolidationAccordion({
          getUsageConsolidation,
          usageConsolidation: { ...usageConsolidation, data: {} },
        });

        expect(getByTestId('usage-consolidation-accordion')).toBeDefined();
        expect(getByText('ui-eholdings.usageConsolidation.notConnected')).toBeDefined();
        expect(queryByText('ui-eholdings.usageConsolidation.summary.error')).toBeNull();
        expect(queryByText('ui-eholdings.usageConsolidation.filters.view')).toBeNull();
        expect(getUsageConsolidation).not.toHaveBeenCalled();
      });
    });

    describe('when connected', () => {
      it('should load the settings', () => {
        const getUsageConsolidation = jest.fn();

        renderUsageConsolidationAccordion({ getUsageConsolidation });

        expect(getUsageConsolidation).toHaveBeenCalled();
      });

      it('should keep the no-data message for a record without usage data', () => {
        const { getByText, queryByTestId } = renderUsageConsolidationAccordion({
          costPerUseData: {
            ...costPerUseData,
            data: {
              ...costPerUseData.data,
              packageCostPerUse: { attributes: { analysis: {} } },
            },
          },
        });

        expect(getByText('ui-eholdings.usageConsolidation.summary.package.noData')).toBeDefined();
        expect(queryByTestId('usage-consolidation-not-connected')).toBeNull();
      });
    });

    describe('when Usage Consolidation is not set up', () => {
      it('should hide the accordion and not load the settings', () => {
        mockStatus({ data: { connected: false, reason: 'notEnabled' } });
        const getUsageConsolidation = jest.fn();

        const { queryByTestId } = renderUsageConsolidationAccordion({ getUsageConsolidation });

        expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
        expect(getUsageConsolidation).not.toHaveBeenCalled();
      });
    });

    describe('while the status is being checked', () => {
      it('should not show the accordion yet', () => {
        mockStatus({ data: null, isLoading: true });
        const getUsageConsolidation = jest.fn();

        const { queryByTestId } = renderUsageConsolidationAccordion({ getUsageConsolidation });

        expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
        expect(getUsageConsolidation).not.toHaveBeenCalled();
      });
    });

    describe('when the status cannot be checked', () => {
      it('should fall back to loading the settings and show the accordion if they load', () => {
        mockStatus({ data: null, isError: true });
        const getUsageConsolidation = jest.fn();

        const { getByTestId } = renderUsageConsolidationAccordion({ getUsageConsolidation });

        expect(getUsageConsolidation).toHaveBeenCalled();
        expect(getByTestId('usage-consolidation-accordion')).toBeDefined();
      });

      it('should hide the accordion if the settings do not load either', () => {
        mockStatus({ data: null, isError: true });

        const { queryByTestId } = renderUsageConsolidationAccordion({ usageConsolidation: settingsLoadFailed });

        expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
      });
    });

    describe('when the user cannot view usage data', () => {
      it('should hide the accordion and not check the status', () => {
        useStripes().hasPerm.mockReturnValue(false);

        const { queryByTestId } = renderUsageConsolidationAccordion();

        expect(queryByTestId('usage-consolidation-accordion')).toBeNull();
        expect(useUserUcStatus).toHaveBeenLastCalledWith({ enabled: false });
      });
    });
  });
});
