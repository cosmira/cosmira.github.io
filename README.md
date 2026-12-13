# Soda website

Static website for Soda. The files in this directory are published from the repository root.

Open `index.html` through GitHub Pages. The rules catalog fetches rule Markdown from the Soda GitHub repository, so visitors need an internet connection.

The catalog and rule Markdown target [Soda v2.2.0](https://github.com/cosmira/soda/releases/tag/v2.2.0) at commit `2393c2624e976f82ae2c93cc6327f16ac149b78d`. The reader uses immutable GitHub URLs. Update the catalog rows, rule index, totals and `data-docs-revision` in `rules.html` together when changing the documentation version. The catalog contains 130 checks, including 110 standard and 20 opt-in checks. Two checks are marked Research; representation churn reports evidence without failing the quality gate, while cognitive complexity can report violations.

Run `python3 scripts/check-catalog.py /path/to/soda` against a clean Soda checkout at that commit with Composer dependencies installed to verify IDs, rule sets, descriptions, research labels and totals. The check uses Git and PHP.

Two rule summaries have local editorial corrections in the rule index. The reader uses those summaries in both the catalog and rule details. Run `node scripts/check-reader.cjs` to check these summaries and skip-link keyboard navigation.
