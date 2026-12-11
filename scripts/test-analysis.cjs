/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
require("@next/env").loadEnvConfig(process.cwd());
let userId = null;
let output;
let failure;
class MockGroq {
  static RateLimitError = class extends Error {};
  chat = { completions: { create: async () => { if (failure) throw failure; return output; } } };
}
function loadTs(file) {
  const filename = path.resolve(file);
  const m = new Module(filename, module);
  m.filename = filename;
  m.paths = Module._nodeModulePaths(path.dirname(filename));
  const original = m.require.bind(m);
  m.require = (id) => {
    if (id === "@clerk/nextjs/server") return { auth: async () => ({ userId }) };
    if (id === "groq-sdk" && !process.argv.includes("--live")) return MockGroq;
    if (id.startsWith("@/")) return loadTs(`src/${id.slice(2)}.ts`);
    return original(id);
  };
  m._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, filename);
  return m.exports;
}
const { POST } = loadTs("src/app/api/analyze/route.ts");
const { isAnalysisResult } = loadTs("src/lib/analysis-storage.ts");
const valid = { roleTitle: "Frontend Developer", company: "Example", score: 75, ats: 80, keywordScore: 70, status: "good", summary: "Relevant frontend experience.", sectionScores: [{ name: "Experience", score: 75, note: "Relevant work." }], keywords: [{ kw: "React", found: true, count: 1, importance: "High" }], suggestions: [{ section: "Experience", before: "Built React interfaces.", after: "Developed interfaces using React." }], recommendation: "Clarify your project responsibilities." };
function upload(file = "synthetic.docx", job = "Frontend developer with React, TypeScript and accessible interface development experience.") {
  const form = new FormData();
  form.set("resume", new File([fs.readFileSync(`scripts/fixtures/${file}`)], file));
  form.set("jobDescription", job);
  return new Request("http://localhost/api/analyze", { method: "POST", body: form });
}
async function test(name, request, status) {
  const result = await POST(request);
  assert.equal(result.status, status, `${name}: unexpected status ${result.status}`);
  console.log(`PASS ${name} (${status})`);
  return result;
}
(async () => {
  await test("unsigned request rejected", new Request("http://localhost/api/analyze", { method: "POST" }), 401);
  if (process.argv.includes("--live")) {
    for (const file of ["synthetic.docx", "synthetic.pdf"]) {
      userId = `live-${file}`;
      const result = await test(`live AI and ${file} parsing`, upload(file), 200);
      const json = await result.json();
      assert.ok(isAnalysisResult(json));
      console.log(JSON.stringify({ valid: true, scores: [json.score, json.ats, json.keywordScore], sections: json.sectionScores.length, keywords: json.keywords.length }));
    }
    return;
  }
  process.env.GROQ_API_KEY ||= "test-only";
  userId = "bad-content";
  await test("non-multipart request", new Request("http://localhost/api/analyze", { method: "POST" }), 415);
  userId = "broken-multipart";
  await test("malformed multipart", new Request("http://localhost/api/analyze", { method: "POST", headers: { "Content-Type": "multipart/form-data" }, body: "bad" }), 400);
  userId = "long-job";
  await test("oversized job description", upload("synthetic.docx", "x".repeat(6001)), 400);
  userId = "missing-file";
  await test("missing resume", new Request("http://localhost/api/analyze", { method: "POST", body: new FormData() }), 400);
  userId = "valid";
  output = { choices: [{ finish_reason: "stop", message: { content: JSON.stringify(valid) } }] };
  for (const file of ["synthetic.docx", "synthetic.pdf"]) {
    const response = await test(`valid ${file}`, upload(file), 200);
    assert.ok(isAnalysisResult(await response.json()));
  }
  userId = "invalid-ai";
  output = { choices: [{ finish_reason: "stop", message: { content: "{}" } }] };
  await test("incomplete AI response", upload(), 502);
  output = { choices: [{ finish_reason: "length", message: { content: JSON.stringify(valid) } }] };
  await test("truncated AI response", upload(), 502);
  userId = "invalid-keyword";
  output = { choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ ...valid, keywords: [{ kw: "React", found: "false", count: 1, importance: "High" }] }) } }] };
  await test("wrong AI field types", upload(), 502);
  userId = "provider-failure";
  failure = new Error("sensitive provider internals");
  const failed = await test("safe provider failure", upload(), 502);
  assert.ok(!(await failed.text()).includes("sensitive"));
  userId = "limited";
  for (let i = 0; i < 3; i++) await test("limited attempt", new Request("http://localhost/api/analyze", { method: "POST" }), 415);
  await test("request rate limit", new Request("http://localhost/api/analyze", { method: "POST" }), 429);
  userId = "oversized-body";
  await test("body limit without Content-Length", new Request("http://localhost/api/analyze", { method: "POST", headers: { "Content-Type": "multipart/form-data; boundary=test" }, body: "x".repeat(11 * 1024 * 1024) }), 413);
  const store = loadTs("src/lib/analysis-storage.ts");
  const values = new Map();
  global.window = { localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }, dispatchEvent: () => {} };
  const report = { ...valid, id: "example", createdAt: new Date().toISOString(), fileName: "synthetic.docx" };
  store.saveAnalysis(report, "account-a");
  assert.equal(store.parseHistory(store.getStorageSnapshot("account-a")).length, 1);
  assert.equal(store.parseHistory(store.getStorageSnapshot("account-b")).length, 0);
  store.clearAnalysisStorage("account-a");
  assert.equal(store.parseHistory(store.getStorageSnapshot("account-a")).length, 0);
  values.set("shortlist_v2:account-a", "[{\"id\":\"corrupt\"}]");
  assert.equal(store.parseHistory(store.getStorageSnapshot("account-a")).length, 0);
  console.log("PASS account isolation, deletion, and corrupt history recovery");
  assert.equal(isAnalysisResult({ company: "incomplete" }), false);
  console.log("PASS corrupt stored report rejected");
})().catch(error => { console.error(error.message); process.exitCode = 1; });
