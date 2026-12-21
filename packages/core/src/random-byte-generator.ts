/**
 * Draws random bytes. Deterministic sources fit too: a seeded stream, or the `secureRandomness`
 * of a deterministic `@solidora/cryptography` provider. Type a parameter with it where any byte
 * source may come in, such as the source that drives a deterministic provider.
 */
export interface IRandomByteGenerator {
  /** Returns `length` bytes. */
  generateBytes(options: { length: number }): Uint8Array;
}

/**
 * Draws random bytes from a cryptographically secure source. It has the same shape as
 * `IRandomByteGenerator`, so TypeScript can't tell them apart: the name states the intent.
 */
export interface ISecureRandomByteGenerator extends IRandomByteGenerator {
  /** Returns `length` bytes drawn from a cryptographically secure source. */
  generateBytes(options: { length: number }): Uint8Array;
}
