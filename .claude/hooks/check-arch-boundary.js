#!/usr/bin/env node
/**
 * check-arch-boundary.js
 * Hook type : PreToolUse — Write | Edit | MultiEdit
 * Purpose   : Block file writes that violate the package dependency graph
 *             defined in config.json → arch_rules.
 *
 * Inputs (via stdin JSON):
 *   { tool_name, tool_input: { file_path, content } }
 *
 * Config used:
 *   .claude/hooks/config.json → arch_rules.enabled, arch_rules.rules[]
 *     rule.package_path            — substring matched against file_path
 *     rule.forbidden_imports[]     — import path substrings that must not appear
 *     rule.forbidden_frameworks[]  — exact framework names: from 'react', etc.
 *     rule.forbidden_content_pattern — optional regex on file content
 *
 * Exit 0 = allow, Exit 2 = block (stderr shown to Claude Code)
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = resolve(SCRIPT_DIR, 'config.json');

function log(msg) {
  process.stderr.write(`[arch-boundary] ${msg}\n`);
}

// ── Load config ───────────────────────────────────────────────────────────
let config;
try {
  config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
} catch {
  log('WARN: config.json not found or invalid — skipping arch boundary check');
  process.exit(0);
}

if (!config.arch_rules?.enabled) {
  process.exit(0);
}

const rules = config.arch_rules.rules ?? [];
if (rules.length === 0) {
  process.exit(0);
}

// ── Read stdin ────────────────────────────────────────────────────────────
const chunks = [];
process.stdin.on('data', c => chunks.push(c));
process.stdin.on('end', () => {
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    process.exit(0);
  }

  const filePath = (data?.tool_input?.file_path ?? '').replace(/\\/g, '/');
  const content  = data?.tool_input?.content ?? '';

  if (!filePath) process.exit(0);

  const violations = [];

  for (const rule of rules) {
    if (!rule.package_path) continue;
    if (!filePath.includes(rule.package_path)) continue;

    // ── Forbidden import path substrings ───────────────────────────────
    for (const forbidden of rule.forbidden_imports ?? []) {
      const escaped = forbidden.replace(/[/\\]/g, '[/\\\\]');
      const pattern = new RegExp(`from ['"][^'"]*${escaped}[^'"]*['"]`);
      if (pattern.test(content)) {
        violations.push(
          `${rule.package_path}: forbidden import "${forbidden}" — violates dependency graph`
        );
      }
    }

    // ── Forbidden framework exact-match: from 'react', from "react" ────
    for (const fw of rule.forbidden_frameworks ?? []) {
      const escapedFw = fw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`from ['"]${escapedFw}['"]`).test(content)) {
        violations.push(
          `${rule.package_path}: forbidden framework import "${fw}" — this package must be framework-free`
        );
      }
    }

    // ── Forbidden content pattern (regex heuristic) ────────────────────
    if (rule.forbidden_content_pattern) {
      let pattern;
      try {
        pattern = new RegExp(rule.forbidden_content_pattern);
      } catch {
        log(`WARN: forbidden_content_pattern is not valid regex: ${rule.forbidden_content_pattern}`);
        continue;
      }
      if (pattern.test(content)) {
        violations.push(
          `${rule.package_path}: hardcoded content pattern detected — ` +
          `move content references to packages/content data files`
        );
      }
    }
  }

  if (violations.length > 0) {
    process.stderr.write('\n⛔ ARCH-BOUNDARY VIOLATION\n\n');
    violations.forEach(v => process.stderr.write(`   • ${v}\n`));
    process.stderr.write('\n   Fix before proceeding (CL4 self-monitor).\n\n');
    process.exit(2);
  }

  process.exit(0);
});
