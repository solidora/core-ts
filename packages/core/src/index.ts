/**
 * Shared building blocks of the solidora providers: declared sequences and their readers, with
 * the same `whenExhausted` options and error texts in every provider, the random byte generator
 * types, and the secure random source mark that tells native secure bytes apart from
 * deterministic ones.
 * @module
 */
export { createSequenceReader, declareSequence } from "./sequence.ts";
export type {
  ISequenceDeclaration,
  ISequenceOptions,
  ISequenceReader,
  SequenceExhaustionBehavior,
} from "./sequence.ts";
export { isSecureRandomSource } from "./secure-random-source.ts";
export type { ISecureRandomSource } from "./secure-random-source.ts";
export type { IRandomByteGenerator, ISecureRandomByteGenerator } from "./random-byte-generator.ts";
