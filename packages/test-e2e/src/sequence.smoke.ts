// The sequence readers, from the package's main entry.
import { createSequenceReader, declareSequence } from "@solidora/core";

function check(condition: boolean, message: string): void {
  if (!condition) throw new Error(`smoke check failed: ${message}`);
}

function readAll(whenExhausted: "throw" | "cycle" | "repeatLast", count: number): unknown[] {
  const reader = createSequenceReader("value", declareSequence("value", [1, 2], { whenExhausted }));
  return Array.from({ length: count }, () => reader.readNext());
}

check(readAll("cycle", 5).join() === "1,2,1,2,1", "cycle");
check(readAll("repeatLast", 4).join() === "1,2,2,2", "repeatLast");

let thrown: unknown;
try {
  readAll("throw", 3);
} catch (error) {
  thrown = error;
}
check(thrown instanceof RangeError, `throw: expected a RangeError, got ${String(thrown)}`);
