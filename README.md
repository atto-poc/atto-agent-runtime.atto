# atto-agent-runtime.atto

Persistent task state, mailboxes, memory, supervision and bounded tool-call lifecycles for benign workflows.

## Proof of concept

Restart a synthetic agent during a local task and recover its queued work.

## Status

This repository currently documents the proposed scope.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

Proposed work, not verified functionality. Preserve existing evidence and holds.

**First executable demo:** Run a bounded synthetic task with an allowed operation and reject an unauthorized one.

### Architecture
- capability registry
- actor supervisor
- task queue
- audit log

Use typed operations, explicit state ownership, bounded queues and replaceable I/O adapters.

### Milestones
1. Define state, operations, errors, package entry point and deterministic reference fixture.
2. Implement the components above and compare the demo against the reference.
3. Add applicable concurrency, cancellation, backpressure, resource bounds and negative tests.
4. Add applicable persistence and networking; exercise interruption, duplication and recovery.
5. Check domain invariants through property tests and bounded model checking or SMT where appropriate; record assumptions and counterexamples.
6. Qualify real guest execution and benchmark throughput, p50/p95/p99 latency, peak memory and allocations on pinned workloads.

### Acceptance
- Capability non-escalation; cancellation and resource budgets enforced.
- Distinguish planned, implemented, executed, host-only, unsupported and NOT_EXECUTED; zero-step CI is not evidence.
- Test applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS independently. AOT/zero guest GC are targets where supported; pin source/compiler SHAs and runner receipts.
- Keep reproducible fixtures and report compiler/runtime/library gaps upstream.

Layout: `src/` domain/adapters, `tests/` fixtures, `formal/` models, `bench/` workloads, `docs/` evidence. See [spec](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

**Components:** Agent state actor, typed capability registry, bounded task queue, audit journal. Explicit ownership, typed interfaces and bounded queues.

### Algorithm and implementation order
Start with mock tools and deterministic workflows; explicit capability allowlist and human approval for consequential actions, bounded steps/time/tokens; no autonomous external security workflows.

### Executable acceptance workload
Run mock research task, reject unauthorized capability, terminate loop at budget, cancel and resume from checkpoint.

### Formal obligations
Capability confinement, budget monotonicity and audit consistency. Document bounds, assumptions and counterexamples.

### Benchmark
Task latency, queue overhead and memory per agent. Pin source/compiler SHAs, workload and executed runner; measure allocations and peak memory.

### Delivery gates
1. Deterministic Atto fixture and negative tests.
2. Actual guest integration and bounded-resource/failure tests.
3. Formal checks and applicable backend parity; report unsupported and NOT_EXECUTED explicitly. AOT and zero-guest-GC require measured evidence.
<!-- /atto-poc-implementation-v2 -->
