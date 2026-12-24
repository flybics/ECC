#!/usr/bin/env node
'use strict';

/**
 * Regenerates the ecc-router index from every skills/<name>/SKILL.md frontmatter.
 *
 * Writes skills/ecc-router/references/index.md and replaces the category map
 * between the markers in skills/ecc-router/SKILL.md. Exits non-zero if any skill
 * has no description or matches no category, so a new skill cannot be silently
 * missing from the index.
 */

const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..', '..', '..');
const skillsDir = path.join(repoRoot, 'skills');
const routerDir = path.join(skillsDir, 'ecc-router');
const indexPath = path.join(routerDir, 'references', 'index.md');
const skillPath = path.join(routerDir, 'SKILL.md');

const BEGIN = '<!-- BEGIN GENERATED CATEGORY MAP -->';
const END = '<!-- END GENERATED CATEGORY MAP -->';

// Ordered; first match wins. Keep in step with the headings in SKILL.md.
const CATEGORIES = [
  ['ECC itself (install, config, audit, cost)', /^(agent-sort|automation-audit-ops|config-gc|configure-ecc|context-budget|cost-tracking|docs-governance|ecc-guide|ecc-recipes|ecc-tools-cost-audit|hermes-imports|nanoclaw-repl|nasiko-control-plane|repo-scan|security-scan|token-budget-advisor|token-card|workspace-surface-audit)$/],
  ['Skill & rule authoring', /^(architecture-decision-records|code-tour|codebase-onboarding|continuous-learning|continuous-learning-v2|growth-log|hookify-rules|inherit-legacy-style|living-docs-governance|rules-distill|search-first|skill-comply|skill-scout|skill-stocktake)$/],
  ['Orchestration & multi-agent', /^(orch-|council|dev-team|team-|claude-devfleet|dmux-|ralphinho|santa-method|gan-style-harness|agentic-os|autonomous-agent-harness|autonomous-loops|continuous-agent-loop|parallel-execution-optimizer|recursive-decision-ledger|plan-orchestrate|blueprint|dynamic-workflow-mode|enterprise-agent-ops|iterative-retrieval|unified-memory|strategic-compact)/],
  ['Agent engineering & evals', /^(agent-architecture-audit|agent-eval|agent-harness-construction|agent-introspection-debugging|agent-security-hardening|agent-self-evaluation|agentic-engineering|ai-first-engineering|eval-harness|loop-design-check|cost-aware-llm-pipeline|prompt-caching-strategy|prompt-optimizer|mcp-server-patterns|mcp-dependency-review|llm-trading-agent-security|agent-payment-x402|counterparty-channel-discipline|operator-approval-loop|ml-adoption-playbook|mle-workflow|recsys-pipeline-architect|regex-vs-llm-structured-text)$/],
  ['Workflow gates & safety hooks', /^(delivery-gate|gateguard|safety-guard|plankton-code-quality|verification-loop|production-audit|click-path-audit|canary-watch|browser-qa|codehealth-mcp)$/],
  ['Architecture, API & code standards', /^(backend-patterns|coding-standards|conventional-commit-review|cpp-coding-standards|java-coding-standards|flutter-dart-code-review|security-review|security-bounty-hunter|error-handling|hexagonal-architecture|api-design|contract-first|intent-driven-development|product-capability|product-lens)$/],
  ['TDD & testing', /(^tdd-workflow$|testing$|-tdd$|^e2e-testing$|^ai-regression-testing$|^windows-desktop-e2e$)/],
  ['Performance & benchmarking', /^(benchmark|benchmark-methodology|benchmark-optimization-loop|latency-critical-systems|content-hash-cache-pattern|react-performance)$/],
  ['Language: Python', /^(python-|django-|fastapi-|pytorch-|generating-python-installer)/],
  ['Language: JS/TS runtime & build', /^(bun-runtime|vite-patterns|nextjs-turbopack|nodejs-keccak256|prisma-patterns|nestjs-patterns)$/],
  ['Language: JVM & .NET', /^(java-|jpa-|mybatis-|springboot-|quarkus-|kotlin-|tinystruct-|dotnet-|csharp-|fsharp-)/],
  ['Language: Go, Rust, C++, Perl', /^(golang-|rust-|cpp-|perl-)/],
  ['Language: PHP & Ruby', /^(laravel-|rails-)/],
  ['Frontend: React & web UI', /^(react-|frontend-|vue-patterns|ui-to-vue|nuxt4-patterns|angular-developer|motion-|make-interfaces-feel-better|design-system|accessibility|liquid-glass-design)/],
  ['Mobile & desktop apps', /^(android-|compose-multiplatform|dart-flutter|react-native|swift|ios-icon-gen|foundation-models-on-device)/],
  ['Data & databases', /^(postgres-patterns|mysql-patterns|redis-patterns|clickhouse-io|database-migrations|data-throughput-accelerator|data-scraper-agent|kotlin-exposed-patterns)$/],
  ['Infra, deploy & networking', /^(deployment-patterns|docker-patterns|kubernetes-patterns|flox-environments|uncloud|dashboard-builder|git-workflow|github-ops|jira-integration|project-flow-ops|unified-notifications-ops|terminal-ops|terminal-opener|network-|netmiko-|cisco-|homelab-)/],
  ['Security & compliance', /^(defi-amm-security|evm-token-decimals|hipaa-compliance|customs-trade-compliance|quality-nonconformance|prediction-market-risk-review)$/],
  ['Healthcare', /^healthcare-/],
  ['Web3 & markets', /^(ito-|prediction-market-oracle-research)/],
  ['Research & knowledge', /^(?:scientific-|competitive-)|^(?:deep-research|research-ops|exa-search|documentation-lookup|knowledge-ops|market-research|osint-investigation|ck|i18n-sync|visa-doc-translate|nutrient-document-processing|laravel-plugin-discovery|esign-field-placement|master-agreement-generator)$/],
  ['Content, brand & growth', /^(article-writing|brand-|content-|crosspost|connections-optimizer|social-|seo|marketing-campaign|investor-|lead-intelligence|x-api|mailtrap-email-integration|email-ops|messages-ops|google-workspace-ops|openclaw-persona-forge)/],
  ['Media & video', /^(manim-video|remotion-video-creation|taste|tasteforge-video|ui-demo|video-editing|videodb|fal-ai-media|blender-motion-state-inspection|plan-canvas)/],
  ['Business operations', /^(carrier-relationship-management|customer-billing-ops|energy-procurement|finance-billing-ops|inventory-demand-planning|logistics-exception-management|production-scheduling|returns-reverse-logistics|api-connector-builder|opensource-pipeline|bengali-nlp)$/],
];

