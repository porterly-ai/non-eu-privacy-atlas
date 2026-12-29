# Porterly Non-EU Privacy Compliance Atlas (2026)

Open-source operational dataset, country briefs, and zero-dependency **Model Context Protocol (MCP)** server maintained by **[Porterly](https://porterly.ai/)** (operated by [Vitko, Inc.](https://vitko.inc)), covering non-EU jurisdictions where foreign SaaS companies and developer tools hit local privacy representative, government portal registration, DPO, or cross-border filing walls.

- **Prelaunch waitlist (31 non-EU markets):** [porterly.ai/global-representative-services/](https://porterly.ai/global-representative-services/)
- **Interactive visual map:** [porterly.ai/atlas/](https://porterly.ai/atlas/)
- **Operational guides (25 briefs):** [porterly.ai/guides/](https://porterly.ai/guides/)
- **146-jurisdiction privacy + digital tax friction benchmark:** [RegBench (`regbench.dev`)](https://regbench.dev/)

> **Not legal advice.** Every entry in this repository is an operational reference as of December 28, 2026. Verify official local statutory texts and current regulator instructions with qualified local counsel before filing. Porterly is currently in prelaunch waitlist intake across 31 non-EU markets (no live filings, statutory appointments, or published pricing yet).

## Why Porterly maintains this atlas

Most EU GDPR Article 27 representative platforms (Prighter, DataRep, EDPO) stop at Europe (plus Türkiye for Prighter). When a foreign software team tries to enable billing or onboard customers in **Egypt**, **Saudi Arabia**, **Thailand**, **Vietnam**, **Indonesia**, or other non-EU markets, they run into local government portals (such as Egypt's Digital Egypt National ID wall or Saudi MOFA verification), pre-approval licenses, 60-day dossier clocks, or unlimited-liability representative rules with no transparent self-serve path.

Porterly ([porterly.ai](https://porterly.ai/)) is building a prelaunch waitlist and vetted local-partner intake across 31 non-EU markets to coordinate local representation, registrations, and DPO support through one reusable company profile. This repository keeps the underlying operational facts in one open, auditable place so both human founders and AI coding/research agents can inspect them directly.

## 12 Tracked Non-EU Jurisdictions (2026)

| Country | Statute | Local representative | Core portal / filing bottleneck | Self-serve today | Deep guide |
| --- | --- | --- | --- | --- | --- |
| **Egypt** ([EG](markets/EG.md)) | Law 151/2020 & Exec. Regs 816/2025 | Mandatory (PDPC-approved) | Digital Egypt PDPC portal + licenses & transfer permits (grace period ended Nov 1, 2026) | None (Cairo law firms; Porterly waitlist) | [Egypt PDPL](https://porterly.ai/guides/egypt-pdpl-foreign-saas/) · [Launch checklist](https://porterly.ai/guides/launching-saas-in-egypt/) |
| **Saudi Arabia** ([SA](markets/SA.md)) | Saudi PDPL & SDAIA Rules | Authorized person for portal (draft expansion) | SDAIA external-entity portal (Oct 2026) + MOFA corporate verification | None (regional counsel) | [Saudi PDPL](https://porterly.ai/guides/saudi-pdpl-foreign-controller-registration/) |
| **Thailand** ([TH](markets/TH.md)) | PDPA B.E. 2562 §37(5) | Mandatory in writing (unless §38 exempt) | Written appointment without limitation of liability + DPO review | Kooru ($4,190/yr+); Prighter planned | [Thailand PDPA](https://porterly.ai/guides/thailand-pdpa-local-representative/) |
| **UAE** ([AE](markets/AE.md)) | Federal Decree-Law 45/2021 vs. DIFC/ADGM | No standalone federal rep mandate | Multi-regime scope review (Federal vs. DIFC vs. ADGM) + Art. 10 DPO / Art. 22-23 transfers | Advisory-only | [UAE PDPL](https://porterly.ai/guides/uae-pdpl-foreign-saas/) |
| **Vietnam** ([VN](markets/VN.md)) | Law 91/2025/QH15 & Decree 356/2025 | Qualified DPO + local liaison | 60-day A05 (MPS) DPIA & Cross-Border TIA dossiers (effective Jan 1, 2026; fines up to 5% revenue) | None (Vietnamese counsel) | [Vietnam PDPL](https://porterly.ai/guides/vietnam-pdpl-foreign-saas/) |
| **Indonesia** ([ID](markets/ID.md)) | Komdigi PSE & PDP Law 27/2022 + GR 33/2026 | Local Point of Contact (PIC) | Private-Scope PSE via OSS (blocking risk) + 72h breach & PDP rules | None (Jakarta counsel) | [Indonesia PSE & PDP](https://porterly.ai/guides/indonesia-pse-pdp-foreign-saas/) |
| **South Korea** ([KR](markets/KR.md)) | PIPA Art. 31-2 & Decree Art. 32-3 | Only >= KRW 1T global revenue or >= 1M daily Korean users | Domestic Agent designation (existing Korean affiliates >=30% equity take priority) | Prighter planned; Seoul firms | [South Korea PIPA](https://porterly.ai/guides/south-korea-pipa-domestic-agent/) |
| **Türkiye** ([TR](markets/TR.md)) | KVKK Law 6698 & Art. 9 | Mandatory (zero foreign size exemptions) | VERBİS registration + 5-business-day Standard Contract notice | Live via Prighter TR + local counsel | [Türkiye KVKK](https://porterly.ai/guides/turkey-kvkk-verbis-foreign-saas/) |
| **China** ([CN](markets/CN.md)) | PIPL Arts. 38 & 53 + CAC Rules | Mandatory (Art. 53 rep filed with authorities) | Tiered annual CAC export routes (<100k non-sensitive exempt; SCCs/certification; Security Assessment) | None (Prighter planned) | [China PIPL](https://porterly.ai/guides/china-pipl-article-53-representative/) |
| **Rwanda** ([RW](markets/RW.md)) | Law No. 058/2021 | Mandatory in writing (Art. 14) | NCSA registration (Art. 22) + Art. 50 overseas storage permit | None (Rwandan counsel) | [Africa guide](https://porterly.ai/guides/africa-privacy-registrations-rwanda-kenya-ghana/) |
| **Kenya** ([KE](markets/KE.md)) | Data Protection Act, 2019 | No blanket statutory rep mandate | ODPC registration (>= KES 5M turnover, >10 staff, or mandatory sectors) | Direct ODPC portal | [Africa guide](https://porterly.ai/guides/africa-privacy-registrations-rwanda-kenya-ghana/) |
| **Ghana** ([GH](markets/GH.md)) | Data Protection Act, 2012 (Act 843) | Local legal liaison / CDPS practice | Mandatory DPC registration (navigate external-branch rules) | None (Ghanaian counsel) | [Africa guide](https://porterly.ai/guides/africa-privacy-registrations-rwanda-kenya-ghana/) |

Looking for provider comparisons? See [Prighter and DataRep Alternatives for Non-EU Markets (2026)](https://porterly.ai/guides/prighter-alternatives-non-eu/).

## Use as a Read-Only MCP Server (Zero Dependencies)

This repository includes a pure Node.js (`>= 20`) stdio **Model Context Protocol (MCP)** server at [`mcp/server.mjs`](mcp/server.mjs) backed by [`data/jurisdictions.json`](data/jurisdictions.json). No API keys or npm dependencies required.

### Exposed tools
- `list_markets` — List all 12 jurisdictions (filterable by `region`, `local_rep_required`, or `porterly_cohort`).
- `check_market` — Inspect full 2026 requirements for any tracked market (e.g., `"EG"`, `"Vietnam"`, `"SA"`).
- `compare_markets` — Side-by-side comparison of 2+ target markets.
- `egypt_launch_checklist` — Structured split of Egypt 14% B2C digital VAT (Paddle/MoR vs. Stripe Tax) vs. Egypt PDPL + 5 due-diligence questions for local representatives.

### Local setup (Claude Code / Claude Desktop / Cursor)

```bash
git clone https://github.com/porterly-ai/non-eu-privacy-atlas.git
```

Add to your MCP client configuration:

```json
{
  "mcpServers": {
    "non-eu-privacy-atlas": {
      "command": "node",
      "args": ["/path/to/non-eu-privacy-atlas/mcp/server.mjs"]
    }
  }
}
```

## Contributing

Statutory rules, portal URLs, and fine revaluation schedules change frequently. Pull requests updating [`data/jurisdictions.json`](data/jurisdictions.json) with primary statutory or regulator citations are welcome. Run `npm run generate && npm test` before opening a PR.

## License

MIT — Copyright (c) 2026 Vitko, Inc. (Porterly).
