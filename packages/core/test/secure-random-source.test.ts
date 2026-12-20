import { describe, expect, expectTypeOf, test } from "vite-plus/test";
import {
  isSecureRandomSource,
  type ISecureRandomByteGenerator,
  type ISecureRandomSource,
} from "../src/index.ts";
import { markAsSecureRandomSource } from "../src/internal.ts";

const MARK = "solidora.secureSource";

const generator = (): ISecureRandomByteGenerator => ({
  generateBytes: ({ length }) => new Uint8Array(length),
});

describe("markAsSecureRandomSource", () => {
  test("marks the same object and types it as a secure source", () => {
    const source = generator();
    const marked = markAsSecureRandomSource(source);
    expect(marked).toBe(source);
    expect(marked[MARK]).toBe(true);
    expectTypeOf(marked).toExtend<ISecureRandomSource>();
    expect(isSecureRandomSource(marked)).toBe(true);
  });

  test("keeps the source's own type", () => {
    class Bytes implements ISecureRandomByteGenerator {
      readonly label = "bytes";
      generateBytes({ length }: { length: number }): Uint8Array {
        return new Uint8Array(length);
      }
    }
    const marked = markAsSecureRandomSource(new Bytes());
    expectTypeOf(marked).toEqualTypeOf<Bytes & ISecureRandomSource>();
    expect(marked.label).toBe("bytes");
  });

  test("sets a read-only, non-enumerable mark that a copy drops", () => {
    const marked = markAsSecureRandomSource(generator());
    expect(Object.getOwnPropertyDescriptor(marked, MARK)).toEqual({
      value: true,
      writable: false,
      enumerable: false,
      configurable: false,
    });
    expect(() => {
      (marked as { [MARK]: boolean })[MARK] = false;
    }).toThrow(TypeError);
    expect(isSecureRandomSource({ ...marked })).toBe(false);
  });

  test("marks a source twice without throwing", () => {
    const marked = markAsSecureRandomSource(generator());
    expect(markAsSecureRandomSource(marked)).toBe(marked);
  });

  test("throws on a frozen source", () => {
    expect(() => markAsSecureRandomSource(Object.freeze(generator()))).toThrow(TypeError);
  });

  test("takes only byte generators", () => {
    // @ts-expect-error a Math.random function is not a byte generator
    expect(() => markAsSecureRandomSource(Math.random)).not.toThrow();
  });
});

describe("isSecureRandomSource", () => {
  const generateBytes = ({ length }: { length: number }) => new Uint8Array(length);

  test("accepts a marked byte generator", () => {
    expect(isSecureRandomSource({ generateBytes, [MARK]: true })).toBe(true);
  });

  test.each([
    ["an unmarked byte generator, like deterministic bytes", { generateBytes }],
    ["a mark other than true", { generateBytes, [MARK]: "yes" }],
    ["a marked object that can't draw bytes", { [MARK]: true }],
    ["a marked object whose generateBytes isn't a function", { generateBytes: 1, [MARK]: true }],
    ["undefined", undefined],
    ["null", null],
    ["a number", 1],
  ])("refuses %s", (_, value) => {
    expect(isSecureRandomSource(value)).toBe(false);
  });

  test("narrows to a secure source", () => {
    const value: unknown = { generateBytes, [MARK]: true };
    if (isSecureRandomSource(value)) expectTypeOf(value).toEqualTypeOf<ISecureRandomSource>();
  });

  test("an unmarked generator doesn't type-check as a secure source", () => {
    const needsSecure = (source: ISecureRandomSource) => source;
    // @ts-expect-error the generator lacks the native secure source mark
    expect(needsSecure(generator())).toBeDefined();
  });
});
