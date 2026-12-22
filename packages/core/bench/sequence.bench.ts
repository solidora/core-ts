import { describe, test } from "vite-plus/test";
import {
  createSequenceReader,
  declareSequence,
  type ISequenceDeclaration,
  type SequenceExhaustionBehavior,
} from "../src/index.ts";

// Providers declare a sequence once per test, from a few values, then read it many times.
const SMALL = Array.from({ length: 8 }, (_, i) => i);
const LARGE = Array.from({ length: 10_000 }, (_, i) => i);
const READS = 1_000;

function readMany<T>(declaration: ISequenceDeclaration<T>, count: number): T | undefined {
  const reader = createSequenceReader("value", declaration);
  let last: T | undefined;
  for (let i = 0; i < count; i++) last = reader.readNext();
  return last;
}

describe("declareSequence", () => {
  test("small", async ({ bench }) => {
    await bench("declareSequence, 8 values", () => {
      declareSequence("value", SMALL, { whenExhausted: "cycle" });
    }).run();
  });

  test("large", async ({ bench }) => {
    await bench("declareSequence, 10000 values", () => {
      declareSequence("value", LARGE, { whenExhausted: "cycle" });
    }).run();
  });
});

describe("createSequenceReader", () => {
  const behaviors: SequenceExhaustionBehavior[] = ["throw", "cycle", "repeatLast"];
  for (const behavior of behaviors) {
    const declaration = declareSequence("value", SMALL, { whenExhausted: behavior });
    test(behavior, async ({ bench }) => {
      await bench(`createSequenceReader, ${behavior}`, () => {
        createSequenceReader("value", declaration);
      }).run();
    });
  }
});

describe("readNext", () => {
  // The "throw" sequence is longer than READS, so a read never throws.
  const cases: [string, ISequenceDeclaration<number>][] = [
    ["throw", declareSequence("value", LARGE)],
    ["cycle", declareSequence("value", SMALL, { whenExhausted: "cycle" })],
    ["repeatLast", declareSequence("value", SMALL, { whenExhausted: "repeatLast" })],
    ["single value", declareSequence("value", [0], { whenExhausted: "cycle" })],
  ];
  for (const [name, declaration] of cases) {
    test(name, async ({ bench }) => {
      await bench(`readNext x${READS}, ${name}`, () => {
        readMany(declaration, READS);
      }).run();
    });
  }
});

describe("declare and read", () => {
  test("provider round trip", async ({ bench }) => {
    await bench("declare 8 values, read 16 cycling", () => {
      readMany(declareSequence("nonce", SMALL, { whenExhausted: "cycle" }), 16);
    }).run();
  });
});