/** Pull the description out of a SKILL.md, handling YAML block scalars. */
function readDescription(source) {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter) return '';
  const body = frontmatter[1];
  const line = body.match(/^description:[ \t]*(.*)$/m);
  if (!line) return '';

  let value = line[1].trim();
  if (/^[>|][-+]?$/.test(value)) {
    const rest = body.slice(body.indexOf(line[0]) + line[0].length).split(/\r?\n/);
    const collected = [];
    for (const row of rest) {
      if (row.trim() === '') { collected.push(''); continue; }
      if (!/^\s+/.test(row)) break;
      collected.push(row.trim());
    }
    value = collected.join(' ');
  } else {
    value = value.replace(/^["']/, '').replace(/["']$/, '');
  }
  return value.replace(/\s+/g, ' ').trim();
}

/** Condense a description to the clause that says when to use the skill. */
function readTrigger(rawDescription) {
  // A deprecation marker outranks the trigger clause, so lift it off first.
  const deprecated = /^\[DEPRECATED[^\]]*\]\s*/i.exec(rawDescription);
  const description = deprecated ? rawDescription.slice(deprecated[0].length) : rawDescription;

  // A dot glued to a word (.claude, claw.js) is not a sentence boundary.
  const clause = '(?:[^.]|\\.(?=\\S))*';
  const match =
    description.match(new RegExp(`\\b(Use (?:when|for|after|only when|this skill when|it before|before)\\b${clause})\\.`, 'i')) ||
    description.match(new RegExp(`\\b(Trigger(?:s)? (?:when|on)\\b${clause})\\.`, 'i')) ||
    description.match(new RegExp(`\\b(Activates for\\b${clause})\\.`, 'i'));

  let trigger = match ? match[1] : description.split(/(?<=[.;\u2014])\s+(?=[A-Z(])/)[0];
  trigger = trigger
    .replace(/\s*\.$/, '')
    .replace(/\|/g, '\\|')
    .trim();
  if (trigger.length > 150) {
    trigger = `${trigger.slice(0, 147).replace(/[,;\s]+\S*$/, '')}\u2026`;
  }
  return deprecated ? `DEPRECATED \u2014 ${trigger}` : trigger;
}

function categoryOf(name) {
  for (const [label, pattern] of CATEGORIES) {
    if (pattern.test(name)) return label;
  }
  return null;
}

function collectSkills() {
  return fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== 'ecc-router')
    .map(entry => entry.name)
    .filter(name => fs.existsSync(path.join(skillsDir, name, 'SKILL.md')))
    .sort()
    .map(name => {
      const description = readDescription(fs.readFileSync(path.join(skillsDir, name, 'SKILL.md'), 'utf8'));
      return { name, description, trigger: readTrigger(description), category: categoryOf(name) };
    });
}

