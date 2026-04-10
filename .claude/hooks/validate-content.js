#!/usr/bin/env node
/**
 * validate-content.js
 * Hook type : PostToolUse — Write | Edit | MultiEdit
 * Purpose   : Run a validation command after content files are written,
 *             as configured in config.json → content_watch.
 *
 * Inputs (via stdin JSON):
 *   { tool_name, tool_input: { file_path, content } }
 *
 * Config used:
 *   .claude/hooks/config.json → content_watch.enabled,
 *                               content_watch.path_pattern,
 *                               content_watch.file_extensions[],
 *                               content_watch.validate_command
 *
 * Exit 0 = pass, Exit 2 = validation failed (stderr shown to Claude Code, QS5)
 */

import { readFileSync } from 'fs';
import { execSync } from 'child_process';
import { resolve, dirname, extname } from 'path';
import { fileURLToPath } from 'url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = resolve(SCRIPT_DIR, 'config.json');

function log(msg) {
  process.stderr.write(`[validate-content] ${msg}\n`);
}

// ── Load config ───────────────────────────────────────────────────────────
let config;
try {
  config = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
} catch {
  log('WARN: config.json not found or invalid — skipping content validation');
  process.exit(0);
}

if (!config.content_watch?.enabled) {
  process.exit(0);
}

const {
  path_pattern    = '',
  file_extensions = [],
  validate_command = '',
} = config.content_watch;

if (!path_pattern || !validate_command) {
  log('WARN: content_watch.path_pattern or validate_command is empty — skipping');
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
  if (!filePath) process.exit(0);

  // ── Path pattern check ────────────────────────────────────────────────
  if (!filePath.includes(path_pattern)) process.exit(0);

  // ── Extension filter ──────────────────────────────────────────────────
  if (file_extensions.length > 0) {
    const ext = extname(filePath);
    if (!file_extensions.includes(ext)) process.exit(0);
  }

  log(`Content file written: ${filePath}`);
  log('Running schema validation...');

  try {
    const result = execSync(validate_command, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    log('✅ Content validation passed');
    if (result) process.stderr.write(result);
    process.exit(0);
  } catch (err) {
    const output = String(err.stdout ?? '') + String(err.stderr ?? '');

    // If the validate script doesn't exist yet, warn but don't block
    if (
      output.includes('Missing script') ||
      output.includes('ERR_PNPM_NO_SCRIPT') ||
      output.includes('no script')
    ) {
      log('ℹ️  Validate script not yet defined — skipping (add in Phase 3)');
      process.exit(0);
    }

    process.stderr.write('\n❌ CONTENT VALIDATION FAILED\n\n');
    process.stderr.write(output);
    process.stderr.write('\n   Fix schema errors before proceeding (QS5 — no silent failures).\n\n');
    process.exit(2);
  }
});
