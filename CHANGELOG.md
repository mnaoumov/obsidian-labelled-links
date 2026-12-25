# CHANGELOG

## 1.5.0

This release has 2 new features, 3 fixes and 1 documentation change. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **commands:** add `Request a feature` and `Start a discussion`
- **notices:** show a notice while waiting for Obsidian indexing

### Fixed

- **settings:** never save the defaults over settings that could not be read
- **relation-index:** re-resolve links and refresh editors far less during a bulk rename
- **relation-index:** read a note again when the vault is too busy

### Documentation

- **agents:** say what the release dry run refuses

## 1.4.0

This release has 1 new feature, 1 fix and 6 documentation changes. 13 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- **settings:** link the update notice straight to the repository changelog

### Fixed

- **manifest:** give manifest.json the README's one-line description

### Documentation

- **ci:** name the desktop integration suite in the release workflow header
- say releases are cut on CI from a dispatch
- say properties instead of frontmatter in the README
- move the README to the four-audience skeleton
- record the hero film of a labelled link
- build the documentation site from the demo vault

## 1.3.0

This release has 2 new features, 1 fix and 9 documentation changes. 7 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- list a note's relations inside a note with a labelled-links code block
- suggest registry labels while typing a label

### Fixed

- load again after an update or Hot Reload instead of failing on an already published API

### Documentation

- **readme:** add the missing comma to the Debugging section
- write the remaining command names as code
- write command names as one code span
- say the Open demo vault command is desktop-only
- **readme:** refresh the See also table with three similar plugins
- **readme:** use the plugin badge line with Obsidian downloads, minimum version and CI
- **changelog:** regroup the published release notes for readers
- make issue attachments optional and strongly encouraged
- link to the Obsidian resources page

## 1.2.0

This release has 5 new features and 5 documentation changes. 9 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- add a Report a bug command
- **registry:** filter rule steps by property and exclude labels
- **registry:** label variants, rule presets and a bundled Family preset
- **registry:** declare sub-labels and query a label's wide meaning
- **registry:** derive relations from composition rules

### Documentation

- **readme:** point bug reports at the Report a bug command
- add issue-filing instructions for AI agents
- **readme:** combine related resources and plugin comparisons
- **readme:** cut the README down to a landing page
- **readme:** list similar plugins

## 1.1.0

This release has 1 new feature, 3 fixes and 1 documentation change. 1 maintenance commit (tests, build, CI, refactoring, dependencies) is not listed.

### New

- **relations:** label a link without rendering the label, as `[[B]]%%:child%%`

### Fixed

- **relations-pane:** show an incoming relation's original link as an arrow
- **relations-pane:** say which end a label describes with a sentence
- **settings:** render the registry examples as inline code

### Documentation

- **demo-vault:** explain the bracketed inline-field forms and show a label with no inverse

## 1.0.0

This release has 4 new features, 1 fix and 2 documentation changes. 4 maintenance commits (tests, build, CI, refactoring, dependencies) are not listed.

### New

- typed relations API with change events and the plugin-API contract
- link badges in Live Preview and Reading view
- relations pane listing a note's relations, links and backlinks
- relation index and inverse-label registry

### Fixed

- **demo-vault:** stop linking to the gitignored scratch note

### Documentation

- add the desktop and mobile screenshots, captured from the demo vault
- demo-vault note for plugin developers and the README skeleton
