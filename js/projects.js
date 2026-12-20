/** Project catalog. Names are domain labels until first-party metadata can be verified. */
/** @typedef {{slug: string, url: string, title: string, verified: boolean}} Project */
const slugs = ['why', 'gcc', 'ccai', 'co', 'cover', 'ec', 'reword', 'ea', 'fc', 'if', 'jb', 'logic', 'mp', 'meals', 'os', 'pastt', 'ri', 'rw', 'resumeaudit', 'rgt', 'rpt', 's17s', 'sr', 'te', 'th', 'tk', 'wt', 'xg'];
/** @type {Project[]} */
export const projects = slugs.map(slug => ({ slug, url: `https://${slug}.hizakilabs.com/`, title: slug.toUpperCase(), verified: false }));

/** Search and alphabetic grouping do not imply unverified project categories. */
export function filterProjects(items, query, range) {
  const term = query.trim().toLowerCase();
  return items.filter(item => {
    const initial = item.slug[0].toLowerCase();
    const inRange = range === 'all' || (range === 'a-m' && initial >= 'a' && initial <= 'm') || (range === 'n-z' && initial >= 'n' && initial <= 'z');
    return inRange && `${item.title} ${item.url}`.toLowerCase().includes(term);
  });
}
