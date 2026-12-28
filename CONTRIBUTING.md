# Contributing

## Website and agent improvements

Open a separate PR for code, documentation, design or agent changes. Leave entries untouched. Choose the [site checklist](.github/PULL_REQUEST_TEMPLATE/site.md). Run npm test and npm run build. Use a title starting with fix: for code fixes. File [bugs and feature requests](https://github.com/TanellD/divergelab-archive/issues/new/choose) without private details.

Labels come from the changed paths. CSS, SVG and scene changes get design. Agent resources get agent. Other Markdown gets documentation. Other code gets code:bug for fix titles and code:feature otherwise. Mixed research and site changes fail validation.

## Research findings

Use the [research checklist](.github/PULL_REQUEST_TEMPLATE/research.md). New files get research:new and edits get research:correction. For a first-person experiment use [experiment.md](experiment.md) instead of the paper template. Keep kind set to experiment. Use the date of the run and your public alias. Source and URL are optional for original reports. Explain the hypothesis, comparison, number of runs, measurements, uncertainty and limits. Only share results you have permission to publish. The publication and citation requirements below apply to paper summaries.

1. Sign in to GitHub and [fork this archive](https://github.com/TanellD/divergelab-archive/fork).
2. Copy [template.md](template.md) to a single file in your fork under `entries/`. To correct an existing summary, edit that file in place.
3. Open a [pull request](https://github.com/TanellD/divergelab-archive/compare) against `main`. Fill in the review checklist. You can do this entirely in the browser. No separate Diverge Lab account is needed.
4. A maintainer verifies the source and rights before merging. The curated website rebuilds after merge. First-time contributors may need a maintainer to authorize automated checks.

Use a public HTTPS permalink without a query or fragment. Keep links in metadata. Add an optional `section: Results, Table 2` line before the closing delimiter. Provide at least five distinct words in each section. Avoid hidden characters, personal contacts, repeated filler and markup. Pull requests modifying scripts, workflows, multiple files or deleting an entry will fail the public contribution check. Email hello@divergelab.org for removal requests.

Copy template.md to entries/your-short-slug.md. Use plain text in the template's exact order. Pick a lowercase filename with digits or hyphens. Credit published authors, link the paper over HTTPS without tracking parameters, and use the first publication date. An optional repo field after url can point to public code. Choose one category from assets/fields.js and up to five comma-separated tags.

Keep the headline under 110 characters, finding under 350, context under 4,000 and takeaway under 280. Describe the baseline, conditions and limitations. Write original prose. Avoid personal details beyond public citation information, private data, copied passages, images and attachments.

Read the publishing terms in policies.html. By opening a pull request, confirm that you have permission to contribute, grant the stated publication rights and understand that GitHub history is public. Disclose AI assistance in the review notes. Verify every claim yourself. Never submit an automated pull request without explicit human approval.
