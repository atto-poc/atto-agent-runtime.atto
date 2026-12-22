# Verification harness

`harness/` is a zero-dependency Rust crate that runs the repository's
verification suite with a single command:

```bash
cargo test --manifest-path harness/Cargo.toml
```

It has no external crates on purpose: the suite must stay fast and hermetic,
so the TOML parser, process handling, and result comparison are all
hand-rolled in `harness/src/`.

## The four arms

Each arm is an independent `#[test]` in `harness/tests/verification.rs`.
Arms that depend on an optional external program report a **skip** (not a
failure) when the program is absent, so the suite is green on a bare
toolchain and complete in CI.

1. **Manifest validation** (`harness/src/manifest.rs`) — parses
   `.atto.pkg.toml` with a minimal TOML subset parser and asserts the
   invariants every POC guest must hold: `schema_version = "1"`, the project
   name, `source.roots` containing `src`, an `entrypoints.main` that exists
   on disk, and `build.library_profile`.

2. **Node models** (`harness/src/models.rs`) — executes the bounded-model and
   reference scripts with `node`, asserting each exits 0:
   - `formal/lifecycle-reference.mjs`
   - `formal/linearizability-reference.mjs`
   - `formal/ticket-reference.mjs`

3. **Symbolic proof** (`harness/src/proofs.rs`) — runs
   `z3 formal/agent-i64.smt2` and compares the per-query results against the
   pinned expectation (`unsat`, `unsat`, `unsat`, `sat`). Skipped when z3 is
   not on PATH.

4. **Pinned Java guest** (`harness/src/guest.rs`) — drives the real Atto
   guest through `dev.oreslang.launcher.OresMain` from the backend commit
   `473606254a04518d94efcd1714814ce359619743`. Skipped unless both
   environment variables are set:
   - `ATTO_COMPILER_CLASSES` — absolute path to the backend's `target/classes`
   - `ATTO_CLASSPATH_FILE` — path to the Maven `dependency:build-classpath`
     output file
   - optionally `ATTO_JAVA` — the `java` binary to use (default: `java`)

   When enabled, the arm runs `OresMain --check` on the repository, executes
   the manifest entrypoint `src/main.atto` expecting exactly
   `PASS agent-runtime`, and executes every scenario under
   `tests/scenarios/` against its pinned stdout line.

## Atto scenarios

`tests/scenarios/capability-agent.atto` models the finite capability
protocol — budget admission, generation tickets, and single-completion
fencing — and prints `PASS capability-agent`.

## Relationship to CI

`verification-harness.yml` runs the full suite (with node, z3, and the
pinned Java backend installed) on every push and pull request, using the
same `COMPILER_SHA` as the local guest arm.