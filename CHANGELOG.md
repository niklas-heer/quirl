# Changelog

Notable user-visible changes to Quirl are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases use
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Content under `[Unreleased]` remains candidate work. Release preparation moves
it into a versioned entry for review; publication follows only after the exact
candidate and artifacts pass the [release checklist](docs/release-checklist.md).
The [GitHub Releases](https://github.com/niklas-heer/quirl/releases) page records
which versions are published.

## [Unreleased]

## [0.9.2] - 2026-12-31

A maintenance release. Quirl's commands, options, and built-in libraries are
unchanged from 0.9.1.

### Security

- js-yaml, a development tool dependency of the website, is updated to 4.3.3,
  which fixes
  [GHSA-2xrw-5p2q-h55j](https://github.com/advisories/GHSA-2xrw-5p2q-h55j).
  The `quirl` binary does not contain it.

## [0.9.1] - 2026-12-30

A maintenance release. Quirl's commands, options, and built-in libraries are
unchanged from 0.9.0.

### Fixed

- The query box on the [Quirl website](https://www.quirl.dev) shows the whole
  query at every page width.

### Security

- minimatch, a development tool dependency of the website, is updated to
  11.0.31, which fixes
  [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr).
  The `quirl` binary does not contain it.

## [0.9.0] - 2026-12-27

This release also contains the security updates listed under 0.8.1, which was
prepared but never published.

### Fixed

- The prebuilt Linux binaries now need glibc 2.28 instead of 2.39. They run on
  Debian 10, Ubuntu 20.04, RHEL 8 and newer, and no longer print a loader
  warning on older systems.

## [0.8.1] - 2026-12-06

A patch release with security updates to the SQLite, TLS certificate, and
system-call libraries built into Quirl. Commands and options are unchanged.

### Security

- The bundled SQLite library is updated through rusqlite 0.41.1 and
  libsqlite3-sys 0.39.1, which fixes
  [GHSA-72w2-rjgg-q729](https://github.com/advisories/GHSA-72w2-rjgg-q729).
  Quirl uses SQLite for its local completion and command-intelligence database.
- rustls-webpki is updated from 0.103.14 to 0.103.17 and webpki-roots from
  1.0.9 to 1.0.12. The update stops trusting distrusted emSign intermediate
  certificates
  ([RUSTSEC-2026-0381](https://rustsec.org/advisories/RUSTSEC-2026-0381.html)).
  Quirl uses them only when it downloads its completion database and command
  model over HTTPS.
- rustix is updated from 1.1.4 to 1.1.6, which fixes
  [GHSA-jh2m-fhpj-3vr7](https://github.com/advisories/GHSA-jh2m-fhpj-3vr7).

## [0.8.0] - 2026-12-05

### Added

- `quirl run --timeout <seconds>` stops a script after the time you choose.

### Changed

- **Breaking:** `quirl index build` takes supplied command-help files with
  `--help-text <path>` instead of `--help <path>`. Update scripts that pass the
  old option. `--help` now shows the command's own help.

### Fixed

- `quirl run` no longer stops a script after 30 seconds. A script now runs
  until it finishes, fails, or you cancel it. Lua scripts keep their existing
  sandbox budgets.
- `quirl index build --help` prints help instead of asking for a path.
- `quirl doc --open` no longer waits for the viewer or browser to close, and
  keeps the viewer's output out of your terminal.

## [0.7.0] - 2026-11-12

### Changed

- `source`, `.`, and `eval` keep the variables their code sets without
  `export`, as Bash and Zsh do: a plain `source .env` now makes its variables
  available to later commands, directly and in loops, without passing them to
  child processes. Variables the code unsets are removed. Pasted lines that run
  in the `/bin/sh` island behave the same way. Values are never parsed: the
  shell prints each one itself, so no value can spoof another variable or
  inject code. Tracing, aliases, and redefined commands left by the code do
  not affect the import, and a dump that is incomplete or oversized imports
  nothing and prints a warning saying why
  ([#25](https://github.com/niklas-heer/quirl/issues/25)).

### Added

- `set -a` and `set +a`, and their long forms `set -o allexport` and
  `set +o allexport`, work natively, so `set -a; source .env; set +a` exports
  a dotenv file. While allexport is on, every assignment, including those of
  sourced code, is exported; `set +a` keeps variables it already exported.
  Other `set` options, and `set` inside a pipeline, explain what is supported
  instead of failing with `exec: set: not found`.

## [0.6.1] - 2026-11-10

A patch release: `printf "a\n"` now prints a line feed, as in Bash and Zsh,
and the TLS library Quirl uses for downloads gets its security fixes.

### Fixed

- A backslash inside double quotes is kept unless it precedes `$`, a backtick,
  `"`, `\`, or a line feed, as in Bash and Zsh. Quirl dropped it before any
  character, so `printf "a\n"` printed `an` instead of `a` and a line feed.
  Arguments passed to Cobra completion are decoded the same way.

### Security

- rustls is updated from 0.23.43 to 0.23.46. Quirl uses it, through `ureq`,
  only to download its completion database and command model over HTTPS. The
  update fixes [GHSA-2mjx-qc3c-rqvc](https://github.com/advisories/GHSA-2mjx-qc3c-rqvc)
  (TLS 1.3 handshake messages accepted across encryption levels),
  [GHSA-c8m5-c952-6cm4](https://github.com/advisories/GHSA-c8m5-c952-6cm4)
  (secrets in a session's `Debug` output),
  [GHSA-w44r-93j7-qv28](https://github.com/advisories/GHSA-w44r-93j7-qv28)
  (a forged ServerHello could limit later handshakes to a classical X25519
  key share), and
  [GHSA-h2v8-394m-p7vv](https://github.com/advisories/GHSA-h2v8-394m-p7vv)
  (Brotli certificate decompression, which Quirl's build does not enable).

## [0.6.0] - 2026-11-10

Quirl now runs the shell code you already carry around. Loops,
conditionals, `case`, functions, and aliases run in Quirl's own executor
instead of being handed to `/bin/sh`, so a pasted loop keeps the variables it
sets, functions and aliases last for the whole session, and
`~/.config/quirl/init.qrl` can define them at startup in plain shell syntax.

### Highlights

- **Functions and aliases work.** In 0.5.1, defining a function was an error.
  Now `greet() { printf 'hi %s\n' "$1"; }` and `alias ll='ls -l'` behave as in
  `sh`, with `local`, `return`, `shift`, and `$@`.
- **Loops over builtins run in the shell itself.** `echo`, `test`, `[`, and
  arithmetic no longer start a process. A 10,000-iteration `for` loop that
  echoes each number takes 9 ms, against 51 ms in 0.5.1 and 26 ms in Bash.
- **Programs start about twice as fast.** Running `/usr/bin/true` drops from
  12.5 ms to 6.5 ms, and a two-stage pipe from 12.7 ms to 6.6 ms.
- **Errors from `$(...)` are no longer swallowed**, and `$(...)` can return up
  to 1 MiB, so `for f in $(git ls-files)` works in large repositories.

These timings come from the repository's
[shell workload benchmark](https://github.com/niklas-heer/quirl/blob/main/docs/benchmarks/shell-workloads.md):
one program per run through `quirl exec`, median of 15 to 31 runs, startup
included, on an Apple M4, comparing the published 0.5.1 binary with a
release-profile build of this version. Bash is the system Bash 3.2.

**Check before upgrading:** unquoted expansions now split on `IFS`, as in
`sh` and Bash, so `ls $FLAGS` passes each word separately. Quote the expansion
to keep it whole. A loop that starts many external programs is slower than it
was in 0.5.1, which handed the whole loop to `/bin/sh`: 200 trivial commands
take about 0.48 s, against 0.30 s. Here-documents, `[[`, subshells, and other
forms listed below still run in `/bin/sh` and cannot see your functions or
aliases.

### Added

- Loops, conditionals, and `case` run natively in Normal mode: `if`, `for`,
  `while`, `until`, `case`, `{ ...; }` groups, `!`, and `#` comments no longer
  fork `/bin/sh`. Loops over builtins are fast, and variables they set persist
  in the session.
- Shell functions, `name() { ...; }` and `function name { ...; }`, persist for
  the session. They take `$1` through `$9`, `${N}`, `$#`, `$@`, `$*`, and
  support `local`, `return`, `shift`, and `unset -f`.
- `alias` and `unalias` expand at command position as POSIX specifies. A
  value ending in a blank also expands the next word.
- `echo`, `test`, `[`, `true`, `false`, `:`, `break`, `continue`, and `type`
  run inside the shell without starting a process.
- Arithmetic follows POSIX with variables and assignment: `$((i += 1))`,
  comparisons, `&&`, `||`, `?:`, hex and octal literals, and Bash `**`.
- `init.qrl` in the configuration directory runs at interactive startup, so
  aliases, functions, and variables can be defined in shell syntax. A failing
  statement is reported with its file and line, and the rest still runs.
- A function or builtin can start a foreground pipeline, as in
  `myfunc | grep x`.
- Loops and groups can redirect their output, as in `done > list.txt` or
  `{ make; make test; } > build.log 2>&1`, and output still streams.
- `>&2` sends a command's output to standard error, so `echo "error" >&2`
  works for builtins, functions, and programs.
- The editor highlights reserved words, **Enter** continues an unfinished
  construct, and **Ctrl-C** stops a loop even when it never starts a process.

### Changed

- External commands start about twice as fast on macOS: each pipeline's
  trusted helper shells now use `/bin/dash` when available and start in
  parallel, and Quirl notices a finished command within microseconds instead
  of a millisecond. Running `/usr/bin/true` through `quirl exec` drops from
  12.5 ms in 0.5.1 to 6.5 ms.
- Quirl starts about 1 ms sooner on macOS because it no longer links
  CoreFoundation.
- A loop that starts many external programs now runs each one natively
  instead of handing the whole loop to `/bin/sh`. Each command still costs
  about 2.4 ms against about 1.3 ms in Bash, so 200 trivial commands in a loop
  take about 0.48 s, against 0.30 s in 0.5.1 and 0.28 s in Bash.
- Unquoted parameter and command expansions split into fields on `IFS`, as in
  `sh` and Bash. `ls $FLAGS` now passes each word separately, unlike Zsh; quote
  the expansion to keep one field. Empty unquoted expansions disappear.
- The command grammar and native runner protocols are now version 4.
- `$(...)` may produce up to 1 MiB of output instead of 16 KiB, so
  `for f in $(git ls-files)` works in large repositories.
- Here-documents, `[[`, `((`, `select`, subshells, brace expansion, process
  substitution, and compound commands used as pipeline stages or with input
  redirections still run in the `/bin/sh` island. Aliases and functions are
  not visible inside an island, and a line that defines a function and also
  needs the island is rejected.
- `quirl -c`, piped scripts, `eval`, and `source` still run exact POSIX `sh`.

### Fixed

- Errors a `$(...)` substitution writes to standard error now appear, as in
  Bash and Zsh. They were discarded, so a failing `eval "$(ssh-agent -s)"`
  ended silently.

## [0.5.1] - 2026-10-04

### Fixed

- `eval "$(ssh-agent -s)"` in the interactive shell could lose the agent it
  started, so `ssh-add` then reported "Connection refused". The terminal
  cleanup that ends a foreground command could kill the agent before it
  detached. `eval` and `source` now run outside that cleanup, so daemons
  they start keep running.
- Typing a pasted loop or `{ ...; }` group no longer shows an "unsupported
  dialect control form" error while it runs fine. The editor shows a quiet
  hint that the line runs through `/bin/sh`; function definitions keep an
  error that explains why they cannot persist.
- Tab no longer ranks a fuzzy catalog match above a candidate that extends
  what you typed from Zsh: `git log --one` offers `--oneline` alone.

## [0.5.0] - 2026-10-04

### Added

- Quirl works as a login shell for SSH, file transfer, Git, editors, and
  agents. `quirl -c 'code' [name [arg...]]` runs the code exactly as
  `/bin/sh -c` would, so `ssh host cmd`, `scp`, `rsync`, and Git over SSH work
  against a host whose shell is Quirl. `-l`, `--login`, `-i`, `-s`, and
  clusters such as `-ilc` are accepted, as editors use to read your
  environment.
- An interactive login session (`-quirl` as argv0, or `quirl -l`) adopts the
  environment `/bin/sh -l` sets up from `/etc/profile` and `~/.profile`, such
  as macOS `path_helper` entries.
- `eval` and `source` (or `.`) run shell setup code in `/bin/sh` and keep the
  exported variables and working directory it leaves behind. `eval
  "$(ssh-agent -s)"`, `eval "$(brew shellenv)"`, `source .venv/bin/activate`,
  and `source .env` now work. Functions and aliases the code defines stay
  inside it.
- Pasted loops, conditionals, `{ ...; }` groups, `[[ ... ]]`, and brace
  expansion such as `{a,b}` run in Normal mode without a `bash { ... }`
  wrapper. Quirl runs the line in `/bin/sh` and keeps the exports and working
  directory it leaves. Function definitions explain that functions do not
  persist.
- `$PPID` names the shell's parent process.
- `help ` completes command names instead of file names.
- `clear` empties the interactive shell's output, and Ctrl-L clears the screen
  as in Zsh while earlier output stays reachable with PageUp. Both used to
  leave the transcript in place.
- Data tables in the interactive shell color their values: numbers and sizes
  in the number color, times in the secondary color, record keys in the
  accent, and row numbers, empty values, and nested summaries dimmed.
- `NAME=value` sets a shell variable, `NAME=value command` sets a variable for
  one command, `export NAME` exports an existing variable, and `unset NAME`
  removes one.
- Data mode speaks more of Nushell's vocabulary: `sort-by <field> [-r]`,
  `first <n>`, `last [n]`, `skip <n>`, `reverse`, `reject <field>...`, `uniq`,
  `group-by <field>`, `columns`, and `math sum|min|max|avg`. `math` adds
  exactly, without floating-point rounding, and sizes keep their unit.
- `where` accepts size literals: `ls | where size > 10kB`. Decimal (`kB`, `MB`)
  and binary (`KiB`, `MiB`) units are understood.
- Tab completes `docker`, `kubectl`, `gh`, `helm`, `podman`, and other
  Cobra-based tools by asking the program itself (`PROGRAM __complete`) when
  Zsh has no function for it. Only a fixed list of known Cobra programs is
  asked, within 1.5 seconds; set `QUIRL_TOOL_COMPLETION=off` to disable it.
- Live Zsh completion finds more completion functions: rustup's `_cargo`
  (`cargo b` offers `build` and `bench`), Debian's `vendor-completions`, Nix
  profiles, and the per-user `~/.zfunc`, `~/.zsh/completions`, and
  `~/.local/share/zsh/site-functions` directories.

### Changed

- Quirl builds with Rust 1.99.0. Captured command output is decoded without
  an extra copy of the bytes.
- `${NAME:=word}` and `${NAME=word}` set an unexported shell variable, as in
  `sh`, instead of exporting it.
- Subcommands such as `quirl catalog | head` end quietly with status 141 when
  the reader closes the pipe, instead of panicking.
- Git branches and other Zsh answers that contain `/` no longer show a
  folder icon unless they name an existing path.
- Comparing values of different kinds explains itself, such as "cannot
  compare a size with a string", and suggests writing `10kB` without quotes.
- A lone size or time, such as the result of `math sum` over file sizes,
  prints like its table cell (`213.1 kB`) instead of raw bytes.
- A script piped into a bare `quirl` now runs as POSIX shell code through
  `/bin/sh -s`, as with any shell. It used to run as Lua; use
  `quirl run --lang lua -` for that.
- Data mode in the interactive shell renders records as tables, as
  `quirl data` already did, instead of one JSON line per row. Record streams
  render in batches of up to 256 rows, so the first rows appear early.
- Data tables fit the terminal. Wide columns shrink and end in `…`, and
  columns that still do not fit collapse into one `…` column. Redirected
  `quirl data` output keeps every cell intact.
- A single record renders as a vertical key/value table, and nested values in
  cells read `{record 2 fields}`, `[table 3 rows]`, or `[list 4 items]`
  instead of raw JSON.
- `ls` tables show the `kind` column with its real values, such as
  `directory`, so `where kind == "directory"` filters what the table shows.
  The column was labeled `type` and abbreviated values to `dir` and `link`.
- `quirl complete` now runs the interactive completion engine, so it lists
  what Tab offers, including directories for `cd` and `$VARIABLE` names.

### Fixed

- `open` keeps the field order of JSON and TOML documents, as YAML already
  did, instead of sorting fields alphabetically, so table columns appear in
  the order the file lists them.
- `mode d` and other commands whose argument has a fixed set of values no
  longer offer file names next to those values. Their menu descriptions read
  "One of `normal`, `data`, `ai`, or `toggle`" instead of internal wording.

## [0.4.0] - 2026-09-30

### Added

- Tab completes like Zsh. A unique match is inserted at once with a trailing
  space, or a `/` for directories. Ambiguous matches extend the word by their
  shared prefix while the menu lists the alternatives. Accepting a menu entry
  adds the separating space too. Further Tabs cycle through the menu and put
  each candidate on the line, like Zsh's menu completion.
- Explicit Tab asks the installed Zsh's own completion functions for argument
  values. Git branches, Make targets, SSH hosts, process IDs, and every other
  Zsh-supported argument now complete in Quirl, with Zsh's descriptions in the
  menu. Requests run inside the existing bounded completion boundary without
  user startup files, and automatic as-you-type completion never starts a
  shell. Results keep Zsh's display order: groups in creation order, each
  sorted unless Zsh added it unsorted. When Zsh answers, its choice replaces the plain file listing,
  so `git add` offers changed files only. Set `QUIRL_ZSH_COMPLETION=off` to
  disable the live source.
- `quirl complete` includes the same live Zsh argument candidates.
- `$NAME` and `${NAME` complete environment variable names, showing each
  value. As with Zsh's `AUTO_PARAM_SLASH`, a variable that names a directory
  completes with a trailing `/`.

### Changed

- Completion ranks exact-case prefixes above case-insensitive prefixes and
  fuzzy matches, and shows only the best tier, alphabetically with an exact
  match first. Command completion advances one word at a time: `gi` offers
  `git`, not every `git …` subcommand.
- Ctrl-C at the rich prompt leaves the abandoned input in the transcript,
  marked `^C`, and sets `$?` to 130, as in Zsh. It no longer prints a separate
  cancellation block.

### Fixed

- A command could hang forever on macOS when another thread started a
  process at the same moment: a pipe that was briefly inheritable leaked into
  the other child, so the reader never saw end-of-file. Process launches and
  pipe and terminal creation are now serialized process-wide.
- Catalog discovery no longer fails on typical Homebrew installations.
  Fingerprinting and importing completion sources used to charge the same
  bytes twice against one budget. An unreadable or oversized completion
  source is now skipped with a diagnostic instead of disabling all discovered
  completions.
- `quirl index build` follows symlinked completion files, as automatic
  discovery already did, and tolerates man pages whose searchable description
  exceeds 16 KiB.
- The completion cache can live below root-owned system links such as macOS's
  `/tmp` and `/var`. Links owned by other users are still rejected.
- Command completion no longer offers shell expressions such as `$1` or
  `2>/dev/null` that Bash completion scripts register as computed names.
- Valid flags such as `git log --oneline` no longer draw an "unknown flag"
  warning when a command's options come from an imported, possibly partial,
  declaration. Only built-in, Lua-declared, and plugin-declared option lists
  are treated as complete.
- BSD man pages (mdoc) produce readable option summaries: nested `Fl Fl`
  becomes `--name`, and enclosure macros, `Ns`, standards references, escaped
  literals, and delimiters render as `mandoc` shows them.

## [0.3.0] - 2026-09-06

### Added

- Managed Git project cloning through `quirl projects clone`, using GHQ-compatible
  `<root>/<host>/<repository-path>` directories and existing `GHQ_ROOT` or
  `ghq.root` settings. `quirl projects root` shows the effective parent directory.
  Existing matching checkouts are reused without pulling or overwriting them.
- Rich Normal mode offers an optional managed location for a straightforward
  `git clone URL`. The original command remains the default; users can choose a
  managed location once, opt in for future eligible clones, or dismiss further
  suggestions. Explicit destinations and scripts keep their Git behavior.
  Completed projects are immediately available in the project picker, with an
  explicit **Alt-Q u** action to open them. `quirl projects policy` inspects or
  sets `ask`, `managed`, or `off` without editing Lua configuration.

### Fixed

- Interactive native commands retain the previous command's exit status in `$?`
  across prompt turns, including status 130 after cancellation. Internal project
  metadata probes do not replace the user-visible status. Cancelled Bash and
  Zsh islands also report 130; deadlines remain ordinary failures.
- Rich Normal mode on Unix runs foreground programs in an embedded terminal,
  including unknown tools, wrappers, `tdx`, and `bunx tokscale@latest`. Screen
  redraws, keyboard input, local terminal queries, resizing, and Ctrl-C work
  without an application allowlist. Explicit pipes and redirections retain their
  semantics; completed primary-screen output remains in the transcript and
  unread type-ahead returns as editable prompt text.
- Native Unix commands expand unquoted `~` and `~/` from the session home,
  including `cd` arguments and redirection paths, while preserving quoted and
  escaped literal tildes and enforcing the existing expansion limit.
- Filesystem completion accepts Enter immediately and opens children after a
  directory selection. Escape then Enter executes the selected directory;
  already complete filenames still execute on the first Enter. Home-directory
  candidates follow the session's current `HOME` value.
  Background catalog loading preserves an Escape-dismissed popup until the
  next edit or explicit completion request.
- Completion and documentation panels reserve space below the editor, scrolling
  older transcript lines upward instead of covering recent command output.
- Foreground execution shows output and progress without an empty command
  prompt or shell input cursor. The next prompt appears only after execution
  finishes and its output has been drained.
- Plain shell startup skips constructing the command-line option tree. Invocations
  with arguments retain full validation, and redirected stdin keeps its existing
  execution behavior.

## [0.2.0] - 2026-09-05

### Changed

- Quirl now embeds vendored Lua 5.5.1 through `mlua`'s
  `lua55` bindings. The restricted standard library, typed Rust boundary,
  execution budgets, and supervised-worker containment remain unchanged.
  Lua 5.5 language incompatibilities apply to scripts, including read-only
  numeric and generic `for` control variables.

### Added

- Conversational Codex command assistance with typed plans, executable-plan
  validation, cancellation, and explicit review before shell execution.
- A Miller-column directory explorer and an environment explorer in the rich
  terminal interface, plus native Quirl LSP completion and Neovim integration.
- A project picker discovers Git repositories in the background, keeps a bounded
  local cache, and jumps to a selected repository without blocking typing.
- Replayable keyboard-session simulation with seeded workflows, styled terminal
  captures, resize and Unicode input, precise clipboard-protocol checks, and
  bounded sustained-session resource checks on macOS and Linux.
- A recorded VHS terminal demo and an asciinema/`asg` text-tour SVG, embedded
  in the README and website to show semantic completion, native pipelines,
  typed data, and Lua in action. `scripts/record-tour.sh` reproduces the tour
  recording; `scripts/demo.sh` takes an opt-in `QUIRL_DEMO_PACE_SECONDS` pace
  for it without changing `cargo xtask demo`'s default (unpaced) behavior. The
  VHS take emits synchronized GIF, MP4, and WebM assets and gives typed JSON,
  its `open`/`where`/`sort`/`select` pipeline, local AI, explicit compatibility
  boundaries, and measured release evidence their own visual beats.
- A feature-tour blog post explains how Normal, Data, and AI modes, explicit
  Bash compatibility, and the bounded Lua SDK fit together.

### Fixed

- Zsh completion initialization skips insecure function directories instead of
  waiting for an interactive security confirmation inside the capture PTY.
  Safe completions continue to work within the existing request deadline.
- Model loading reads unknown-token metadata directly instead of serializing
  the entire tokenizer, preserving inference across all four supported models
  while avoiding a temporary copy of the vocabulary and processing graph.
- CI verifies coordination retries and asynchronous completion ordering
  independently of scheduler delays, and gives the real Zsh completion fixture
  a separate bounded startup budget. Trusted-plugin contract tests use an
  explicit fixture deadline while retaining production resource limits and
  verifying registration parity and process-grant rejection.
  Release jobs now enforce size and latency budgets on every native artifact
  and preserve the measured results even when a budget fails.
- Release performance sessions isolate project discovery and persisted state
  from the developer's home while retaining the default enabled behavior.
  Each sample now shares one total deadline, terminal I/O is nonblocking, and
  cleanup does not write to a terminal after its child exits. Failed samples
  stop sampling and leave the evidence gate failed.
  Successful samples now exit normally after their timing endpoints, within
  the original deadline, before the next session reuses the fixture state.
  Failed measurements preserve the exact packaged executable for investigation
  while continuing to block aggregation and publication.
- Terminal dimension queries use the native platform API directly. Redirected
  or unavailable terminals no longer trigger an external `tput` fallback during
  prompt rendering or surface selection.
- The rich editor repaints when it regains input control after command execution,
  removing kernel-echoed type-ahead that could leave stale characters in spaces.
  Queued input remains intact and ordinary edits retain incremental rendering.
- Contained subprocess groups terminate when their owner's keepalive pipe
  closes, including abrupt shell termination. Background probes and joined
  pipeline stages no longer depend on the parent reaching Rust cleanup.
- The recording recipe installs verified native command assets and waits for
  interactive discovery before rebuilding the local search index. Its search
  scene requires actual hybrid retrieval and presents suggestions as candidates
  for review.
- Background catalog lock contention preserves queued refresh generations and
  local completion requests. A bounded, cancellable retry replaces the lost
  work and minute-long delay caused by treating contention as completion.
- Rich paste rejects oversized edits atomically. The simple fallback preserves
  pasted newlines until submission, renders pasted terminal controls safely,
  bounds source and undo retention, and restores the terminal on input failure.
- Rapid Vi typing followed by Escape preserves source order. Numeric repeats,
  terminal escape/paste accumulation, input queues and editor batches now have
  explicit resource bounds; incomplete terminal sequences expire when idle.
- Interactive startup remains usable while command intelligence loads. Help,
  completion, resizing, retained output, history recovery, and secondary-text
  contrast now have focused user-session regressions.
  The project worker now admits its database and publishes cached repositories
  before scanning, with an explicit loading state in the picker. Initial Git
  and Rust prompt probes start after the first rich frame is flushed.
- Child-process cancellation, stopped jobs, pipeline cleanup, runtime protocol
  admission, SQLite history limits, atomic file writes, data parsing, extension
  boundaries, and plugin persistence reject invalid or excessive input earlier.
- The PTY harness handles bidirectional backpressure without extending deadlines
  and checks visible labels in reconstructed screens instead of raw byte layout.
- Demo recipes report the actual Lua runtime and distinguish local command
  search from authenticated Codex planning. Earlier embedded recordings and
  their performance cards are explicitly labeled as historical.
- The homepage demo now exposes playback controls when autoplay or reduced
  motion leaves it paused, reserves its aspect ratio, and shares a stable
  content rail with centered hero copy. The decorative headline treatment no
  longer moves text. README playback now has an explicit raw GIF plus MP4 link.
- `scripts/demo.tape`'s startup wait condition, which previously matched only
  an official `v0.1.0` release build and timed out against development
  builds; it now matches either build identity. The closing beat now ends on
  a successful `bash { ... }` dialect island instead of the native-mode
  process-substitution error.

### Upgrade notes

- Release binary size is advisory by default, prioritizing shell usability
  and retaining all features. Exact byte counts, independent digests, and the
  warning above 8 MiB remain; growth without a clear user benefit warrants
  review. An explicit `--max-binary-bytes` still enforces a caller maximum.
  Every latency, identity, and cleanup gate remains unchanged. See ADR 0036.
- Linux and macOS remain the supported interactive platforms. Windows and Wasm
  execution are not part of this release scope.
- Lua extensions should be reviewed for Lua 5.5 language changes. The sandbox
  still exposes only the restricted SDK and standard libraries.
- Configuration schema v5 adds project-discovery settings. Older configurations
  retain their migration path; `quirl config migrate path/to/config.lua --dry-run`
  previews the required source changes without rewriting the file.
- Resource-limit failures never authorize execution of rejected input. Rich
  oversized paste preserves the edit; simple-editor input overflow exits the
  session after restoring terminal modes.
- Accelerated session tests and styled terminal captures are supporting evidence,
  not a claim of continuous 100-hour uptime or native IME/clipboard compatibility.

## [0.1.0] - 2026-08-22

### Added

- A native C1-core command graph on Linux and macOS with byte pipelines,
  redirects, boolean lists, bounded expansions, background jobs, and job
  control.
- An explicit typed-data mode, shared semantic catalog, completion and picker
  surfaces, durable history, generated documentation, and a stdio language
  server.
- One sandboxed Lua 5.4 SDK for configuration, scripts, prompt segments,
  completions, tests, and trusted in-process plugins.
- Permission-locked plugin packages, typed extension events, live views,
  recovery records, bounded out-of-process adapter initialization, and typed
  trusted-Lua plugin command dispatch.
- Plain, Unicode, and opt-in Nerd Font prompt profiles with `NO_COLOR` and
  `TERM=dumb` fallbacks.
- A Ratatui inline surface selected by default on capable TTYs, with a
  Quirl-owned editor, context and status rows, syntax highlighting, advisory
  diagnostics, documented completion, typed overlays, autosuggestions, and
  transient prompts that preserve normal scrollback and PTY handoff.
- Reproducible performance gates, a text-only product tour, and a real-PTY demo
  recipe for release review.
- A repository-local Cargo `xtask` with typed check, test, SDK, demo, and
  release commands; no separate task-runner installation is required.
- Bounded seeded native C1 generation with reproducible differential comparison
  against available Bash and Zsh reference shells.
- `get` and `where` cell paths accept a non-negative integer segment to index
  into lists (`get items.0.name`) and may end with a trailing `?` to make the
  path optional, returning `Nothing` (for `get`) or a non-match (for `where`)
  instead of failing when a field or index is absent.

### Security

- Lua VMs enforce memory, instruction, deadline, and cancellation policies and
  expose only a restricted standard library.
- Plugin sources are integrity checked and receive only their locked grants;
  isolated adapters have exact launch grants, deadlines, output bounds, and
  process-tree containment.
- Terminal-derived and extension-derived text is sanitized before rendering.

### Changed

- The capable-TTY default is now the rich Ratatui inline frame. Reedline remains
  the explicit and automatic simple-terminal fallback; its removal is not part
  of this change.
- Advanced the release-candidate config contract to v4. It retains v3's
  validated shared semantic themes, changes the polished defaults to a compact
  welcome banner, automatic completion after one character, and an active Rust
  toolchain right-prompt segment, and deterministically migrates unversioned v0
  plus explicit v1/v2/v3 configurations before validation. Future versions
  fail closed.
- Added a release-only website gate with non-mutating generated-mirror
  freshness, semantic release-evidence attribution, lint, route type checking,
  and a production build. It uses the exact `website/package-lock.json`
  dependency graph and is not part of narrow Rust-only checks.
- Runtime assets now use an exact-version website channel with immutable,
  content-addressed payloads and per-asset provenance. Completion knowledge can
  be refreshed independently of binary releases while retaining the compatible
  command model, required license notice, the previous valid local generation,
  and strict binary-version, size, format, and SHA-256 admission checks.
- `Record` is now an insertion-ordered mapping instead of an alphabetized one:
  `select` emits fields in the requested order and table rendering unions
  columns across rows in first-seen order, instead of both always sorting
  columns alphabetically.
- `where` now fails with a diagnostic when a row does not have a field named
  in its predicate, instead of silently treating the row as a non-match; use
  the new `?` optional-path marker to opt back into tolerant matching.
- `quirl config web` no longer requires an explicit `<file>` argument; omitting
  it defaults to the discovered `config.lua` (`QUIRL_CONFIG_DIR`,
  `XDG_CONFIG_HOME`, or `~/.config/quirl`), matching the resolution the shell
  already uses at startup.
- Typing a `quirl` CLI-only subcommand name (`config`, `plugin`, `catalog`,
  `sdk`) or a bare `quirl` directly in the interactive shell now fails with a
  specific hint instead of a generic "not found on PATH" message.
- The rich surface now tails bounded stdout and stderr while a foreground
  command runs. Its input row shows a dimmed animated spinner instead of the
  prompt indicator, silent commands still repaint elapsed time on liveness
  ticks, and carriage-return progress updates replace their live line rather
  than filling the transcript.

### Known limitations

- Interactive 0.1 support targets Linux and macOS. Windows remains a
  best-effort portability target without native terminal validation.
- Here-documents, process substitution, loops, functions, conditionals, and
  dialect control forms require an explicit Bash or Zsh island.
- Wasm components are validated but not executed, and publishing remains a
  local dry-run workflow rather than a remote registry.
- The rich and Reedline editor cores intentionally coexist. Rich-keymap parity
  and a replacement minimal fallback are required before Reedline can be
  removed.
- Native JSON literals and `from json` still normalize field order to
  `serde_json`'s default (alphabetical) parse order; enabling its
  `preserve_order` feature to carry source JSON field order all the way
  through is a separate, wider-blast-radius change affecting every
  `serde_json::Value` consumer in the workspace, not yet made.

<!-- BEGIN QUIRL RELEASE EVIDENCE STATUS -->
> **Release evidence status — historical.** Artifact evidence for measured candidate `23fd5d36907fc816bdafd9aa3c2dcb3afb69feb5` and artifact `9a893a5f1a0b49d62712f331c88966113d910d94efa9651dc4feffe9fd55b637` is historical.
> Evidence commit `14e70939d039d96c195f57452a0e1ec3928194af` documents that measurement. It is evidence only for that named artifact, not for a later candidate.
> This historical record does not assert the release-readiness or human-review state of a later candidate.
<!-- END QUIRL RELEASE EVIDENCE STATUS -->
