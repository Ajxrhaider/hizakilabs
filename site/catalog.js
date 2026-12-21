/** Sort a filtered copy without mutating the catalog or its default editorial order. */
const collator = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
export function sortProjects(items, order) {
  if (order !== 'az' && order !== 'za') return [...items];
  return [...items].sort((a, b) => (order === 'az' ? 1 : -1) * collator.compare(a.title, b.title));
}
