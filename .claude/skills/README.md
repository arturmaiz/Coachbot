# Project skills

Claude Code loads any skill folder placed here, so cloud sessions can use it too.

To add a skill, copy its folder in so the layout looks like this:

```
.claude/skills/
  grill-with-docs/
    SKILL.md
  to-spec/
    SKILL.md
  ...
```

Each skill folder needs a `SKILL.md` with `name` and `description` frontmatter. Commit and push the folder, and new cloud sessions will pick it up.
