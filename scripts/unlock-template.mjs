#!/usr/bin/env node
/**
 * Redeem a key from the Bobbi key pack to unlock the goodies.
 *
 * Ships with: above-average bot (always available).
 * Key pack:   .cursor/key-pack.json (made-up keys for now).
 * Key effect: unlocks goodies/ + trips the agent lock switch.
 *
 * Usage:
 *   node scripts/unlock-template.mjs --key BOBBI-GOODIE-A7K9
 *   node scripts/unlock-template.mjs --status
 *   node scripts/unlock-template.mjs --list-keys
 */

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lockPath = join(root, ".cursor", "template-lock.json");
const packPath = join(root, ".cursor", "key-pack.json");

function fingerprint(key) {
  return createHash("sha256").update(key).digest("hex").slice(0, 12);
}

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, data) {
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function readLock() {
  return readJson(lockPath, {
    enabled: true,
    tier: "bot",
    goodiesUnlocked: false,
    protected: ["goodies/"],
  });
}

function readPack() {
  return readJson(packPath, { name: "empty", keys: [] });
}

function printStatus(lock, pack) {
  const total = (pack.keys || []).length;
  const unused = (pack.keys || []).filter((k) => !k.used).length;
  console.log(`Tier:              ${lock.tier || "bot"}`);
  console.log(`Goodies unlocked:  ${Boolean(lock.goodiesUnlocked)}`);
  console.log(`Lock enabled:      ${lock.enabled}`);
  console.log(`Protected paths:   ${(lock.protected || []).join(", ") || "(none)"}`);
  console.log(`Key pack unused:   ${unused}/${total}`);
  if (lock.licenseFingerprint) {
    console.log(`Redeemed key fp:   ${lock.licenseFingerprint}`);
  }
}

function listKeys(pack) {
  console.log(`${pack.name || "Key pack"} (v${pack.version ?? "?"})`);
  for (const entry of pack.keys || []) {
    const state = entry.used ? "used" : "ready";
    console.log(`  [${state}] ${entry.code}  — ${entry.label || ""}`);
  }
}

function usage() {
  console.log(`Usage:
  node scripts/unlock-template.mjs --key YOUR_KEY
  node scripts/unlock-template.mjs --status
  node scripts/unlock-template.mjs --list-keys

Base product = above-average bot (always on).
A key from .cursor/key-pack.json unlocks the goodies.
`);
}

const args = process.argv.slice(2);
const lock = readLock();
const pack = readPack();

if (args.includes("--list-keys")) {
  listKeys(pack);
  process.exit(0);
}

if (args.includes("--status") || args.length === 0) {
  printStatus(lock, pack);
  if (!args.includes("--status")) usage();
  process.exit(0);
}

const keyIndex = args.indexOf("--key");
if (keyIndex === -1 || !args[keyIndex + 1]) {
  usage();
  process.exit(1);
}

const key = args[keyIndex + 1].trim().toUpperCase();
const entry = (pack.keys || []).find(
  (k) => String(k.code).toUpperCase() === key,
);

if (!entry) {
  console.error("Invalid key. Use --list-keys to see the starter pack.");
  process.exit(1);
}

if (entry.used && lock.goodiesUnlocked) {
  console.log("That key was already redeemed; goodies are already unlocked.");
  printStatus(lock, pack);
  process.exit(0);
}

if (entry.used && !lock.goodiesUnlocked) {
  console.error(
    "This key is marked used but goodies are still locked. Pick another unused key from --list-keys.",
  );
  process.exit(1);
}

entry.used = true;
entry.redeemedAt = new Date().toISOString();
writeJson(packPath, pack);

lock.enabled = false;
lock.tier = "goodies";
lock.goodiesUnlocked = true;
lock.protected = [];
lock.licenseFingerprint = fingerprint(key);
lock.unlockedAt = new Date().toISOString();
lock.note =
  "Goodies unlocked from key pack. Agents may edit the full project. Flip enabled: true and protected: [\"goodies/\"] to re-lock.";
writeJson(lockPath, lock);

console.log(`Key redeemed: ${entry.code} (${entry.label || "key pack"})`);
console.log("Goodies unlocked — above-average bot stays; extras are now open.");
printStatus(lock, pack);
