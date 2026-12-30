/** One catalog for the portfolio and formerly separate selected-work section.
 * Domain-only entries retain their labels until their identity is confirmed. */
const slugs = ['why', 'gcc', 'ccai', 'co', 'cover', 'ec', 'reword', 'ea', 'fc', 'if', 'jb', 'logic', 'mp', 'meals', 'os', 'pastt', 'ri', 'rw', 'resumeaudit', 'rgt', 'rpt', 's17s', 'sr', 'te', 'th', 'tk', 'wt', 'xg'];
const domainProjects = slugs.map(slug => ({ slug, url: `https://${slug}.hizakilabs.com/`, title: slug.toUpperCase(), verified: false }));
Object.assign(domainProjects.find(project => project.slug === 'resumeaudit'), {
  title: 'Resume Auditor', description: 'Audits professional documents against job descriptions.'
});

export const projects = [
  { slug: 'bb', title: 'Legit BBQ presents: Brick Breaker', description: 'A fun and quirky take on the popular brick breaker game.', url: 'https://bb.hizakilabs.com/', repository: 'https://github.com/Ajxrhaider/Brick-Breaker', verified: false },
  { slug: 'svg', title: 'Skillpath Virtual Guide', description: 'An AI chatbot correspondent for Skillpath International Academy.', url: 'https://svg.hizakilabs.com/', repository: 'https://github.com/Ajxrhaider/SVG', verified: false },
  { slug: 'autotest', title: 'CBT Autotest Solution', description: 'A repository for computer-based test autotesting software.', url: 'https://github.com/Ajxrhaider/Autotest-Solutions', verified: false },
  { slug: 'trauma', title: 'Trauma Engine', description: 'A hopeful, open-source game engine.', url: 'https://github.com/Ajxrhaider/trauma-engine', verified: false },
  ...domainProjects
];

// The supplied repositories are kept distinct until domain-to-repository matches are confirmed.
export const repositoryNames = ['Brick-Breaker', 'emoji-alchemist', 'the-gatekeeper', 'replicant-interrogation', 'xeno-guesser', 'trivia-knights', 'murder-paradox', 'salem-17-survival', 'rouge-text', 'test-engine', 'edge-case', 'repo-wrap', 'counter-offer', 'stoic-reframer', 'interview-forge', 'why-tho', 'past-tense', 'rpg-tutor', 'but-why', 'logic-gate', 'email-polite-ifier', 'infinite-flashcards', 'commit-craft', 'cover-letter-ghostwriter', 'jargon-buster', 'Roast'];

/** Search and alphabetical filters group by the displayed project name. */
export function filterProjects(items, query, range) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    const initial = item.title[0].toLowerCase();
    const inRange = range === 'all' || (range === 'a-m' && initial >= 'a' && initial <= 'm') || (range === 'n-z' && initial >= 'n' && initial <= 'z');
    const haystack = `${item.title} ${item.slug} ${item.url} ${item.description || ''}`.toLowerCase();
    return inRange && terms.every(term => haystack.includes(term));
  });
}
