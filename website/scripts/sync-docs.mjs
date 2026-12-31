import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  convertProjectionMarkersToMdx,
  loadEvidence,
  renderWebsiteEvidenceNotice,
  synchronizeProjectionFiles,
} from './release-evidence.mjs';

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(websiteRoot, '..');
const contentRoot = join(websiteRoot, 'content', 'docs');
const manifestPath = join(websiteRoot, 'content', '.generated-docs.json');

const documents = [
  ['CONTRIBUTING.md', 'contributing/project-guide.mdx'],
  ['SECURITY.md', 'project/security.mdx'],
  ['CHANGELOG.md', 'project/changelog.mdx'],
  ['AGENTS.md', 'contributing/engineering-contract.mdx'],
  ['crates/quirl-contract/README.md', 'architecture/crates/contract.mdx'],
  ['crates/quirl-process/MANUAL_JOB_CONTROL.md', 'contributing/manual-job-control.mdx'],
  ['docs/data-runtime.md', 'guides/typed-data-runtime.mdx'],
  ['docs/completion.md', 'guides/completion.mdx'],
  ['docs/language-service.md', 'tooling/language-service.mdx'],
  ['docs/mcp.md', 'tooling/mcp.mdx'],
  ['docs/plugin-platform.md', 'extensions/plugin-platform.mdx'],
  ['docs/extension-events-and-live-views.md', 'extensions/events-and-live-views.mdx'],
  ['docs/agent-and-package-contracts.md', 'extensions/agent-and-package-contracts.mdx'],
  ['docs/catalog-schema.md', 'reference/catalog-schema.mdx'],
  ['docs/async-interaction-protocol.md', 'reference/async-interaction-protocol.mdx'],
  ['docs/protocol-compatibility.md', 'reference/protocol-compatibility.mdx'],
  ['docs/language-design.md', 'architecture/product-and-language-design.mdx'],
  ['docs/tui-design.md', 'architecture/interactive-surface.mdx'],
  ['docs/embedded-language-decision.md', 'architecture/why-lua.mdx'],
  ['docs/documentation-system.md', 'contributing/documentation-system.mdx'],
  ['docs/testing-strategy.md', 'contributing/testing-strategy.mdx'],
  ['docs/releasing.md', 'project/release-0.1/operations.mdx'],
  ['docs/release-checklist.md', 'project/release-0.1/release-checklist.mdx'],
  ['docs/security-accessibility-audit-v0.1.md', 'project/release-0.1/security-accessibility-audit.mdx'],
  ['docs/adoption-plan.md', 'project/adoption-plan.mdx'],
  ['docs/bash-zsh-source-study.md', 'research/bash-zsh-source-study.mdx'],
  ['docs/benchmarks/release-v1.0.md', 'project/release-0.1/performance-record.mdx'],
  ['docs/benchmarks/README.md', 'research/benchmarks/index.mdx'],
  ['docs/benchmarks/release-v0.7.0.md', 'research/benchmarks/release-v0.7.0.mdx'],
  ['docs/benchmarks/release-v0.6.1.md', 'research/benchmarks/release-v0.6.1.mdx'],
  ['docs/benchmarks/release-v0.6.0.md', 'research/benchmarks/release-v0.6.0.mdx'],
  ['docs/benchmarks/release-v0.5.1.md', 'research/benchmarks/release-v0.5.1.mdx'],
  ['docs/benchmarks/shell-workloads.md', 'research/benchmarks/shell-workloads.mdx'],
  ['docs/benchmarks/release-v0.5.0.md', 'research/benchmarks/release-v0.5.0.mdx'],
  ['docs/benchmarks/release-v0.4.0.md', 'research/benchmarks/release-v0.4.0.mdx'],
  ['docs/benchmarks/release-v0.3.0.md', 'research/benchmarks/release-v0.3.0.mdx'],
  ['docs/benchmarks/release-v0.2.0.md', 'research/benchmarks/release-v0.2.0.mdx'],
  ['docs/benchmarks/preview-v0.1.md', 'research/benchmarks/preview-v0.1.mdx'],
  ['docs/benchmarks/project-discovery.md', 'research/benchmarks/project-discovery.mdx'],
  ['docs/benchmarks/embedded-language-selection.md', 'research/benchmarks/embedded-language-selection.mdx'],
  ['docs/benchmarks/steel-lua-fennel.md', 'research/benchmarks/steel-lua-fennel.mdx'],
  ['docs/decisions/2026-08-15_192325970_lua-is-quirl-s-extension-language.md', 'architecture/decisions/0001-lua-extension-language.mdx'],
  ['docs/decisions/2026-08-15_192325976_enforce-one-way-crate-layering.md', 'architecture/decisions/0002-crate-layering.mdx'],
  ['docs/decisions/2026-08-15_192325982_preview-runtime-layers.md', 'architecture/decisions/0003-preview-runtime-layers.mdx'],
  ['docs/decisions/2026-08-15_192325988_phase-2-contract-and-language-service-layers.md', 'architecture/decisions/0004-phase-2-contract-and-language-service-layers.mdx'],
  ['docs/decisions/2026-08-15_192325993_plugin-platform-state-and-isolation-boundary.md', 'architecture/decisions/0005-plugin-platform-layer.mdx'],
  ['docs/decisions/2026-08-15_192325999_platform-process-and-recovery-boundaries.md', 'architecture/decisions/0006-platform-process-and-recovery-boundaries.mdx'],
  ['docs/decisions/2026-08-15_192326005_make-the-semantic-catalog-the-authoritative-command-contract.md', 'architecture/decisions/0007-semantic-catalog-v4.mdx'],
  ['docs/decisions/2026-08-15_192326011_freeze-public-protocols-with-owner-defined-descriptors.md', 'architecture/decisions/0008-protocol-freeze-and-migrations.mdx'],
  ['docs/decisions/2026-08-16_192326016_execute-the-narrow-isolated-process-adapter-v1-handshake.md', 'architecture/decisions/0009-isolated-process-adapter-v1.mdx'],
  ['docs/decisions/2026-08-16_192326022_freeze-the-1-0-release-scope-around-unix-and-explicit-dialec.md', 'architecture/decisions/0010-unix-first-release-scope.mdx'],
  ['docs/decisions/2026-08-16_192326028_deterministic-testing-and-bounded-engineering.md', 'architecture/decisions/0011-deterministic-testing-and-bounded-engineering.mdx'],
  ['docs/decisions/2026-08-16_192326034_ratatui-is-the-default-capable-terminal-surface.md', 'architecture/decisions/0012-ratatui-interactive-surface.mdx'],
  ['docs/decisions/2026-08-16_192326040_themes-are-bounded-semantic-palettes-in-lua-configuration.md', 'architecture/decisions/0013-lua-config-themes.mdx'],
  ['docs/decisions/2026-08-16_192326046_external-history-tools-integrate-through-a-bounded-provider.md', 'architecture/decisions/0014-external-history-provider-boundary.mdx'],
  ['docs/decisions/2026-08-16_192326051_the-local-configuration-form-previews-validated-theme-data.md', 'architecture/decisions/0015-bounded-theme-preview-gallery.mdx'],
  ['docs/decisions/2026-08-16_192326057_reconcile-runtime-layering-and-ownership-contracts.md', 'architecture/decisions/0016-runtime-layering-contract.mdx'],
  ['docs/decisions/2026-08-16_192326063_share-one-bounded-execution-contract.md', 'architecture/decisions/0017-shared-execution-contract.mdx'],
  ['docs/decisions/2026-08-16_192326069_version-the-typed-lua-runner-abi.md', 'architecture/decisions/0018-typed-lua-runner-abi.mdx'],
  ['docs/decisions/2026-08-17_192326076_isolate-executable-lua-behind-supervised-workers.md', 'architecture/decisions/0019-isolated-lua-worker-deadlines.mdx'],
  ['docs/decisions/2026-08-17_192326083_owned-unix-process-group-anchors.md', 'architecture/decisions/0020-owned-unix-process-group-anchor.mdx'],
  ['docs/decisions/2026-08-17_192326090_sqlite-local-command-intelligence.md', 'architecture/decisions/0021-sqlite-local-command-intelligence.mdx'],
  ['docs/decisions/2026-08-17_192326098_the-rich-surface-owns-a-persistent-session-transcript.md', 'architecture/decisions/0022-persistent-rich-session-transcript.mdx'],
  ['docs/decisions/2026-08-18_192326104_rust-1-97-compatibility-and-selective-adoption.md', 'architecture/decisions/0023-rust-1.97-compatibility.mdx'],
  ['docs/decisions/2026-08-18_192326111_compile-curated-native-command-specifications-from-kdl.md', 'architecture/decisions/0024-kdl-native-command-catalog.mdx'],
  ['docs/decisions/2026-08-18_192326118_fine-tuned-command-retrieval-model.md', 'architecture/decisions/0025-fine-tuned-command-retrieval-model.mdx'],
  ['docs/decisions/2026-08-18_192326126_rust-native-releases-and-runtime-assets.md', 'architecture/decisions/0026-rust-native-releases-and-runtime-assets.mdx'],
  ['docs/decisions/2026-08-26_192326132_advance-the-embedded-runtime-to-lua-5-5-1.md', 'architecture/decisions/0027-lua-5-5-1-runtime.mdx'],
  ['docs/decisions/2026-09-01_192326140_own-a-bounded-miller-column-directory-explorer.md', 'architecture/decisions/0028-bounded-miller-column-explorer.mdx'],
  ['docs/decisions/2026-09-02_192326146_codex-cli-provides-the-first-hosted-command-planner.md', 'architecture/decisions/0029-codex-command-planner.mdx'],
  ['docs/decisions/2026-09-02_192326153_bounded-automatic-project-discovery.md', 'architecture/decisions/0030-bounded-project-discovery.mdx'],
  ['docs/decisions/2026-09-05_192326160_keep-queued-terminal-input-observable-across-resize-events.md', 'architecture/decisions/0031-level-triggered-terminal-input.mdx'],
  ['docs/decisions/2026-09-05_192326169_bound-terminal-input-before-editor-admission.md', 'architecture/decisions/0032-bounded-terminal-input.mdx'],
  ['docs/decisions/2026-09-05_192326177_bound-and-safely-render-the-simple-editor.md', 'architecture/decisions/0033-bounded-simple-editor.mdx'],
  ['docs/decisions/2026-09-05_192326185_preserve-features-with-a-12-mib-release-binary-ceiling.md', 'architecture/decisions/0034-release-binary-budget.mdx'],
  ['docs/decisions/2026-09-05_192326192_keep-cold-interactive-startup-free-of-project-database-loadi.md', 'architecture/decisions/0035-cold-interactive-startup.mdx'],
  ['docs/decisions/2026-09-05_192326199_track-release-binary-size-without-a-project-hard-ceiling.md', 'architecture/decisions/0036-advisory-release-binary-size.mdx'],
  ['docs/decisions/2026-09-05_192326206_reserve-space-for-path-navigation-and-completion.md', 'architecture/decisions/0037-navigation-completion-space.mdx'],
  ['docs/decisions/2026-09-06_192326212_embedded-foreground-terminals.md', 'architecture/decisions/0038-embedded-foreground-terminals.mdx'],
  ['docs/decisions/2026-09-06_192326220_managed-project-cloning.md', 'architecture/decisions/0039-managed-project-cloning.mdx'],
  ['docs/decisions/2026-09-30_002231168_complete-like-zsh-and-ask-zsh-for-arguments.md', 'architecture/decisions/0040-zsh-reference-completion.mdx'],
  ['docs/decisions/2026-10-04_044214653_non-interactive-invocations-and-shell-setup-code-run-in-posi.md', 'architecture/decisions/0041-posix-shell-invocation.mdx'],
  ['docs/decisions/2026-10-04_162535286_rust-1-99-compatibility-and-selective-adoption.md', 'architecture/decisions/0042-rust-1.99-compatibility.mdx'],
  ['docs/decisions/2026-11-08_020630501_run-posix-control-flow-functions-and-aliases-natively-in-int.md', 'architecture/decisions/0043-run-posix-control-flow-functions-and-aliases-natively.mdx'],
  ['docs/decisions/2026-11-08_041414983_start-process-group-anchors-with-a-trusted-fast-shell-in-par.md', 'architecture/decisions/0044-start-process-group-anchors-with-a-trusted-fast-shell.mdx'],
  ['docs/decisions/2026-11-11_233501614_import-unexported-variables-from-posix-islands-and-support-s.md', 'architecture/decisions/0045-import-unexported-variables-from-posix-islands.mdx'],
  ['docs/decisions/2026-12-05_161529872_give-user-run-scripts-no-default-deadline.md', 'architecture/decisions/0046-user-run-scripts-have-no-default-deadline.mdx'],
];

