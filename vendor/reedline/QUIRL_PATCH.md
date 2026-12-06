# Quirl patch of Reedline 0.49.0

The upstream MIT license is retained in `LICENSE`. `UPSTREAM.json` records the
registry archive checksum and original hashes of retained upstream files.
The workspace selects this source through `[patch.crates-io]`; the release
inventory identifies its vendored origin.

Quirl owns these terminal/editor changes:

- Admit editable source at 64 KiB before mutation and roll back failed edits.
- Retain at most 128 undo states and 8 MiB of source text.
- Escape source-origin terminal controls after splitting at raw cursor positions.
- Bound Vi prefixes, count arithmetic, repeated actions, and raw input batches.
- Apply parsed events in sequence so later mode changes cannot corrupt earlier
  insertions from the same batch.
- Return typed input-limit errors through the edit-mode and engine boundaries.
- Build chrono with `now` instead of `clock`. The local time-zone lookup behind
  `clock` links CoreFoundation on macOS, which adds about 0.7 ms to every
  process launch, and only `DefaultPrompt`'s time segment used it; that
  segment now shows UTC, labelled as such. Quirl renders its own prompt.
- Require rusqlite 0.41.1 for the optional `sqlite` history backend instead of
  0.40.1. rusqlite 0.40 pins libsqlite3-sys 0.38, which bundles a SQLite
  affected by GHSA-72w2-rjgg-q729; 0.41 moves to the fixed libsqlite3-sys 0.39.
  This matches the workspace's rusqlite release, so enabling the backend cannot
  pull in a second crate that links `sqlite3`.

See [ADR 0033](../../docs/decisions/0033-bounded-simple-editor.md) for the failure
model, limits, cleanup contract, and upstream removal criteria. No new runtime
dependencies or unsafe code are introduced. Consumer tests in `quirl-ui` exercise
public buffer, editor, renderer, and edit-mode contracts. Real macOS/Linux PTY
checks exercise paste, Unicode editing, Vi transitions, resource rejection, and
terminal restoration through the product. These checks run in `cargo xtask check`;
they do not claim coverage of every optional upstream integration or Windows.
