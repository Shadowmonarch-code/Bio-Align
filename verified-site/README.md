# BioAlign verified release candidate
This replacement is intentionally conservative. The old application remains in Git history and in the source tree on this branch, but the Vercel configuration publishes only the new generated static site. No earlier API code is deployed by this configuration. Do not promote the preview until the project owner reviews the changes.

## Audit findings
The previous README advertised numerous stable tools, cloud execution, collaboration and authentication without a verified end-to-end release.
* The AI data analysis component explicitly generated demonstration results.
* The file upload component simulated progress with random increments.
* The figure generator used random numbers.
These are examples confirmed by source inspection, not a claim that every old tool was simulated. Legacy scientific modules, advanced analysis engines, AI features, server-side uploads, accounts and collaboration are not validated for this release and are unavailable. Existing user data and old source are not migrated or deleted.

## What is released
* DNA composition: single plain DNA sequence or FASTA record, A/C/G/T/N counts and known-base GC percentage. Clear validation and limitations.
* CSV inspector: quoted CSV parsing, header/row validation, missing counts and summaries of finite numeric columns.
* Descriptive statistics: mean, median, min, max, sample SD. One observation yields no sample SD.
All run locally in the browser and can export actual JSON results. No simulated processing or synthetic results. Examples are explicitly labeled and must be calculated by the user.

Database links point to public external resources; they are not integrated searches. Login, registration, workspaces and unsupported legacy views explain their unavailability instead of accepting fake actions.

## Build and checks
Run from repository root:
```sh
node --test verified-site/core.test.mjs verified-site/site.test.mjs
```
Tests exercise known calculation fixtures and invalid inputs and generate the output under site-dist/. The build checks internal links in every generated page. A successful Vercel preview build and independent browser test are required before production promotion. Tests do not validate the old scientific modules.
