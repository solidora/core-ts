import { expectTypeOf, test } from "vite-plus/test";
import type { IRandomByteGenerator, ISecureRandomByteGenerator } from "../src/index.ts";

test("a secure byte generator is a random byte generator", () => {
  expectTypeOf<ISecureRandomByteGenerator>().toExtend<IRandomByteGenerator>();
});

test("any object with generateBytes fits a random byte generator", () => {
  const seeded = { generateBytes: ({ length }: { length: number }) => new Uint8Array(length) };
  expectTypeOf(seeded).toExtend<IRandomByteGenerator>();
  expectTypeOf<{ generate(): Uint8Array }>().not.toExtend<IRandomByteGenerator>();
});
