+++
schema_version = 1
id = "01M93FTE2GFWCNV5YARDAWDSMV"
title = "Give user-run scripts no default deadline"
date = "2026-12-05"
status = "accepted"
tags = ["architecture", "process"]
related_to = ["01M2XHZ6ZFE1TQN24BT714VYHM"]
+++

## Decision

`quirl run` has no wall-clock deadline unless the user passes `--timeout <seconds>`, which accepts 1 second to 7 days.

## Why

A script the user starts is foreground work they can watch and interrupt; the contract's 30-second default killed ordinary builds, backups and deploys.

## Consequences

- Long scripts run to completion; SIGINT still cancels them.
- Probes, plugins, completion and every other front door keep their bounded deadlines, and sandbox budgets such as the Lua VM policy still apply.
- The shared contract keeps one absolute deadline: an unbounded run is planned with an unreachable one, selected only through `with_operator_deadline`.
- A hung script now stays until the user or a supervisor stops it.
