# Tailkits UI for Claude Code

The Claude Code plugin for [Tailkits UI](https://tailkits.com/ui/): 400 website sections
for Tailwind CSS v4 and shadcn/ui in 36 categories, 58 of them free.

The plugin adds two things to Claude Code:

- **The Tailkits MCP server** (`https://tailkits.com/mcp/tailkits`), so Claude can list
  the categories, read each section's description and get its code.
- **The `landing-sections` skill**, which tells Claude how to build a page from the
  sections: pick them through the MCP server, install them with the `@tailkits` shadcn
  registry (or paste the HTML when the project has no shadcn), apply your DESIGN.md or
  shadcn theme, and check accessibility and motion.

## Install

In Claude Code:

```
/plugin marketplace add tailkits/claude-plugins
/plugin install tailkits@tailkits
```

## Your token

The MCP server and the paid registry items read your account token from the
`TAILKITS_TOKEN` environment variable. Copy it from
[tailkits.com/ui/mcp-setup](https://tailkits.com/ui/mcp-setup/) (it needs a Tailkits UI
plan) and set it before you start Claude Code:

```sh
export TAILKITS_TOKEN=your-token
```

Without a token the plugin's MCP server answers 401. The free sections still install from
the registry without an account (`npx shadcn@latest add https://tailkits.com/r/hero-2.json`),
and the free MCP server at `https://tailkits.com/mcp` searches every section without one.

## Names

| Set | Registry | MCP category |
|---|---|---|
| Tailkits UI v2, the current library | `@tailkits/hero-2` | `hero` |
| v1, the earlier library | `@tailkits/v1-hero-2` | `v1-hero` |
| A template's sections | `@tailkits/linden-hero-2` | `linden-hero` |

Build one page from one set: v1 and v2 read different themes.

## Links

- [Tailkits UI](https://tailkits.com/ui/)
- [MCP setup](https://tailkits.com/ui/mcp-setup/)
- [The registry's index](https://tailkits.com/r/registry.json)
- [Changelog](https://tailkits.com/ui/changelog/)
- [Privacy policy](https://tailkits.com/privacy-policy/)

## License

This repository (the plugin's manifests, the skill, its reference and the motion check) is
MIT licensed. The sections come from tailkits.com: the free ones are MIT licensed, the
others are covered by your Tailkits UI plan ([license](https://tailkits.com/ui/license/)).
