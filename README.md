# Skill Change Check

**Did your local notes survive an agent skill update?** Compare two copies of a skill folder and see exactly which files changed, disappeared or arrived. Runs locally with Node.js 20+ and no packages.

## Try it

Save a copy of the skill **before** updating it. Then compare the saved copy with the updated folder. You can also compare an installed skill with a proposed replacement before installing it.

```sh
git clone https://github.com/AlanJoshymj/skill-change-check.git
cd skill-change-check
node skill-check.mjs ./before ./after
```

Replace the last two paths with your folders. The order matters. Here's the output for the simulated update in our test.

```text
REMOVED "LOCAL-NOTES.md"
CHANGED "SKILL.md"
ADDED "scripts/check.js"
```

Run `node --test test.mjs` to try the fixture without touching installed skills.

## Why this exists

Users have reported [losing local edits during skill updates](https://github.com/vercel-labs/skills/issues/455) and [unexpected removal of extra files](https://github.com/cli/cli/issues/14647). This tool lets you check your own result regardless of which installer you use.

Unlike a full text diff, the report shows only relative file paths. Review filenames before sharing. For line-by-line changes, try `git diff --no-index before after`.

## Behavior

- Exit codes are 0 for identical files, 1 for differences and 2 for errors.
- Compares file bytes, including line endings. Ignores .git entries, empty directories, timestamps and permissions.
- Reads files into memory. Use small, stable folders. Links and special files cause an error.
- No network requests or writes. It cannot restore files, assess script safety or tell whether your agent loaded the skill.

## Contribute

Have an update case this misses? Open an issue with a tiny fictional folder example, your OS and the expected output. Please omit private prompts and credentials.

MIT licensed.
