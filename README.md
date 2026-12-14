# Soda website

Static website for Soda. The files in this directory are published from the repository root.

Open `index.html` through GitHub Pages. The rule reader loads one Markdown file at a time from this site. It works even when visitors cannot reach GitHub’s raw file service.

The catalog and rule Markdown target [Soda v2.3.0](https://github.com/cosmira/soda/releases/tag/v2.3.0) at commit `98a2a8fe12100d70183ce4c3bb68846eb5e2c870`. The source links use immutable GitHub URLs. Update the catalog rows, rule index, totals and `data-docs-revision` in `rules.html` together when changing the documentation version. The catalog contains 130 checks, including 110 standard and 20 opt-in checks. Two checks are marked Research; representation churn reports evidence without failing the quality gate, while cognitive complexity can report violations.

Copy the release documentation from a clean checkout after updating the pinned revision. Keep edits in the Soda repository. Remove files for retired rules when the list changes.

```sh
soda=/path/to/soda
cp "$soda"/docs/rules/[a-z]*.md "$soda/LICENSE" assets/rules/
```

Run `python3 scripts/check-catalog.py /path/to/soda` against a clean Soda checkout at that commit with Composer dependencies installed to verify IDs, rule sets, descriptions, research labels, totals and the exact contents of every local rule file. The check uses Git and PHP.

Two rule summaries have local editorial corrections in the rule index. The reader uses those summaries in both the catalog and rule details. Run `node scripts/check-reader.cjs` to check these summaries and skip-link keyboard navigation.

The homepage picks a random example on load. **Next example** cycles through all six, starting each on **Before**. Without JavaScript, the checkout example remains visible.

To check the layout, serve the repository root with `php -S 127.0.0.1:8726` and run these commands from the same directory in another terminal. The test compares the heights of the card and its sections across all twelve states at each viewport width.

```sh
playwright-cli open http://127.0.0.1:8726/
playwright-cli run-code --filename=scripts/check-demo.js
playwright-cli close
```

Run `playwright-cli run-code --filename=scripts/check-architecture.js` from the homepage before closing the browser to check the Architecture menu link, both payment examples, the namespace tree and all four combinations of copied configuration.

## Feature guides and research

The six Features links live in the header of each published page. Research sits beside Rules. Keep the header order identical in the homepage, catalog, Architecture, Business Logic, Simplicity, Duplication, Readability, AI Agents and Research. On small screens Install moves into Features.

The comparisons show recorded examples. They do not execute visitor code. Run the following checks after changing a guide or the pinned release.

```sh
python3 scripts/check-evidence.py /path/to/soda
playwright-cli open http://127.0.0.1:8726/
playwright-cli run-code --filename=scripts/check-guides.js
playwright-cli close
```

The Python check uses the same Soda checkout as the catalog check. It replays the PHP examples and counts majority votes from the published Symfony review. The browser check visits the menu and guides at three widths, checks that examples are visible and highlighted on arrival and checks copied snippets without writing to the system clipboard.
