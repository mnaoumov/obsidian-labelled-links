# Labelled Links

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-labelled-links)](https://github.com/mnaoumov/obsidian-labelled-links/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27labelled-links%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/labelled-links) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-labelled-links?label=Obsidian)](https://github.com/mnaoumov/obsidian-labelled-links/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-labelled-links/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-labelled-links/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-labelled-links)

Labels your links with a relation, such as `child` or `employer`, and shows its inverse from the other end, such as `parent`.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/images/films/label-a-link.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-labelled-links/HEAD/images/films/label-a-link.png"><img src="images/films/label-a-link.gif" alt="Typing chi:: in Alice's note offers the child label, the link to Erin gets a child badge and joins the relations pane, and Erin's pane lists Alice as her parent" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- Every link-valued property (a key of the YAML frontmatter at the top of the note) and inline field is a labelled relation, with no setup and no new syntax.
- Each label pair is declared once, and the inverse shows from the other end without being written into a note.
- A relations pane lists every relation of a note both ways, and a badge shows the label on the link itself.
- Other plugins and scripts query the same relations through a typed API.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/labelled-links) and enable it.
2. Write a labelled link in a note, as a property (`child: "[[Bob]]"`) or an inline field (`child:: [[Bob]]`).
3. Run the `Labelled Links: Open relations pane` command and open `Bob`: the link is listed there under its inverse label, `parent`.

