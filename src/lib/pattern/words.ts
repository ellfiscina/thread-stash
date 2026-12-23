// What a colour difference (CIEDE2000) means to someone holding two skeins.
export const closeness = (difference: number) => {
  if (difference < 2) return 'Very hard to tell apart';
  if (difference < 5) return 'A small difference, easy to miss';
  if (difference < 9) return 'Similar, but you can see it';
  return 'Clearly different';
};
