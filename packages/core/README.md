# @solidora/core

[![npm](https://img.shields.io/npm/v/@solidora%2Fcore.svg?cacheSeconds=43200)](https://www.npmjs.com/package/@solidora/core)
[![jsr](https://img.shields.io/jsr/v/@solidora/core?cacheSeconds=43200)](https://jsr.io/@solidora/core)
[![check](https://github.com/solidora/core-ts/actions/workflows/push.yml/badge.svg)](https://github.com/solidora/core-ts/actions/workflows/push.yml)
[![codecov](https://codecov.io/gh/solidora/core-ts/graph/badge.svg)](https://codecov.io/gh/solidora/core-ts)
[![Node.js >=20.4](https://img.shields.io/badge/node-%3E%3D20.4-blue?logo=node.js&logoColor=white&cacheSeconds=43200)](https://github.com/solidora/core-ts/blob/main/packages/core/package.json)
[![Deno >=1.43](https://img.shields.io/badge/deno-%3E%3D1.43-blue?logo=deno&logoColor=white&cacheSeconds=43200)](https://github.com/solidora/core-ts/blob/main/packages/core/package.json)
[![Bun >=1.1.27](https://img.shields.io/badge/bun-%3E%3D1.1.27-blue?logo=bun&logoColor=white&cacheSeconds=43200)](https://github.com/solidora/core-ts/blob/main/packages/core/package.json)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?cacheSeconds=43200)](https://www.npmjs.com/package/@solidora/core?activeTab=dependencies)
[![license](https://img.shields.io/npm/l/@solidora/core?cacheSeconds=43200)](https://github.com/solidora/core-ts/blob/main/LICENSE)

`@solidora/core` holds what the `@solidora` providers share, so they behave the same way: declared sequences of values and the readers that hand them out, with the same `whenExhausted` options and error texts everywhere.

Zero runtime dependencies, ESM and CommonJS, tree-shakable, for Node, browsers, Deno, Bun and Workers.

**`@solidora/core` is still in a PRE-MAJOR version and subject to BREAKING CHANGES; use it with caution!**

## Install

```bash
npm install @solidora/core
```

```bash
deno add jsr:@solidora/core
```

## Sequences

A builder's `with<Role>Sequence(values, options)` declares a sequence once, then every provider it creates reads it with its own reader:

```ts
import { createSequenceReader, declareSequence } from "@solidora/core";

const declaration = declareSequence("nonce", [nonceA, nonceB], { whenExhausted: "cycle" });

const reader = createSequenceReader("nonce", declaration);
reader.readNext(); // nonceA
reader.readNext(); // nonceB
reader.readNext(); // nonceA
```

`whenExhausted` says what a reader does once each value was read:

| `whenExhausted`     | After the last value                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| `"throw"` (default) | every read throws a `RangeError`, so nothing is reused by accident      |
| `"cycle"`           | starts over from the first value                                        |
| `"repeatLast"`      | returns the last value forever, the same value itself, not a copy of it |

A fixed value is a one-value sequence with `whenExhausted: "repeatLast"`.

`declareSequence` validates once and returns frozen, plain data: a copy of the array (not of the values) and the `whenExhausted` it resolved. `createSequenceReader` picks the reader kind once, so reads never check the option again. The role name only goes into error texts:

| Error        | Text                                                                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `RangeError` | `The nonce sequence has no value left after 2 calls; pass { whenExhausted: "cycle" } or { whenExhausted: "repeatLast" } to keep going` |
| `RangeError` | `An empty nonce sequence can't use whenExhausted "cycle"`                                                                              |
| `TypeError`  | `The nonce sequence option whenExhausted must be "throw", "cycle" or "repeatLast", not loop`                                           |
| `TypeError`  | `The nonce sequence must be an array`, `The nonce sequence options must be an object`                                                  |

An empty sequence is allowed with `"throw"`: its first read throws.

## Minimum requirements

- TypeScript: 5.2 or later
- Node.js: `>=20.4.0`, Deno: `>=1.43`, or Bun: `>=1.1.27`

## License

[MIT](https://github.com/solidora/core-ts/blob/main/LICENSE)
