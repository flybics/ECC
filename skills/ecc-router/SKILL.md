---
name: ecc-router
description: Pick the right ECC skill for a request when several could match, or when none obviously does. Use when a task spans more than one ECC domain, when two or more skill names look interchangeable (eval vs audit, review vs scan, research vs benchmark), when a skill was invoked and turned out to be the wrong one, or when the user asks which skill, command, or agent handles something. Also use to list what ECC covers in a domain before starting work.
metadata:
  origin: ECC
---

# ECC Router

Routing layer over the 302 skills in `skills/`. Flat frontmatter descriptions compete
with each other and cannot say "use X *instead of* Y" — this skill holds the index and
the disambiguation rules that frontmatter can't express.

## When to Use

Use this skill when:

- A request touches more than one domain and the entry point is unclear
  ("make the agent loop cheaper and prove it got faster").
- Two or more skill names look interchangeable — `agent-eval` vs `agent-self-evaluation`,
  `security-review` vs `security-scan`, `benchmark` vs `benchmark-methodology`.
- A skill was invoked, read, and turned out to be the wrong one — re-route instead of
  forcing the wrong skill to fit.
- The user asks "which skill does X", "what does ECC have for Y", or "is there a skill
  for Z".
- Nothing matched and the next step would be to work without a skill. Check here before
  concluding ECC has no coverage.

Do **not** use this skill when the request already names a skill, or when exactly one
skill's description clearly matches. Invoke that skill directly — routing through here
adds a hop for no gain.

## How It Works

1. **Classify the request** into one of the domains in the category map below. Pick the
   domain by the *work being done*, not the words used: "make the dashboard load faster"
   is Performance, not Frontend.
2. **Read `references/index.md`** — the full table of all 302 skills with their trigger
   conditions, grouped by the same domains. Scan only the sections for the domains you
   picked.
3. **Apply the disambiguation rules** below if the candidates appear in one. The rules
   override anything a skill's own description implies about its scope.
4. **Invoke the chosen skill** by name. If two skills are genuinely both needed, name the
   order and say why (usually: measure or plan first, then change).
5. **If nothing fits**, say so plainly and name the closest skill and what it does not
   cover. Do not stretch a skill past its stated scope.

For multi-step work spanning several skills, route to the `orch-*` family or
`plan-orchestrate` rather than chaining skills by hand.

## Category Map

Scan this to pick a domain, then read that domain's section in `references/index.md` for
the trigger conditions.

<!-- BEGIN GENERATED CATEGORY MAP -->

**ECC itself (install, config, audit, cost)** (18)
: `agent-sort`, `automation-audit-ops`, `config-gc`, `configure-ecc`, `context-budget`, `cost-tracking`, `docs-governance`, `ecc-guide`, `ecc-recipes`, `ecc-tools-cost-audit`, `hermes-imports`, `nanoclaw-repl`, `nasiko-control-plane`, `repo-scan`, `security-scan`, `token-budget-advisor`, `token-card`, `workspace-surface-audit`

**Skill & rule authoring** (14)
: `architecture-decision-records`, `code-tour`, `codebase-onboarding`, `continuous-learning`, `continuous-learning-v2`, `growth-log`, `hookify-rules`, `inherit-legacy-style`, `living-docs-governance`, `rules-distill`, `search-first`, `skill-comply`, `skill-scout`, `skill-stocktake`

**Orchestration & multi-agent** (29)
: `agentic-os`, `autonomous-agent-harness`, `autonomous-loops`, `blueprint`, `claude-devfleet`, `continuous-agent-loop`, `council`, `council-multi-model`, `dev-team`, `dmux-workflows`, `dynamic-workflow-mode`, `enterprise-agent-ops`, `gan-style-harness`, `iterative-retrieval`, `orch-add-feature`, `orch-build-mvp`, `orch-change-feature`, `orch-fix-defect`, `orch-pipeline`, `orch-refine-code`, `parallel-execution-optimizer`, `plan-orchestrate`, `ralphinho-rfc-pipeline`, `recursive-decision-ledger`, `santa-method`, `strategic-compact`, `team-agent-orchestration`, `team-builder`, `unified-memory`

