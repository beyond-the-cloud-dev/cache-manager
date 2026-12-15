import { createMarkdownRenderer } from 'vitepress';

// Both versions of every example were compiled and tested in a scratch org.
// Do the same when you change them.
const examples = [
    {
        library: 'Cache Manager',
        repo: 'cache-manager',
        prompt: 'Query the default business hours once and keep them for all users.',
        before: `String key = 'local.Default.hours';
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
}`,
        after: `CacheManager.Cacheable store = CacheManager.DefaultOrgCache;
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
];

export default {
    async load() {
        const md = await createMarkdownRenderer(process.cwd());
        const highlight = code => md.render('```apex:no-line-numbers\n' + code + '\n```');

        return {
            title: 'Your AI agent can use Cache Manager',
            intro: 'Add the free skill, and Claude Code, Cursor, Codex or GitHub Copilot knows the library.',
            examples: examples.map(example => ({
                ...example,
                before: highlight(example.before),
                after: highlight(example.after)
            }))
        };
    }
};