The documentation is an interactive demo vault, with buttons that open the pane, show the badges, change the registry and query the API. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-labelled-links/), with nothing installed.
2. Running the `Labelled Links: Open demo vault` command, on desktop.
3. Downloading `labelled-links-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-labelled-links/releases).

## Feature tour

### Relations

A link in a property or an inline field is a relation labelled by its key, so `employer:: [[Acme]]` says how the two notes are connected. A hidden label after a body link (`[[Erin]]%%:child%%`) labels a link inside a sentence. The label suggest offers the registry's labels while you type one.

More: [Relations](https://mnaoumov.dev/obsidian-labelled-links/guides/relations/)

### The relation registry

Each label pair is declared once in the settings (`parent <-> child`), and the inverse is computed in memory, never written into a note. Composition rules derive the labels nobody should store (`aunt = parent -> sibling`), sub-labels make one label a kind of another, and label variants show `parent` as `mother` or `father`. The bundled **Family** preset turns on a whole kinship registry with one toggle.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/images/screenshots/screenshot-desktop-5.png"><img src="images/screenshots/screenshot-desktop-5.png" alt="Each label pair is declared once, in the relation registry" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Settings](https://mnaoumov.dev/obsidian-labelled-links/guides/settings/)

### Relations pane

The pane lists every relation of the active note: outgoing, incoming under the inverse label, and derived by a rule. It also lists the note's plain links and backlinks, each with a snippet.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="Alice links Bob as child, so Bob reads it as parent" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Relations pane](https://mnaoumov.dev/obsidian-labelled-links/guides/relations-pane/)

### Link badges

A badge on each labelled link shows its label in Live Preview and Reading view, with a tooltip reading the relation both ways.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/images/screenshots/screenshot-desktop-3.png"><img src="images/screenshots/screenshot-desktop-3.png" alt="The label sits on the link, and its tooltip reads both ways" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Link badges](https://mnaoumov.dev/obsidian-labelled-links/guides/link-badges/)

### Relations code block

A `labelled-links` code block lists a note's relations inside a note, for example in an infobox callout, with options to pick the note and the labels.

More: [Relations code block](https://mnaoumov.dev/obsidian-labelled-links/guides/relations-code-block/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-labelled-links/): the demo vault as a website, one guide per feature.
- [Settings](https://mnaoumov.dev/obsidian-labelled-links/guides/settings/): the registry syntax, composition rules, sub-labels, label variants and presets.
- [Relations](https://mnaoumov.dev/obsidian-labelled-links/guides/relations/), [Relations pane](https://mnaoumov.dev/obsidian-labelled-links/guides/relations-pane/), [Link badges](https://mnaoumov.dev/obsidian-labelled-links/guides/link-badges/) and [Relations code block](https://mnaoumov.dev/obsidian-labelled-links/guides/relations-code-block/): the other guides.
- [For plugin developers](https://mnaoumov.dev/obsidian-labelled-links/guides/for-plugin-developers/): how to reach the API (contract `1.2.0`, declared in [`api.d.ts`](https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/api.d.ts) with its contract in [`api-contract.ts`](https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/api-contract.ts)), every method and the `labelled-links:relations-changed` event.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `labelled-links`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-labelled-links/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-labelled-links/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-labelled-links).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Labelled Links` differs |
| --- | --- | --- |
| [`Bases Link Graph`](https://community.obsidian.md/plugins/bases-link-graph) | Graph view of a base's notes; property-link filter; relation names on hover; colors per relation | Different display: link badges and relations pane rather than a graph; inverse labels |
| [`Breadcrumbs`](https://community.obsidian.md/plugins/breadcrumbs) | Typed hierarchies from properties, tags, lists and names; implied relations; navigation and diagrams | Overlaps on typed relations; link badges and inverse-label sentences; leaves hierarchy navigation to `Breadcrumbs` |
| [`EvidenceWeave`](https://community.obsidian.md/plugins/evidence-weave) | Directional labels from relation notes on graph edges; label editing; PDF previews | Different display: labels on editor links and in the relations pane; the label lives on the link itself |
| [`Graph Edge Notes`](https://community.obsidian.md/plugins/graph-edge-notes) | Relationship labels from properties on graph edges; hover detail | Different display: editor links and relations pane rather than graph edges |
| [`Graph Link Types`](https://community.obsidian.md/plugins/graph-link-types) | Property/inline-field labels on graph edges through `Dataview` | Different display: editor links and relations pane rather than graph edges |
| [`Minder Nexus`](https://community.obsidian.md/plugins/minder-nexus) | Alias/inline-field types; badges; grouped backlinks; writes inverse properties | Same typed-link goal; inverses stay in memory; composition rules, sub-labels and query API |
| [`Nodian`](https://community.obsidian.md/plugins/nodian) | Copies backlinks into matching relation properties | Alternative inverse handling: computes in memory; no reciprocal property writes |
| [`Relate`](https://community.obsidian.md/plugins/relate) | Declared two-way property pairs; connections panel; relationship search | Overlaps on relations; in-memory inverses and link labels; no reciprocal property writes |
| [`Relation Sync`](https://community.obsidian.md/plugins/relation-sync) | Declared property pairs; previewed inverse writes | Alternative inverse handling: computes in memory; no reciprocal property writes |
| [`Relations`](https://community.obsidian.md/plugins/relations) | Relationship types in properties; relationship graph with typed line styles; family views; embeddable graph blocks | Different display: link badges and relations pane rather than a graph; inverse labels and composition rules |
| [`Relations Suite`](https://community.obsidian.md/plugins/relations-suite) | Reciprocal properties; family logic; relation/family graphs; shortest paths | Overlaps on relations; link labels and composition; no reciprocal property writes |
| [`Typed Links`](https://github.com/Querulantenkind/obsidian-typed-links-plugin) | Unlisted; typed-wikilink syntax; badges; incoming/outgoing panel; typed graph | Alternative syntax: ordinary properties and inline fields remain readable without the plugin |
| [`Wikilink Types`](https://community.obsidian.md/plugins/wikilink-types) | @type in wikilink aliases; autocomplete; copies types to properties; no inverse | Alternative storage: plain properties/inline fields; inferred inverse labels |

Last searched for similar plugins on 2026-11-22.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-labelled-links/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Labelled Links: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Labelled Links: Request a feature` opens the feature request form with the plugin version filled in, and `Labelled Links: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-labelled-links/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
