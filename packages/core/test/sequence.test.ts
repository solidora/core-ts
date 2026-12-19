import { describe, expect, test } from "vite-plus/test";
import {
  createSequenceReader,
  declareSequence,
  type ISequenceDeclaration,
  type ISequenceOptions,
  type SequenceExhaustionBehavior,
} from "../src/index.ts";

const EXHAUSTED =
  '; pass { whenExhausted: "cycle" } or { whenExhausted: "repeatLast" } to keep going';

function read<T>(declaration: ISequenceDeclaration<T>, count: number): T[] {
  const reader = createSequenceReader("value", declaration);
  return Array.from({ length: count }, () => reader.readNext());
}

describe("declareSequence", () => {
  test('defaults whenExhausted to "throw"', () => {
    expect(declareSequence("value", [1]).whenExhausted).toBe("throw");
    expect(declareSequence("value", [1], {}).whenExhausted).toBe("throw");
    expect(declareSequence("value", [1], { whenExhausted: undefined }).whenExhausted).toBe("throw");
  });

  test.each(["throw", "cycle", "repeatLast"] as const)("keeps whenExhausted %s", (behavior) => {
    expect(declareSequence("value", [1], { whenExhausted: behavior }).whenExhausted).toBe(behavior);
  });

  test("freezes a copy of the array, not the values", () => {
    const item = { n: 1 };
    const values = [item];
    const declaration = declareSequence("value", values);
    values.push({ n: 2 });
    expect(declaration.values).toEqual([{ n: 1 }]);
    expect(declaration.values[0]).toBe(item);
    expect(Object.isFrozen(declaration)).toBe(true);
    expect(Object.isFrozen(declaration.values)).toBe(true);
    expect(Object.isFrozen(item)).toBe(false);
  });

  test("allows an empty sequence that throws", () => {
    expect(declareSequence("value", []).values).toEqual([]);
  });

  test.each(["cycle", "repeatLast"] as const)(
    "rejects an empty sequence with whenExhausted %s",
    (behavior) => {
      expect(() => declareSequence("nonce", [], { whenExhausted: behavior })).toThrow(
        new RangeError(`An empty nonce sequence can't use whenExhausted "${behavior}"`),
      );
    },
  );

  test("rejects values that are not an array", () => {
    expect(() => declareSequence("nonce", "abc" as unknown as string[])).toThrow(
      new TypeError("The nonce sequence must be an array"),
    );
  });

  test.each([null, 1, "cycle"])("rejects options %s", (options) => {
    expect(() => declareSequence("nonce", [1], options as unknown as ISequenceOptions)).toThrow(
      new TypeError("The nonce sequence options must be an object"),
    );
  });

  test("rejects an unknown whenExhausted", () => {
    const options = { whenExhausted: "loop" as SequenceExhaustionBehavior };
    expect(() => declareSequence("nonce", [1], options)).toThrow(
      new TypeError(
        'The nonce sequence option whenExhausted must be "throw", "cycle" or "repeatLast", not loop',
      ),
    );
  });
});

describe("createSequenceReader", () => {
  test('"throw" reads each value once, then throws on every read', () => {
    const reader = createSequenceReader("nonce", declareSequence("nonce", ["a", "b"]));
    expect([reader.readNext(), reader.readNext()]).toEqual(["a", "b"]);
    const error = new RangeError(`The nonce sequence has no value left after 2 calls${EXHAUSTED}`);
    expect(() => reader.readNext()).toThrow(error);
    expect(() => reader.readNext()).toThrow(error);
  });

  test('an empty "throw" sequence throws on the first read', () => {
    const reader = createSequenceReader("nonce", declareSequence("nonce", []));
    expect(() => reader.readNext()).toThrow(
      new RangeError(`The nonce sequence has no value left after 0 calls${EXHAUSTED}`),
    );
  });

  test('a single "throw" value is read once', () => {
    const reader = createSequenceReader("value", declareSequence("value", [7]));
    expect(reader.readNext()).toBe(7);
    expect(() => reader.readNext()).toThrow(RangeError);
  });

  test('"cycle" starts over from the first value', () => {
    expect(read(declareSequence("value", [1, 2, 3], { whenExhausted: "cycle" }), 7)).toEqual([
      1, 2, 3, 1, 2, 3, 1,
    ]);
  });

  test('"repeatLast" returns the last value itself forever', () => {
    const last = { n: 2 };
    const values = read(
      declareSequence("value", [{ n: 1 }, last], { whenExhausted: "repeatLast" }),
      4,
    );
    expect(values).toEqual([{ n: 1 }, last, last, last]);
    expect(values[3]).toBe(last);
  });

  test.each(["cycle", "repeatLast"] as const)(
    "a single value with %s is always returned",
    (behavior) => {
      const only = { n: 1 };
      const values = read(declareSequence("value", [only], { whenExhausted: behavior }), 3);
      expect(values).toEqual([only, only, only]);
      expect(values[2]).toBe(only);
    },
  );

  test("each reader keeps its own position", () => {
    const declaration = declareSequence("value", [1, 2]);
    const first = createSequenceReader("value", declaration);
    expect(first.readNext()).toBe(1);
    const second = createSequenceReader("value", declaration);
    expect([first.readNext(), second.readNext()]).toEqual([2, 1]);
  });

  test("checks a declaration it did not validate", () => {
    expect(() =>
      createSequenceReader("nonce", {
        values: [1],
        whenExhausted: "loop" as SequenceExhaustionBehavior,
      }),
    ).toThrow(TypeError);
    expect(() => createSequenceReader("nonce", { values: [], whenExhausted: "cycle" })).toThrow(
      new RangeError(`An empty nonce sequence can't use whenExhausted "cycle"`),
    );
  });
});
