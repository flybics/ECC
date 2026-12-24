'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..', '..');
const scriptPath = path.join(repoRoot, 'skills/ecc-router/scripts/build-index.js');
const skillPath = path.join(repoRoot, 'skills/ecc-router/SKILL.md');
const indexPath = path.join(repoRoot, 'skills/ecc-router/references/index.md');
const builder = require(scriptPath);

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  \u2713 ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`  \u2717 ${name}`);
    console.log(`    Error: ${error.message}`);
    failed += 1;
  }
}

const skills = builder.collectSkills();
const { grouped, errors } = builder.groupSkills(skills);
const indexSource = fs.readFileSync(indexPath, 'utf8');
const skillSource = fs.readFileSync(skillPath, 'utf8');

console.log('ecc-router index');

test('every skill has a frontmatter description and a category', () => {
  assert.deepStrictEqual(errors, [], `unrouted skills:\n${errors.join('\n')}`);
});

test('every skill appears in references/index.md', () => {
  const missing = skills.filter(skill => !indexSource.includes(`| \`${skill.name}\` |`));
  assert.strictEqual(missing.length, 0, `missing from index: ${missing.map(s => s.name).join(', ')}`);
});

test('every skill appears in the generated category map', () => {
  const map = skillSource.slice(
    skillSource.indexOf('<!-- BEGIN GENERATED CATEGORY MAP -->'),
    skillSource.indexOf('<!-- END GENERATED CATEGORY MAP -->')
  );
  const missing = skills.filter(skill => !map.includes(`\`${skill.name}\``));
  assert.strictEqual(missing.length, 0, `missing from category map: ${missing.map(s => s.name).join(', ')}`);
});

test('the router does not index itself', () => {
  assert.ok(!skills.some(skill => skill.name === 'ecc-router'), 'ecc-router indexed itself');
});

test('generated files are up to date with the skills on disk', () => {
  assert.strictEqual(builder.renderIndex(grouped, skills.length), indexSource,
    'references/index.md is stale - run: node skills/ecc-router/scripts/build-index.js');
  assert.strictEqual(builder.injectCategoryMap(skillSource, builder.renderCategoryMap(grouped)), skillSource,
    'the category map in SKILL.md is stale - run: node skills/ecc-router/scripts/build-index.js');
});

test('descriptions survive YAML block scalars', () => {
  const folded = builder.readDescription([
    '---',
    'name: example',
    'description: >-',
    '  First line of the description.',
    '  Second line of it.',
    'metadata:',
    '  origin: ECC',
    '---',
  ].join('\n'));
  assert.strictEqual(folded, 'First line of the description. Second line of it.');
});

test('triggers prefer the "Use when" clause and keep dotted tokens whole', () => {
  assert.strictEqual(
    builder.readTrigger('Some preamble sentence. Use when auditing a .claude/ directory and its hooks. More text.'),
    'Use when auditing a .claude/ directory and its hooks'
  );
});

test('triggers flag deprecated skills', () => {
  assert.ok(builder.readTrigger('[DEPRECATED - use v2] Legacy extractor. Use when nothing else fits.')
    .startsWith('DEPRECATED \u2014'));
});

test('every disambiguation rule names skills that exist', () => {
  const known = new Set(skills.map(skill => skill.name).concat('ecc-router'));
  const rules = skillSource.slice(skillSource.indexOf('## Disambiguation Rules'));
  const referenced = [...rules.matchAll(/`([a-z0-9][a-z0-9-]*)`/g)].map(match => match[1]);
  const unknown = [...new Set(referenced)].filter(name => !known.has(name) && !name.endsWith('-'));
  assert.strictEqual(unknown.length, 0, `disambiguation rules name unknown skills: ${unknown.join(', ')}`);
});

console.log(`\n  ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
