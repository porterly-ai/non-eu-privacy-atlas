#!/usr/bin/env node
/**
 * Generates per-country Markdown briefs in markets/*.md from data/jurisdictions.json
 * so data/jurisdictions.json stays the single source of truth.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATASET = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/jurisdictions.json"), "utf8"),
);
const MARKETS_DIR = path.join(ROOT, "markets");
fs.mkdirSync(MARKETS_DIR, { recursive: true });

for (const j of DATASET.jurisdictions) {
  const cohortLabel =
    j.porterly_cohort === "initial_waitlist"
      ? "Initial Porterly waitlist cohort"
      : "Expanded Porterly waitlist market";
  const sources = j.primary_sources.map((s) => `- ${s}`).join("\n");
  const extraLink = j.launch_checklist_url
    ? `- **SaaS launch checklist (VAT + PDPL):** ${j.launch_checklist_url}\n`
    : "";
  const rbLink = j.regbench_url
    ? `- **RegBench friction dossier:** ${j.regbench_url}\n`
    : "";

  const md = `# ${j.name} (${j.code}) — Non-EU Privacy Compliance Brief (2026)

> **Not legal advice.** Operational reference last updated ${DATASET.updated_at}. Verify official statutory texts and regulator instructions with qualified local counsel before filing.

- **Region:** ${j.region}
- **Primary statute:** ${j.statute}
- **Regulator:** [${j.regulator}](${j.regulator_url})
- **2026 status:** ${j.status_2026}
- **Porterly status:** ${cohortLabel} (prelaunch waitlist; no live filings or appointments yet)

## Key operational requirements

| Area | Operational summary |
| --- | --- |
| **Local representative** | ${j.local_rep_summary} |
| **Portal / filing** | ${j.portal_or_filing} |
| **Cross-border transfers** | ${j.cross_border_transfers} |
| **DPO requirement** | ${j.dpo_requirement} |
| **Self-serve coverage today** | ${j.self_serve_providers} |

## Primary sources to verify

${sources}

## Links

- **Full operational guide:** ${j.guide_url}
${extraLink}${rbLink}- **Interactive map view:** ${j.atlas_url}
- **Porterly waitlist:** ${j.waitlist_url}
`;

  fs.writeFileSync(path.join(MARKETS_DIR, `${j.code}.md`), md, "utf8");
}

console.log(`Generated ${DATASET.jurisdictions.length} market briefs in markets/.`);