const pageBySource = new Map(documents);
const descriptionBySource = new Map([
  ['CHANGELOG.md', 'What changed in each Quirl release, newest first.'],
]);
const generatedBanner =
  '{/* Generated by website/scripts/sync-docs.mjs. Edit the repository source, not this copy. */}';
let releaseEvidenceMetadata;

function firstHeading(markdown, sourcePath) {
  const match = markdown.match(/^#\s+(.+)$/m);
  if (match) return match[1].replaceAll('`', '').trim();

  return sourcePath
    .split('/')
    .at(-1)
    .replace(/\.md$/, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * vrdx decision records carry TOML metadata between `+++` lines instead of an H1.
 * Use it for the page title and show the lifecycle, rather than printing the block.
 */
function extractDecisionMetadata(body) {
  if (!body.startsWith('+++\n')) return null;
  const end = body.indexOf('\n+++\n', 3);
  if (end === -1) return null;

  const block = body.slice(4, end + 1);
  const field = (name) => block.match(new RegExp(`^${name} = "([^"]*)"`, 'm'))?.[1] ?? '';
  const title = field('title');
  if (!title) return null;

  return { title, date: field('date'), status: field('status'), body: body.slice(end + 5) };
}

function rewriteLinks(markdown, sourcePath) {
  return markdown.replace(/\]\(([^)#]+\.md)(#[^)]+)?\)/g, (match, href, hash = '') => {
    if (/^[a-z]+:/i.test(href)) return match;

    const resolved = relative(
      repositoryRoot,
      resolve(repositoryRoot, dirname(sourcePath), href),
    );
    const target = pageBySource.get(resolved);
    if (!target) return match;

    return `](/docs/${target.replace(/\.mdx$/, '')}${hash})`;
  });
}

/**
 * CHANGELOG.md also serves maintainers. For readers, drop the release-process
 * introduction and an empty Unreleased section, and unwrap the version brackets.
 * Heading anchors stay the same.
 */
function renderChangelog(body) {
  const start = body.search(/^## \[/m);
  if (start === -1) throw new Error('CHANGELOG.md has no version headings');

  const versions = body
    .slice(start)
    .replace(/^## \[Unreleased\]\s*(?=^## )/m, '')
    .replace(/^## \[([^\]]+)\]/gm, '## $1');
  return `Download any published version from [GitHub Releases](https://github.com/niklas-heer/quirl/releases).\n\n${versions}`;
}

function evidenceNotice(sourcePath) {
  if (sourcePath === 'docs/benchmarks/release-v1.0.md') {
    return renderWebsiteEvidenceNotice(releaseEvidenceMetadata);
  }

  return '';
}

function renderDocument(sourcePath) {
  const absoluteSource = join(repositoryRoot, sourcePath);
  let body = readFileSync(absoluteSource, 'utf8').replaceAll('\r\n', '\n');
  const decision = extractDecisionMetadata(body);
  let title;
  if (decision) {
    title = decision.title;
    const status = decision.status.charAt(0).toUpperCase() + decision.status.slice(1);
    body = `*${status} · ${decision.date}*\n\n${decision.body}`;
  } else {
    title = firstHeading(body, sourcePath);
    body = body.replace(/^#\s+.+\n+/, '');
  }
  if (sourcePath === 'CHANGELOG.md') body = renderChangelog(body);
  body = rewriteLinks(body, sourcePath);
  // Shiki has no Quirl grammar yet. Keep the source label in a visible title
  // while using plain-text highlighting until a grammar is published.
  body = body.replaceAll('```quirl', '```text title="Quirl"');
  body = body.replaceAll('](protocol-freeze-v1.json)', '](/reference/protocol-freeze-v1.json)');
  body = body.replaceAll('](quirl.lua)', '](/reference/quirl.lua)');
  body = convertProjectionMarkersToMdx(body);
  if (sourcePath === 'docs/benchmarks/release-v1.0.md') {
    body = body.replace(/<!-- quirl-release-evidence:v1\n[\s\S]*?\n-->\n+/, '');
  }

  const description =
    descriptionBySource.get(sourcePath) ??
    `Canonical Quirl project documentation synced from ${sourcePath}.`;
  return `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---\n\n${generatedBanner}\n\n${evidenceNotice(sourcePath)}${body.trim()}\n`;
}

const previousFiles = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, 'utf8'))
  : [];
const arguments_ = process.argv.slice(2);
const checkMode = arguments_.includes('--check');

if (arguments_.some((argument) => argument !== '--check')) {
  throw new Error('usage: node scripts/sync-docs.mjs [--check]');
}

({ metadata: releaseEvidenceMetadata } = loadEvidence(repositoryRoot, {
  allowImplicitCurrentBeforeCommit: !checkMode,
}));
synchronizeProjectionFiles(repositoryRoot, releaseEvidenceMetadata, checkMode);

const driftedFiles = [];
const staleFiles = [];

function writeOrCheck(target, contents) {
  if (checkMode) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== contents) {
      driftedFiles.push(relative(repositoryRoot, target));
    }
    return;
  }

  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
}

const expectedGeneratedFiles = new Set(documents.map(([, targetPath]) => targetPath));

for (const previousFile of previousFiles) {
  const absoluteTarget = join(contentRoot, previousFile);
  if (!existsSync(absoluteTarget) || expectedGeneratedFiles.has(previousFile)) continue;
  const contents = readFileSync(absoluteTarget, 'utf8');
  if (!contents.slice(0, 500).includes(generatedBanner)) continue;

  if (checkMode) {
    staleFiles.push(relative(repositoryRoot, absoluteTarget));
  } else {
    rmSync(absoluteTarget);
  }
}

for (const [sourcePath, targetPath] of documents) {
  const absoluteTarget = join(contentRoot, targetPath);
  writeOrCheck(absoluteTarget, renderDocument(sourcePath));
}

const publicReference = join(websiteRoot, 'public', 'reference');
writeOrCheck(
  join(publicReference, 'protocol-freeze-v1.json'),
  readFileSync(join(repositoryRoot, 'docs', 'protocol-freeze-v1.json'), 'utf8'),
);
writeOrCheck(
  join(publicReference, 'quirl.lua'),
  readFileSync(join(repositoryRoot, 'docs', 'quirl.lua'), 'utf8'),
);

const publicExamples = join(websiteRoot, 'public', 'examples');
for (const example of ['config.lua', 'hello.lua', 'lua_tests.lua', 'plugin.lua']) {
  writeOrCheck(
    join(publicExamples, example),
    readFileSync(join(repositoryRoot, 'examples', example), 'utf8'),
  );
}

writeOrCheck(
  manifestPath,
  `${JSON.stringify(documents.map(([, targetPath]) => targetPath), null, 2)}\n`,
);

if (driftedFiles.length > 0 || staleFiles.length > 0) {
  const files = [...driftedFiles, ...staleFiles].join(', ');
  throw new Error(`generated website files are stale: ${files}; run npm run sync:docs`);
}

console.log(`${checkMode ? 'Checked' : 'Synced'} ${documents.length} documentation sources.`);
