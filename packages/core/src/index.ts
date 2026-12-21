/**
 * Shared building blocks of the solidora providers: declared sequences and their readers, with
 * the same `whenExhausted` options and error texts in every provider, and the random byte
 * generator types.
 * @module
 */
export { createSequenceReader, declareSequence } from "./sequence.ts";
export type {
  ISequenceDeclaration,
  ISequenceOptions,
  ISequenceReader,
  SequenceExhaustionBehavior,
} from "./sequence.ts";
export type { IRandomByteGenerator, ISecureRandomByteGenerator } from "./random-byte-generator.ts";
