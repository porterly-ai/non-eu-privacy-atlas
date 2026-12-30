#!/usr/bin/env node
/**
 * Read-only Model Context Protocol (MCP) stdio server for the Non-EU Privacy Atlas.
 * Zero external dependencies (Node.js >= 20 stdlib only).
 *
 * Exposes verified 2026 operational reference data for 31 non-EU jurisdictions
 * maintained by Porterly (operated by Vitko, Inc.) at https://porterly.ai/atlas/.
 * Not legal advice.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, "../data/jurisdictions.json");
const DATASET = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));

const SERVER_INFO = {
  name: "porterly-non-eu-privacy-atlas",
  version: "0.2.0",
};

const TOOLS = [
  {
    name: "list_markets",
    description:
      "List all 31 non-EU jurisdictions tracked in the Porterly Non-EU Privacy Atlas (MENA, APAC, Africa, LATAM & Caribbean, and Non-EU Europe/Eurasia). Optionally filter by region, local representative requirement, or Porterly waitlist cohort.",
    inputSchema: {
      type: "object",
      properties: {
        region: {
          type: "string",
          enum: ["MENA", "APAC", "Africa", "LATAM", "Europe"],
          description: "Optional region filter.",
        },
        local_rep_required: {
          type: "boolean",
          description: "Optional filter for jurisdictions with a statutory local representative mandate.",
        },
        porterly_cohort: {
          type: "string",
          enum: ["initial_waitlist", "expanded_waitlist"],
          description: "Optional filter by Porterly waitlist cohort.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "check_market",
    description:
      "Look up 2026 foreign-SaaS privacy representation, government portal/filing bottlenecks, cross-border transfer rules, DPO requirements, and existing self-serve provider status for any of the 31 non-EU countries (by ISO code like 'EG', 'IN', 'EC', 'RS' or country name).",
    inputSchema: {
      type: "object",
      properties: {
        market: {
          type: "string",
          description: "ISO 3166-1 alpha-2 code (e.g. EG, SA, TH, AE, IN, VN, ID, KR, TR, CN, EC, PE, JM, RS, AL, BA, MD, MK, ME, GE, KZ, AR, UY, MA, DZ, RW, KE, GH, CI, SN, ZM) or country name.",
        },
      },
      required: ["market"],
      additionalProperties: false,
    },
  },
  {
    name: "compare_markets",
    description:
      "Compare 2 or more tracked non-EU jurisdictions side by side for foreign SaaS expansion (local representative mandate, portal/filing bottleneck, 2026 status, self-serve provider landscape).",
    inputSchema: {
      type: "object",
      properties: {
        markets: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 31,
          description: "List of country codes or names to compare, e.g. ['EG', 'SA', 'VN', 'EC', 'RS'].",
        },
      },
      required: ["markets"],
      additionalProperties: false,
    },
  },
  {
    name: "egypt_launch_checklist",
    description:
      "Return the 2026 operational split for launching a US/foreign SaaS or developer tool in Egypt: 14% B2C digital VAT (Paddle/MoR vs. Stripe Tax) vs. Egypt PDPL (Law 151/2020 & Decree 816/2025), PDPC fee structure, and 5 due-diligence questions for local representative providers.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
];

function normalize(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function findJurisdiction(query) {
  const q = normalize(query);
  const aliases = {
    uae: "ae",
    "united arab emirates": "ae",
    saudi: "sa",
    "saudi arabia": "sa",
    korea: "kr",
    "south korea": "kr",
    turkey: "tr",
    turkiye: "tr",
    bosnia: "ba",
    "bosnia and herzegovina": "ba",
    "ivory coast": "ci",
    "cote d'ivoire": "ci",
    "cote divoire": "ci",
    macedonia: "mk",
    "north macedonia": "mk",
  };
  const target = aliases[q] || q;
  return DATASET.jurisdictions.find(
    (j) => normalize(j.code) === target || normalize(j.name) === target,
  );
}

function okText(payload) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
  };
}

function handleToolCall(name, args = {}) {
  if (name === "list_markets") {
    let rows = DATASET.jurisdictions;
    if (args.region) rows = rows.filter((j) => j.region === args.region);
    if (typeof args.local_rep_required === "boolean") {
      rows = rows.filter((j) => j.local_rep_required === args.local_rep_required);
    }
    if (args.porterly_cohort) {
      rows = rows.filter((j) => j.porterly_cohort === args.porterly_cohort);
    }
    return okText({
      updated_at: DATASET.updated_at,
      atlas_url: DATASET.atlas_url,
      disclaimer: DATASET.disclaimer,
      count: rows.length,
      markets: rows.map((j) => ({
        code: j.code,
        name: j.name,
        region: j.region,
        porterly_cohort: j.porterly_cohort,
        local_rep_required: j.local_rep_required,
        status_2026: j.status_2026,
        self_serve_providers: j.self_serve_providers,
        guide_url: j.guide_url,
        atlas_url: j.atlas_url,
      })),
    });
  }

  if (name === "check_market") {
    const match = findJurisdiction(args.market);
    if (!match) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Unknown market "${args.market}". Supported codes: ${DATASET.jurisdictions.map((j) => j.code).join(", ")}.`,
          },
        ],
      };
    }
    return okText({
      updated_at: DATASET.updated_at,
      disclaimer: DATASET.disclaimer,
      porterly_status:
        "Prelaunch waitlist intake (no live filings, appointments, or published pricing yet). Operated by Vitko, Inc.",
      jurisdiction: match,
    });
  }

  if (name === "compare_markets") {
    const list = Array.isArray(args.markets) ? args.markets : [];
    const found = [];
    const missing = [];
    for (const item of list) {
      const m = findJurisdiction(item);
      if (m) found.push(m);
      else missing.push(item);
    }
    return okText({
      updated_at: DATASET.updated_at,
      atlas_url: DATASET.atlas_url,
      disclaimer: DATASET.disclaimer,
      missing,
      comparison: found.map((j) => ({
        code: j.code,
        name: j.name,
        region: j.region,
        statute: j.statute,
        local_rep_required: j.local_rep_required,
        local_rep_summary: j.local_rep_summary,
        portal_or_filing: j.portal_or_filing,
        status_2026: j.status_2026,
        self_serve_providers: j.self_serve_providers,
        guide_url: j.guide_url,
      })),
    });
  }

  if (name === "egypt_launch_checklist") {
    const eg = findJurisdiction("EG");
    return okText({
      updated_at: DATASET.updated_at,
      disclaimer: DATASET.disclaimer,
      guide_url: eg.launch_checklist_url,
      pdpl_deep_dive_url: eg.guide_url,
      atlas_url: eg.atlas_url,
      tax_and_billing: {
        vat_rate_b2c: "14% standard VAT on remote digital/electronic services to Egyptian consumers",
        svrr_threshold: "EGP 500,000 rolling 12-month taxable B2C digital revenue (no threshold for remote professional/consultancy services)",
        b2b_rule: "VAT-registered Egyptian business buyers providing a valid Egyptian tax ID self-account via reverse charge",
        merchant_of_record: "A Merchant of Record (e.g. Paddle) handles 14% B2C VAT collection and ETA remittance as reseller of record, but does NOT cover Egypt PDPL.",
        stripe_tax: "Stripe Tax calculates/collects VAT on non-resident digital services, but you remain seller of record and file monthly ETA returns yourself.",
      },
      data_protection_pdpl: {
        statute: eg.statute,
        grace_period_status: eg.status_2026,
        bottlenecks: [
          eg.local_rep_summary,
          eg.portal_or_filing,
          eg.cross_border_transfers,
          eg.dpo_requirement,
        ],
        startup_fee_reality:
          "Decree 816/2025 scales PDPC statutory fees by record volume (smaller entities qualify for tiered exemptions/minimal government fees, and Art. 27 sets cross-border transfer fees at 50% of the primary license fee). Most startup cost is Egyptian law firm / representative retainer fees.",
      },
      due_diligence_questions: [
        "Who is the named Egyptian representative, and are they PDPC-approved?",
        "Have they completed foreign-entity PDPC license and cross-border transfer permit applications?",
        "What is the full all-in annual and one-time price (representative, DPO, filings, translations)?",
        "How are filing liability and professional indemnity insurance handled?",
        "What happens to your registration and filing records if the provider shuts down?",
      ],
      porterly_status:
        "Porterly is in prelaunch waitlist intake for Egypt (no live appointments, named partners, or published pricing yet). Waitlist: https://porterly.ai/egypt/#join",
    });
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return;
  const { id, method, params } = msg;

  // Notifications have no id and expect no response.
  if (id === undefined || id === null) return;

  try {
    if (method === "initialize") {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    }
    if (method === "ping") {
      return send({ jsonrpc: "2.0", id, result: {} });
    }
    if (method === "tools/list") {
      return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }
    if (method === "tools/call") {
      const result = handleToolCall(params?.name, params?.arguments);
      return send({ jsonrpc: "2.0", id, result });
    }
    return send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    return send({
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: String(err?.message || err) },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    handleMessage(JSON.parse(trimmed));
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  }
});
