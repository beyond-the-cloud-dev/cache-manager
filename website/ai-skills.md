---
description: Free skills that teach AI coding agents which cache to use, how to name keys and when to clear old data with Cache Manager.
aside: false
pageClass: ai-skills-page
---

# AI Skills

Skills are short guides for AI coding agents, such as Claude Code, Cursor, Codex and GitHub Copilot. This skill tells your agent which cache to use, how to name keys and when to clear old data.

They are free and open source (MIT), like the library.

| Skill | What it helps with | Source |
| --- | --- | --- |
| `cache-manager` | Choosing a cache, keys, clearing and tests | [GitHub](https://github.com/beyond-the-cloud-dev/cache-manager/tree/main/skills/cache-manager) |

<llm-exclude>

<AiSkillExample />

</llm-exclude>

## Install

Run this in the root folder of your Salesforce project. You need Node.js.

```bash
npx skills add beyond-the-cloud-dev/cache-manager
```

The installer asks which agent you use and copies the files to the right folder.

You can also copy the folders from `skills` by hand: to `.claude/skills` for Claude Code, or to `.agents/skills` for Cursor, Codex and GitHub Copilot.

The skill does not install Cache Manager itself. For that, see [Installation](/installation).

## Try it

Ask your agent for something like this:

> Cache the business hours query in BusinessHoursService and clear the cache when they change.

The agent picks the right skill on its own. You don't need to name it.

## Update

```bash
npx skills update
```

## Something wrong or missing?

Open an [issue](https://github.com/beyond-the-cloud-dev/cache-manager/issues) or a pull request.

Need help with your project? [Talk to us](https://beyondthecloud.dev/contact?utm_source=cache-manager&utm_medium=docs&utm_campaign=ai-skills).
