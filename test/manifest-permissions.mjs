// The store manifest must stay opt-in, at 0.3.0, with no Google Drive client.
import fs from "node:fs";

const m = JSON.parse(fs.readFileSync(new URL("../src/manifest.json", import.meta.url), "utf8"));
const problems = [];
const fail = (s) => problems.push(s);

if (m.version !== "0.3.0") fail("version is " + m.version);
if (m.content_scripts) fail("content_scripts is set");
for (const key of ["activeTab", "scripting", "contextMenus", "offscreen", "storage", "downloads"]) {
  if (!m.permissions.includes(key)) fail("missing permission " + key);
}
const allowed = new Set(["offscreen", "storage", "activeTab", "scripting", "contextMenus", "downloads"]);
for (const key of m.permissions) if (!allowed.has(key)) fail("unexpected permission " + key);
if (m.optional_permissions) fail("optional_permissions should be omitted: " + JSON.stringify(m.optional_permissions));
if (m.oauth2) fail("oauth2 block must not ship");
if (m.permissions.includes("identity")) fail("identity permission must not ship");
const hosts = JSON.stringify(m.host_permissions || []);
if (hosts.includes("<all_urls>") || hosts.includes("http://*/*") || hosts.includes("https://*/*") || hosts.includes("googleapis.com")) fail("broad or Drive host_permissions: " + hosts);
if (!m.commands?.["listen-page"]?.description) fail("missing listen-page command");
if (m.commands["listen-page"].suggested_key?.default !== "Alt+Shift+L") fail("shortcut changed");
const optional = m.optional_host_permissions || [];
if (!optional.includes("https://*/*") || !optional.includes("http://*/*")) fail("optional host permissions should stay so one site or a server can be granted later");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("manifest ok", m.version, m.permissions.join(", "));
