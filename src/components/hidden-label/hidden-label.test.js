import { render } from '@folio/jest-config-stripes/testing-library/react';

import {
  HiddenLabel,
  HIDDEN_LABEL_RECORD_TYPES,
} from './hidden-label';

const CATEGORIES = {
  PF: 'PF',
  FTF: 'FTF',
  MARC: 'MARC',
};

const makeCategory = (category, hidden) => {
  return {
    category,
    hidden,
    reason: '',
  };
};

const id = 'my-id';
const pfVisible = makeCategory(CATEGORIES.PF, false);
const pfHidden = makeCategory(CATEGORIES.PF, true);
const ftfVisible = makeCategory(CATEGORIES.FTF, false);
const ftfHidden = makeCategory(CATEGORIES.FTF, true);
const marcVisible = makeCategory(CATEGORIES.MARC, false);
const marcHidden = makeCategory(CATEGORIES.MARC, true);

const allVisible = [pfVisible, ftfVisible, marcVisible];
const allHidden = [pfHidden, ftfHidden, marcHidden];

const renderHiddenLabel = (props = {}) => render((
  <HiddenLabel
    id={id}
    visibility={[]}
    showLabel
    {...props}
  />
));

describe('Given HiddenLabel', () => {
  describe('basic rendering', () => {
    describe('when an empty argument is passed in', () => {
      it('does not render', () => {
        const { queryByText } = renderHiddenLabel();

        expect(queryByText('ui-eholdings.hidden')).not.toBeInTheDocument();
      });
    });

    describe('when all categories are visible', () => {
      it('does not render', () => {
        const { queryByText } = renderHiddenLabel({
          visibility: allVisible,
        });

        expect(queryByText('ui-eholdings.hidden')).not.toBeInTheDocument();
      });
    });

    describe('when at least one category is hidden', () => {
      it('does render', () => {
        const { getByText } = renderHiddenLabel({
          visibility: allHidden,
        });

        expect(getByText('ui-eholdings.hidden')).toBeInTheDocument();
      });
    });
  });

  describe('tooltip messages', () => {
    describe('when one category is hidden', () => {
      it('renders the appropriate message', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: [pfHidden, ftfVisible, marcVisible],
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.hiddenSingleCategory');
      });
    });

    describe('when two categories are hidden', () => {
      it('renders the appropriate message', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: [pfHidden, ftfHidden, marcVisible],
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.hiddenDualCategories');
      });
    });

    describe('when three categories are hidden', () => {
      it('renders the appropriate message', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: allHidden,
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.hiddenTripleCategories');
      });
    });

    describe('when recordType is title', () => {
      it('renders the title message when one category is hidden', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: [pfHidden, ftfVisible, marcVisible],
          recordType: HIDDEN_LABEL_RECORD_TYPES.TITLE,
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.title.hiddenSingleCategory');
      });

      it('renders the title message when two categories are hidden', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: [pfHidden, ftfHidden, marcVisible],
          recordType: HIDDEN_LABEL_RECORD_TYPES.TITLE,
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.title.hiddenDualCategories');
      });

      it('renders the title message when three categories are hidden', () => {
        const { getByRole } = renderHiddenLabel({
          visibility: allHidden,
          recordType: HIDDEN_LABEL_RECORD_TYPES.TITLE,
        });

        expect(getByRole('tooltip')).toHaveTextContent('ui-eholdings.title.hiddenTripleCategories');
      });
    });

    describe('when showLabel prop is false', () => {
      it('should not display the label text', () => {
        const { queryByText } = renderHiddenLabel({
          visibility: allHidden,
          showLabel: false,
        });

        expect(queryByText('ui-eholdings.hidden')).not.toBeInTheDocument();
      });
    });
  });
});
