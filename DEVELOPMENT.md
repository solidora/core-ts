# Developing @solidora/core

How to work on this repository: setup, commands, and what a change here has to keep true.
The rules shared by every solidora repository (reporting issues, branch and commit
conventions, pull requests, releases) are in the organization's
[CONTRIBUTING.md](https://github.com/solidora/.github/blob/main/CONTRIBUTING.md), and
vulnerabilities are reported as its
[SECURITY.md](https://github.com/solidora/.github/blob/main/SECURITY.md) describes.

## Setup

Requires [Vite+](https://viteplus.dev/) (`vp`) and [Deno](https://deno.com/) in the PATH. Vite+
downloads the pinned package manager ([Bun](https://bun.com/)) and a compatible
[Node.js](https://nodejs.org/) on its own.

```bash
git clone https://github.com/solidora/core-ts.git
cd core-ts
vp install
```

## Development Commands

| Command                  | What it does                                                                      |
| ------------------------ | --------------------------------------------------------------------------------- |
| `vp test`                | Run all tests                                                                     |
| `vp run build`           | Build every package                                                               |
| `vp check`               | Format, lint, and type-check                                                      |
| `vp run verify-packages` | Pack every publishable package and check the tarball (needs a build first)        |
| `vp test bench --run`    | Run the benchmarks (`packages/*/bench/*.bench.ts`)                                |
| `vp run fallow`          | Analyze code quality from the coverage report                                     |
| `vp run ready`           | The full local gate: build, check, verify, e2e, TypeScript floor, tests, mutation |

## Local gate

Before pushing, run `vp run ready`. Commit scopes are the package folder names, e.g.
`feat(core): ...`.

`@solidora/core` has zero runtime dependencies; don't add one without a strong reason.

## Benchmarks

The benchmarks use Vitest's `bench` fixture and import the package sources, so they need no
build. CI runs them under [CodSpeed](https://app.codspeed.io/solidora/core-ts) CPU simulation
(`.github/workflows/codspeed.yml`), and each pull request gets a report against `main`.

## Shared behavior

Every `@solidora` provider depends on this package, so a breaking change here means a release of
each of them. Keep the public API small, and keep public types plain types and interfaces: two
installed copies of this package must stay interchangeable. Error texts are part of the API, as
providers' users match on them.