**Agent engineering & evals** (23)
: `agent-architecture-audit`, `agent-eval`, `agent-harness-construction`, `agent-introspection-debugging`, `agent-payment-x402`, `agent-security-hardening`, `agent-self-evaluation`, `agentic-engineering`, `ai-first-engineering`, `cost-aware-llm-pipeline`, `counterparty-channel-discipline`, `eval-harness`, `llm-trading-agent-security`, `loop-design-check`, `mcp-dependency-review`, `mcp-server-patterns`, `ml-adoption-playbook`, `mle-workflow`, `operator-approval-loop`, `prompt-caching-strategy`, `prompt-optimizer`, `recsys-pipeline-architect`, `regex-vs-llm-structured-text`

**Workflow gates & safety hooks** (10)
: `browser-qa`, `canary-watch`, `click-path-audit`, `codehealth-mcp`, `delivery-gate`, `gateguard`, `plankton-code-quality`, `production-audit`, `safety-guard`, `verification-loop`

**Architecture, API & code standards** (15)
: `api-design`, `backend-patterns`, `coding-standards`, `contract-first`, `conventional-commit-review`, `cpp-coding-standards`, `error-handling`, `flutter-dart-code-review`, `hexagonal-architecture`, `intent-driven-development`, `java-coding-standards`, `product-capability`, `product-lens`, `security-bounty-hunter`, `security-review`

**TDD & testing** (18)
: `ai-regression-testing`, `cpp-testing`, `csharp-testing`, `django-tdd`, `e2e-testing`, `fsharp-testing`, `golang-testing`, `kotlin-testing`, `laravel-tdd`, `perl-testing`, `python-testing`, `quarkus-tdd`, `react-testing`, `rust-testing`, `springboot-tdd`, `swift-protocol-di-testing`, `tdd-workflow`, `windows-desktop-e2e`

**Performance & benchmarking** (6)
: `benchmark`, `benchmark-methodology`, `benchmark-optimization-loop`, `content-hash-cache-pattern`, `latency-critical-systems`, `react-performance`

**Language: Python** (8)
: `django-celery`, `django-patterns`, `django-security`, `django-verification`, `fastapi-patterns`, `generating-python-installer`, `python-patterns`, `pytorch-patterns`

**Language: JS/TS runtime & build** (6)
: `bun-runtime`, `nestjs-patterns`, `nextjs-turbopack`, `nodejs-keccak256`, `prisma-patterns`, `vite-patterns`

**Language: JVM & .NET** (14)
: `dotnet-patterns`, `jpa-patterns`, `kotlin-coroutines-flows`, `kotlin-exposed-patterns`, `kotlin-ktor-patterns`, `kotlin-patterns`, `mybatis-patterns`, `quarkus-patterns`, `quarkus-security`, `quarkus-verification`, `springboot-patterns`, `springboot-security`, `springboot-verification`, `tinystruct-patterns`

**Language: Go, Rust, C++, Perl** (4)
: `golang-patterns`, `perl-patterns`, `perl-security`, `rust-patterns`

**Language: PHP & Ruby** (5)
: `laravel-patterns`, `laravel-plugin-discovery`, `laravel-security`, `laravel-verification`, `rails-patterns`

**Frontend: React & web UI** (17)
: `accessibility`, `angular-developer`, `design-system`, `frontend-a11y`, `frontend-design-direction`, `frontend-patterns`, `frontend-slides`, `liquid-glass-design`, `make-interfaces-feel-better`, `motion-advanced`, `motion-foundations`, `motion-patterns`, `nuxt4-patterns`, `react-native-patterns`, `react-patterns`, `ui-to-vue`, `vue-patterns`

**Mobile & desktop apps** (8)
: `android-clean-architecture`, `compose-multiplatform-patterns`, `dart-flutter-patterns`, `foundation-models-on-device`, `ios-icon-gen`, `swift-actor-persistence`, `swift-concurrency-6-2`, `swiftui-patterns`

**Data & databases** (7)
: `clickhouse-io`, `data-scraper-agent`, `data-throughput-accelerator`, `database-migrations`, `mysql-patterns`, `postgres-patterns`, `redis-patterns`

**Infra, deploy & networking** (23)
: `cisco-ios-patterns`, `dashboard-builder`, `deployment-patterns`, `docker-patterns`, `flox-environments`, `git-workflow`, `github-ops`, `homelab-network-readiness`, `homelab-network-setup`, `homelab-pihole-dns`, `homelab-vlan-segmentation`, `homelab-wireguard-vpn`, `jira-integration`, `kubernetes-patterns`, `netmiko-ssh-automation`, `network-bgp-diagnostics`, `network-config-validation`, `network-interface-health`, `project-flow-ops`, `terminal-opener`, `terminal-ops`, `uncloud`, `unified-notifications-ops`

