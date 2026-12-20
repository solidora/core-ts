/** Draws random bytes from a cryptographically secure source. */
export interface ISecureRandomByteGenerator {
  /** Returns `length` bytes drawn from a cryptographically secure source. */
  generateBytes(options: { length: number }): Uint8Array;
}

/** The key of the mark that a native secure random source carries. */
const MARK = "solidora.secureSource";

/**
 * A native cryptographically secure byte source, such as the `secureRandomness` of a native
 * `@solidora/cryptography` provider. Deterministic byte sources don't carry the mark, so they
 * can't be passed where a secure source is required. Type a parameter with it where only real
 * secure bytes may come in, and guard it at runtime with `isSecureRandomSource()`.
 */
export interface ISecureRandomSource extends ISecureRandomByteGenerator {
  /** `true`: marks a native secure source. Never set it on a source that isn't one. */
  readonly "solidora.secureSource": true;
}

/** Tells whether `value` is a native secure source: it carries the mark and can draw bytes. */
export function isSecureRandomSource(value: unknown): value is ISecureRandomSource {
  const source = value as Partial<ISecureRandomSource> | null | undefined;
  return source?.[MARK] === true && typeof source.generateBytes === "function";
}

/**
 * Internal use only: for solidora packages, not part of the public API, may change in any
 * release. Marks `source` as a native secure source (read-only and non-enumerable, so a copy
 * of the object drops it) and returns the same object. Never call it on a source that isn't
 * backed by the platform's cryptographically secure generator.
 * @internal
 * @throws {TypeError} If `source` is frozen or sealed and not marked yet.
 */
export function markAsSecureRandomSource<T extends ISecureRandomByteGenerator>(
  source: T,
): T & ISecureRandomSource {
  return Object.defineProperty(source, MARK, { value: true }) as T & ISecureRandomSource;
}
