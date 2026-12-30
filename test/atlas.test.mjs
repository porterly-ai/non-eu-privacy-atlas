import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("data/jurisdictions.json is well-formed and matches generated markets/*.md", () => {
  const data = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data/jurisdictions.json"), "utf8"),
  );
  assert.equal(data.jurisdictions.length, 31);
  const codes = new Set();
  for (const j of data.jurisdictions) {
    assert.match(j.code, /^[A-Z]{2}$/);
    assert(!codes.has(j.code), `Duplicate code ${j.code}`);
    codes.add(j.code);
    assert(j.guide_url.startsWith("https://porterly.ai/guides/"));
    assert(j.atlas_url.startsWith("https://porterly.ai/atlas/#"));
    assert(Array.isArray(j.primary_sources) && j.primary_sources.length >= 2);
    const mdPath = path.join(ROOT, "markets", `${j.code}.md`);
    assert(fs.existsSync(mdPath), `Missing markets/${j.code}.md`);
    const md = fs.readFileSync(mdPath, "utf8");
    assert(md.includes(j.name));
    assert(md.includes("Not legal advice"));
  }
});

test("MCP stdio server responds to initialize, tools/list, and all 4 tools", async () => {
  const proc = spawn(process.execPath, [path.join(ROOT, "mcp/server.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  const responses = [];
  let buf = "";
  proc.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) responses.push(JSON.parse(line));
    }
  });

  const send = (msg) => proc.stdin.write(JSON.stringify(msg) + "\n");

  send({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1.0" } },
  });
  send({ jsonrpc: "2.0", method: "notifications/initialized" });
  send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_markets", arguments: { region: "MENA" } } });
  send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "check_market", arguments: { market: "Egypt" } } });
  send({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "compare_markets", arguments: { markets: ["EG", "VN", "KR"] } } });
  send({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "egypt_launch_checklist", arguments: {} } });
  proc.stdin.end();

  await new Promise((resolve, reject) => {
    proc.on("error", reject);
    proc.on("close", (code) => {
      assert.equal(code, 0);
      resolve();
    });
  });

  const byId = Object.fromEntries(responses.map((r) => [r.id, r]));
  assert.equal(byId[1].result.serverInfo.name, "porterly-non-eu-privacy-atlas");
  assert.equal(byId[2].result.tools.length, 4);

  const mena = JSON.parse(byId[3].result.content[0].text);
  assert.equal(mena.count, 5);

  const eg = JSON.parse(byId[4].result.content[0].text);
  assert.equal(eg.jurisdiction.code, "EG");
  assert.equal(eg.jurisdiction.local_rep_required, true);

  const cmp = JSON.parse(byId[5].result.content[0].text);
  assert.equal(cmp.comparison.length, 3);
  assert.equal(cmp.missing.length, 0);

  const chk = JSON.parse(byId[6].result.content[0].text);
  assert.match(chk.tax_and_billing.vat_rate_b2c, /14%/);
  assert.equal(chk.due_diligence_questions.length, 5);
});
