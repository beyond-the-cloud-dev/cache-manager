import { createMarkdownRenderer } from 'vitepress';

// Both versions of every example were compiled and tested in a scratch org.
// Do the same when you change them.
const examples = [
    {
        library: 'Cache Manager',
        repo: 'cache-manager',
        prompt: 'Query the default business hours once and keep them for all users.',
        skill: 'cache-manager',
        before: {
            thought: 'Platform Cache fails when the partition is missing. I catch the error on every read and write.',
            code: `String key = 'local.Default.hours';
BusinessHours hours;

try {
    hours = (BusinessHours) Cache.Org.get(key);
} catch (Cache.Org.OrgCacheException error) {
    // This org has no such partition
}

if (hours == null) {
    hours = [
        SELECT Id, Name
        FROM BusinessHours
        WHERE IsDefault = TRUE
    ];

    try {
        Cache.Org.put(key, hours);
    } catch (Cache.Org.OrgCacheException error) {
        // This org has no such partition
    }
}`
        },
        after: {
            thought: 'Cache Manager handles a missing partition. I read the value, and query only when it is empty.',
            code: `CacheManager.Cacheable store = CacheManager.DefaultOrgCache;
BusinessHours hours = (BusinessHours) store.get('hours');

if (hours == null) {
    hours = [
        SELECT Id, Name
        FROM BusinessHours
        WHERE IsDefault = TRUE
    ];

    store.put('hours', hours);
}`
        }
    }
];

export default {
    async load() {
        const md = await createMarkdownRenderer(process.cwd());
        const render = ({ thought, code }) => ({
            thought,
            lines: code.split('\n').length,
            html: md.render('```apex:no-line-numbers\n' + code + '\n```')
        });

        return {
            title: 'Your AI agent can use Cache Manager',
            intro: 'Add the free skill, and Claude Code, Cursor, Codex or GitHub Copilot knows the library.',
            installLink: '/ai-skills#install',
            examples: examples.map(example => ({
                ...example,
                before: render(example.before),
                after: render(example.after)
            }))
        };
    }
};
