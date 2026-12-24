import {
  render,
  cleanup,
  fireEvent,
  waitFor,
} from '@folio/jest-config-stripes/testing-library/react';

import Harness from '../../../test/jest/helpers/harness';
import { getCollection } from '../../../test/jest/helpers/getCollection';
import SearchFilters from './search-filters';
import {
  FILTER_OPTIONS_SOURCE,
  FILTER_TYPES,
  packageAccessFilterConfig,
  packageSortFilterConfig,
  publicationTypeFilterConfig,
  searchTypes,
  selectionStatusFilterConfig,
  selectionStatusVisibilityFilterConfig,
} from '../../constants';

const mockOnUpdate = jest.fn();
const mockToggleColumn = jest.fn();

const renderSearchFilters = (props = {}) => render(
  <Harness>
    <SearchFilters
      activeFilters={{
        sort: 'undefined',
      }}
      availableFilters={[
        packageSortFilterConfig,
        publicationTypeFilterConfig,
      ]}
      onUpdate={mockOnUpdate}
      searchType="titles"
      toggleColumn={mockToggleColumn}
      results={getCollection(searchTypes.TITLES, { page: 0 })}
      {...props}
    />
  </Harness>
);

describe('Given SearchFilters', () => {
  afterEach(() => {
    cleanup();
    mockOnUpdate.mockClear();
    mockToggleColumn.mockClear();
  });

  it('should render available filters', () => {
    const { getByText } = renderSearchFilters();

    expect(getByText('ui-eholdings.label.sortOptions')).toBeDefined();
    expect(getByText('ui-eholdings.label.package')).toBeDefined();
  });

  describe('when editing checkbox filter value', () => {
    it('should call onUpdate', () => {
      const { getByLabelText } = renderSearchFilters();

      fireEvent.click(getByLabelText('ui-eholdings.label.package'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ sort: 'name' });
    });
  });

  describe('when editing select filter value', () => {
    it('should call onUpdate', () => {
      const { getByRole } = renderSearchFilters();

      fireEvent.change(getByRole('combobox'), { target: { value: 'book' } });

      expect(mockOnUpdate).toHaveBeenCalledWith(expect.objectContaining({ type: 'book' }));
    });
  });

  describe('when an option sets several filters', () => {
    const availableFilters = [selectionStatusVisibilityFilterConfig];

    it('should apply all of them and keep unrelated filters', () => {
      const { getByText } = renderSearchFilters({ availableFilters, activeFilters: { q: 'abc' } });

      fireEvent.click(getByText('stripes-components.selection.controlLabel'));
      fireEvent.click(getByText('ui-eholdings.label.hiddenPF'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc', selected: 'true', visibility: 'hiddenInPF' });
    });

    it('should clear the stale filter when switching to an option with fewer filters', () => {
      const { getByText } = renderSearchFilters({
        availableFilters,
        activeFilters: { selected: 'true', visibility: 'hiddenInPF' },
      });

      fireEvent.click(getByText('stripes-components.selection.controlLabel'));
      fireEvent.click(getByText('ui-eholdings.selected'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ selected: 'true' });
    });

    it('should clear all of them when switching to the default option', () => {
      const { getByText } = renderSearchFilters({
        availableFilters,
        activeFilters: { q: 'abc', selected: 'true', visibility: 'hiddenInPF' },
      });

      fireEvent.click(getByText('stripes-components.selection.controlLabel'));
      fireEvent.click(getByText('ui-eholdings.filter.all'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc' });
    });
  });

  describe('when using the package access filter', () => {
    const availableFilters = [packageAccessFilterConfig];

    it('should set the access filter when choosing a specific option', () => {
      const { getByLabelText } = renderSearchFilters({ availableFilters, activeFilters: { q: 'abc' } });

      fireEvent.click(getByLabelText('ui-eholdings.filter.packageAccess.public'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc', access: 'public' });
    });

    it('should remove the access filter when choosing the default option', () => {
      const { getByLabelText } = renderSearchFilters({
        availableFilters,
        activeFilters: { q: 'abc', access: 'public' },
      });

      fireEvent.click(getByLabelText('ui-eholdings.filter.all'));

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc' });
    });
  });

  describe('when using the publication type filter', () => {
    const availableFilters = [publicationTypeFilterConfig];

    it('should set the type filter when choosing a specific option', () => {
      const { getByRole } = renderSearchFilters({ availableFilters, activeFilters: { q: 'abc' } });

      fireEvent.change(getByRole('combobox'), { target: { value: 'book' } });

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc', type: 'book' });
    });

    it('should remove the type filter when choosing the default option', () => {
      const { getByRole } = renderSearchFilters({
        availableFilters,
        activeFilters: { q: 'abc', type: 'book' },
      });

      fireEvent.change(getByRole('combobox'), { target: { value: 'all' } });

      expect(mockOnUpdate).toHaveBeenCalledWith({ q: 'abc' });
    });
  });

  describe('when filtering a Selection filter', () => {
    const availableFilters = [selectionStatusVisibilityFilterConfig];

    it('should match options containing the text, not only starting with it', async () => {
      const { getByRole, getByPlaceholderText, getAllByRole } = renderSearchFilters({ availableFilters });

      fireEvent.click(getByRole('button', { name: 'ui-eholdings.filter.all' }));
      fireEvent.change(getByPlaceholderText('stripes-components.selection.filterOptionsPlaceholder'), {
        target: { value: 'idden' },
      });

      await waitFor(() => {
        expect(getAllByRole('option').map(o => o.textContent)).toEqual([
          'ui-eholdings.label.hiddenSomewhere',
          'ui-eholdings.label.hiddenPF',
          'ui-eholdings.label.hiddenFTF',
          'ui-eholdings.label.hiddenMARC',
        ]);
      });
    });
  });

  describe('when passing hasColumnManager prop', () => {
    it('should render ColumnManager', () => {
      const { getByText } = renderSearchFilters({
        hasColumnManager: true,
      });

      expect(getByText('stripes-smart-components.columnManager.showColumns')).toBeInTheDocument();
    });

    describe('when clicking on a column checkbox', () => {
      it('should call toggleColumn', () => {
        const { getByRole } = renderSearchFilters({
          hasColumnManager: true,
        });

        fireEvent.click(getByRole('checkbox', { name: 'ui-eholdings.titlesList.status' }));

        expect(mockToggleColumn).toHaveBeenCalledWith('status');
      });
    });
  });
});
