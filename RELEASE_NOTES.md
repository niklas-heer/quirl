# Quirl 0.8.0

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