function groupSkills(skills) {
  const errors = [];
  const grouped = new Map(CATEGORIES.map(([label]) => [label, []]));
  for (const skill of skills) {
    if (!skill.description) errors.push(`${skill.name}: no description in frontmatter`);
    if (!skill.category) { errors.push(`${skill.name}: matches no category in build-index.js`); continue; }
    grouped.get(skill.category).push(skill);
  }
  for (const [label, list] of grouped) {
    if (!list.length) errors.push(`category "${label}" is empty \u2014 remove it or fix its pattern`);
  }
  return { grouped, errors };
}

function renderIndex(grouped, total) {
  let out = `# ECC skill index\n\n`;
  out += `Full routing table for all ${total} ECC skills, grouped by domain.\n`;
  out += `Match the request to a trigger, then invoke that skill by name. Skill files live at\n`;
  out += '`skills/<name>/SKILL.md`.\n\n';
  out += `Generated by \`node skills/ecc-router/scripts/build-index.js\` \u2014 do not edit by hand.\n\n`;
  for (const [label, list] of grouped) {
    out += `## ${label}\n\n| Skill | Use when |\n|---|---|\n`;
    for (const skill of list) out += `| \`${skill.name}\` | ${skill.trigger} |\n`;
    out += '\n';
  }
  return `${out.trimEnd()}\n`;
}

function renderCategoryMap(grouped) {
  let out = '';
  for (const [label, list] of grouped) {
    out += `**${label}** (${list.length})\n`;
    out += `: ${list.map(skill => `\`${skill.name}\``).join(', ')}\n\n`;
  }
  return out.trimEnd();
}

function injectCategoryMap(source, categoryMap) {
  const start = source.indexOf(BEGIN);
  const end = source.indexOf(END);
  if (start === -1 || end === -1) {
    throw new Error(`SKILL.md is missing the ${BEGIN} / ${END} markers`);
  }
  return `${source.slice(0, start + BEGIN.length)}\n\n${categoryMap}\n\n${source.slice(end)}`;
}

function main() {
  const skills = collectSkills();
  const { grouped, errors } = groupSkills(skills);
  if (errors.length) {
    console.error('[EccRouter] index not written:');
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  fs.writeFileSync(indexPath, renderIndex(grouped, skills.length));
  fs.writeFileSync(skillPath, injectCategoryMap(fs.readFileSync(skillPath, 'utf8'), renderCategoryMap(grouped)));
  console.log(`[EccRouter] indexed ${skills.length} skills across ${grouped.size} categories`);
}

if (require.main === module) main();

module.exports = { readDescription, readTrigger, categoryOf, collectSkills, groupSkills, renderIndex, renderCategoryMap, injectCategoryMap, CATEGORIES };