**Security & compliance** (6)
: `customs-trade-compliance`, `defi-amm-security`, `evm-token-decimals`, `hipaa-compliance`, `prediction-market-risk-review`, `quality-nonconformance`

**Healthcare** (4)
: `healthcare-cdss-patterns`, `healthcare-emr-patterns`, `healthcare-eval-harness`, `healthcare-phi-compliance`

**Web3 & markets** (5)
: `ito-baskets`, `ito-compute`, `ito-inference`, `ito-training`, `prediction-market-oracle-research`

**Research & knowledge** (20)
: `ck`, `competitive-platform-analysis`, `competitive-report-structure`, `deep-research`, `documentation-lookup`, `esign-field-placement`, `exa-search`, `i18n-sync`, `knowledge-ops`, `market-research`, `master-agreement-generator`, `nutrient-document-processing`, `osint-investigation`, `research-ops`, `scientific-db-pubmed-database`, `scientific-db-uspto-database`, `scientific-pkg-gget`, `scientific-thinking-literature-review`, `scientific-thinking-scholar-evaluation`, `visa-doc-translate`

**Content, brand & growth** (19)
: `article-writing`, `brand-discovery`, `brand-voice`, `connections-optimizer`, `content-engine`, `crosspost`, `email-ops`, `google-workspace-ops`, `investor-materials`, `investor-outreach`, `lead-intelligence`, `mailtrap-email-integration`, `marketing-campaign`, `messages-ops`, `openclaw-persona-forge`, `seo`, `social-graph-ranker`, `social-publisher`, `x-api`

**Media & video** (12)
: `blender-motion-state-inspection`, `fal-ai-media`, `manim-video`, `plan-canvas`, `remotion-video-creation`, `taste`, `taste-application`, `taste-distillation`, `tasteforge-video`, `ui-demo`, `video-editing`, `videodb`

**Business operations** (11)
: `api-connector-builder`, `bengali-nlp`, `carrier-relationship-management`, `customer-billing-ops`, `energy-procurement`, `finance-billing-ops`, `inventory-demand-planning`, `logistics-exception-management`, `opensource-pipeline`, `production-scheduling`, `returns-reverse-logistics`

<!-- END GENERATED CATEGORY MAP -->

## Disambiguation Rules

These are the clusters where description matching reliably picks wrong. Each rule names
the discriminating question first.

### Evaluation: what is being evaluated?

| Target | Skill |
|---|---|
| Competing coding agents, head to head on tasks | `agent-eval` |
| The output I just produced, self-rated | `agent-self-evaluation` |
| An agent app's architecture, 12-layer stack | `agent-architecture-audit` |
| A specific agent failure, diagnosed | `agent-introspection-debugging` |
| Evals written *before* the code, as a gate | `eval-harness` |
| Whether skills and rules are actually obeyed | `skill-comply` |

### Benchmark: performance or competitors?

- `benchmark` — measure performance baselines, Core Web Vitals, detect regressions.
- `benchmark-optimization-loop` — turn "make it faster" into a measured optimize loop.
- `benchmark-methodology` — **competitor scoring**, not performance. Name trap: this is
  market analysis. For competitor work also see `competitive-platform-analysis` (scope the
  set) → `benchmark-methodology` (score it) → `competitive-report-structure` (write it up).

### Security: what surface?

| Surface | Skill |
|---|---|
| Application code — authn, input, secrets, endpoints | `security-review` |
| Your own `.claude/` config, hooks, MCP servers | `security-scan` |
| Exploitable, bounty-worthy bugs in a repo | `security-bounty-hunter` |
| Agent frameworks handling untrusted content | `agent-security-hardening` |
| MCP config, mutable package refs, pre-approval | `mcp-dependency-review` |
| Trading agents with wallet authority | `llm-trading-agent-security` |

### Verification: how far along is the work?

Order matters; these are sequential, not alternatives.

1. `tdd-workflow` — before the code exists.
2. `<stack>-verification` (`django-`, `laravel-`, `quarkus-`, `springboot-`) — the
   stack-specific build/lint/test loop. Prefer these over the generic loop when the stack
   matches.
