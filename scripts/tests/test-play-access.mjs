import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { playAccess, renderPlay } from "../../play-access.mjs";

const group = "https://groups.google.com/g/test";
const both = { version: 1, stable: "active", nightly: "active" };
const config = JSON.parse(readFileSync("play-status-v1.json"));
assert.equal(config.version, 1);
const fields = Object.fromEntries(["invite", "pending", "qr", "channel", "optin", "group", "store"]
  .map(k => [k, { removeAttribute(name) { delete this[name]; } }]));
const root = {
  dataset: {},
  querySelectorAll: selector => [fields[selector.slice(11, -1)]],
};
for (const channel of ["stable", "nightly"]) {
  assert.ok(["pending", "active", "off"].includes(config[channel]));
  assert.equal(!!playAccess(channel, config), config[channel] === "active");
  const id = "rocks.pkb.plektra.unsovereign" + (channel === "nightly" ? ".nightly" : "");
  root.dataset.channel = channel;
  renderPlay(root, both, group);
  assert.equal(fields.invite.hidden, false);
  assert.equal(fields.pending.hidden, true);
  assert.equal(fields.optin.href, "https://play.google.com/apps/testing/" + id);
  assert.equal(fields.store.href, "https://play.google.com/store/apps/details?id=" + id);
  assert.equal(fields.group.href, group);
  assert.equal(fields.qr.src, "/plektra/assets/play-" + channel + ".svg");
  assert.ok(readFileSync("." + fields.qr.src, "utf8").includes("<svg"));
  for (const invalid of [null, {}, { ...both, version: 2 }, { ...both, [channel]: "off" },
    { ...both, [channel]: "pending" }, { ...both, [channel]: true }]) {
    renderPlay(root, invalid, group);
    assert.equal(fields.invite.hidden, true);
    assert.equal(fields.pending.hidden, false);
    assert.equal(fields.optin.href, undefined);
    assert.equal(fields.qr.src, undefined);
  }
  assert.equal(playAccess(channel, both, null), null);
}
