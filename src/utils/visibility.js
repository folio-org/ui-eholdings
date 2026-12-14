export const VISIBILITY_CATEGORIES = ['PF', 'FTF', 'MARC'];

export const normalizeVisibility = (visibility) => VISIBILITY_CATEGORIES.map(category => {
  const visibilityOption = Array.isArray(visibility)
    ? visibility.find(option => option.category === category)
    : null;

  return visibilityOption || {
    category,
    hidden: false,
    reason: '',
  };
});

export const isHiddenByPackage = (category, packageVisibility) => (
  Array.isArray(packageVisibility)
  && packageVisibility.some(option => option.category === category && option.hidden)
);