3. `verification-loop` — generic six-phase check when no stack skill fits.
4. `production-audit` — readiness of something already shipped.
5. `delivery-gate` / `gateguard` / `safety-guard` — hooks that *block*, not checks you run.
6. `canary-watch` / `browser-qa` — after deploy, against a live URL.

### Context and cost: which number?

| Question | Skill |
|---|---|
| What is eating my context window? | `context-budget` |
| My `~/.claude` is bloated, clean it | `config-gc` |
| What did I spend? | `cost-tracking` |
| Shareable usage card for a README | `token-card` |
| How long should *this answer* be? | `token-budget-advisor` |
| Cut LLM API cost by model routing | `cost-aware-llm-pipeline` |
| Cut LLM API cost by cache hit rate | `prompt-caching-strategy` |

### ECC itself: question or action?

- `ecc-guide` — "what does ECC include / how do I install it" (answers).
- `ecc-recipes` — "which commands run this workflow" (maps to a command group; does not
  execute).
- `configure-ecc` — actually install, update, or repair an install.
- `agent-sort` — decide what this specific repo should have installed.
- `workspace-surface-audit` — what capabilities exist in this environment at all.

### Research: how deep, and from where?

- `exa-search` / `documentation-lookup` — a lookup; one hop, library docs or web.
- `research-ops` — current-state facts with evidence, ECC-native workflow.
- `deep-research` — multi-source cited report, planned sub-questions.
- `market-research` — markets, competitors, investor due diligence.
- `scientific-thinking-literature-review` — academic and biomedical literature.
- `osint-investigation` — sparse clues, fragmented evidence.

### Skills about skills

- `skill-scout` — search before creating a new one.
- `skill-stocktake` — audit quality of existing skills and commands.
- `skill-comply` — test whether they are being followed.
- `rules-distill` — extract cross-cutting principles from skills into rules.
- `ecc-router` (this skill) — pick one for the task at hand.

### Deprecated

- `continuous-learning` is superseded by `continuous-learning-v2`, a strict superset.
  Always route to v2.

### Near-duplicate names

| Looks similar | Actually |
|---|---|
| `accessibility` vs `frontend-a11y` | `accessibility` = WCAG 2.2 AA across web, iOS, Android. `frontend-a11y` = React/Next.js specifics. |
| `motion-foundations` / `-patterns` / `-advanced` | Tokens and rules / common components / gestures, drag, SVG paths. Read foundations first. |
| `taste` / `taste-distillation` / `taste-application` | Creative direction / measure references into a style pack / generate against the pack. In that order. |
| `orch-add-feature` vs `orch-change-feature` | Capability that does not exist yet vs altering working behavior. |
| `react-patterns` vs `react-performance` | Correctness and structure vs measured optimization. |
| `homelab-network-setup` vs `-readiness` | Plan it vs check it before cutover. |

## Examples

**"Our agent loop keeps spinning and burning tokens."**
Two domains — Agent engineering and Context/cost. `loop-design-check` diagnoses the
spinning (its stated failure modes are spinning and verifier-gaming);
`cost-aware-llm-pipeline` addresses burn. Route to `loop-design-check` first: fix the loop
before optimizing the cost of a broken loop.

**"Benchmark us against the competition."**
Reads as Performance, is actually market analysis. Route
`competitive-platform-analysis` → `benchmark-methodology` → `competitive-report-structure`.
Not `benchmark`.

**"Review this before we ship."**
Ambiguous by design. Ask what "review" means here, or infer from the diff: code
correctness → `security-review` plus `coding-standards`; shipped-readiness →
`production-audit`; the config itself → `security-scan`.

**"Is there a skill for writing Terraform?"**
Scan Infra in the category map and `references/index.md`: there is none. Say that, and
name the nearest coverage — `deployment-patterns` for CI/CD and rollout patterns,
`kubernetes-patterns` for workloads — and what they do not cover.

## Maintenance

`references/index.md` and the category map above are generated from the frontmatter of
every `skills/*/SKILL.md`. Regenerate both whenever skills are added, removed, or
re-described:

```bash
node skills/ecc-router/scripts/build-index.js
```

The script fails loudly if any skill is missing a description or lands in no category, so
a new skill cannot be silently absent from the index. Disambiguation rules are hand-written
and are not touched by the generator — add a rule whenever two skills are found competing.
