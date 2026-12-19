/** What a sequence does once each of its values was read. */
export type SequenceExhaustionBehavior = "throw" | "cycle" | "repeatLast";

/** Options of a declared sequence. */
export interface ISequenceOptions {
  /**
   * What happens after the last value: `"throw"` (default) throws a `RangeError`, `"cycle"`
   * starts again from the first value, `"repeatLast"` returns the last value forever.
   */
  readonly whenExhausted?: SequenceExhaustionBehavior;
}

/** A validated sequence: frozen, plain data that any number of readers can share. */
export interface ISequenceDeclaration<T> {
  /** The values, in reading order. */
  readonly values: readonly T[];
  /** What a reader does once each value was read. */
  readonly whenExhausted: SequenceExhaustionBehavior;
}

/** Hands out a sequence's values, one per read. */
export interface ISequenceReader<T> {
  /**
   * Returns the next value. Once each value was read, `"repeatLast"` returns the last value
   * itself again, so a caller can tell a repeat by identity.
   * @throws {RangeError} On a read past the last value when `whenExhausted` is `"throw"`.
   */
  readNext(): T;
}

const BEHAVIORS: readonly unknown[] = [
  "throw",
  "cycle",
  "repeatLast",
] satisfies SequenceExhaustionBehavior[];

function isBehavior(value: unknown): value is SequenceExhaustionBehavior {
  return BEHAVIORS.includes(value);
}

function exhausted(roleName: string, length: number): RangeError {
  return new RangeError(
    `The ${roleName} sequence has no value left after ${length} calls; ` +
      'pass { whenExhausted: "cycle" } or { whenExhausted: "repeatLast" } to keep going',
  );
}

/**
 * @throws {TypeError} If `whenExhausted` is not a sequence exhaustion behavior.
 * @throws {RangeError} If `length` is 0 and `whenExhausted` is not `"throw"`.
 */
function assertBehavior(
  roleName: string,
  length: number,
  whenExhausted: unknown,
): asserts whenExhausted is SequenceExhaustionBehavior {
  if (!isBehavior(whenExhausted)) {
    throw new TypeError(
      `The ${roleName} sequence option whenExhausted must be "throw", "cycle" or "repeatLast", ` +
        `not ${String(whenExhausted)}`,
    );
  }
  if (length === 0 && whenExhausted !== "throw") {
    throw new RangeError(
      `An empty ${roleName} sequence can't use whenExhausted "${whenExhausted}"`,
    );
  }
}

/** Throws on the read after the last value. */
class ThrowOnExhaustionSequenceReader<T> implements ISequenceReader<T> {
  readonly #roleName: string;
  readonly #values: readonly T[];
  #index = 0;

  constructor(roleName: string, values: readonly T[]) {
    this.#roleName = roleName;
    this.#values = values;
  }

  readNext(): T {
    if (this.#index < this.#values.length) return this.#values[this.#index++];
    throw exhausted(this.#roleName, this.#values.length);
  }
}

/** Starts over from the first value once each value was read. */
class CycleOnExhaustionSequenceReader<T> implements ISequenceReader<T> {
  readonly #values: readonly T[];
  #index = 0;

  constructor(values: readonly T[]) {
    this.#values = values;
  }

  readNext(): T {
    const value = this.#values[this.#index];
    this.#index = this.#index < this.#values.length - 1 ? this.#index + 1 : 0;
    return value;
  }
}

/** Keeps returning the last value once each value was read. */
class RepeatLastOnExhaustionSequenceReader<T> implements ISequenceReader<T> {
  readonly #values: readonly T[];
  #index = 0;

  constructor(values: readonly T[]) {
    this.#values = values;
  }

  readNext(): T {
    const value = this.#values[this.#index];
    if (this.#index < this.#values.length - 1) this.#index++;
    return value;
  }
}

/** One value that cycles or repeats: needs no position at all. */
class SingleValueSequenceReader<T> implements ISequenceReader<T> {
  readonly #value: T;

  constructor(value: T) {
    this.#value = value;
  }

  readNext(): T {
    return this.#value;
  }
}

/**
 * The `whenExhausted` of `options`, `"throw"` when not given; not validated yet.
 * @throws {TypeError} If `options` is neither `undefined` nor an object.
 */
function readWhenExhausted(roleName: string, options: ISequenceOptions | undefined): unknown {
  if (options === undefined) return "throw";
  if (typeof options !== "object" || options === null) {
    throw new TypeError(`The ${roleName} sequence options must be an object`);
  }
  return options.whenExhausted ?? "throw";
}

/**
 * Validates a sequence, as a `with<Role>Sequence()` builder method receives it, and freezes a
 * copy of its array: changing the array afterwards changes nothing. The values themselves are
 * not copied.
 * @param roleName What the sequence declares, named in error texts, e.g. `"nonce"`.
 * @throws {TypeError} If `values` is not an array, `options` is not an object or
 *   `whenExhausted` is not a sequence exhaustion behavior.
 * @throws {RangeError} If `values` is empty and `whenExhausted` is `"cycle"` or `"repeatLast"`.
 */
export function declareSequence<T>(
  roleName: string,
  values: readonly T[],
  options?: ISequenceOptions,
): ISequenceDeclaration<T> {
  if (!Array.isArray(values)) throw new TypeError(`The ${roleName} sequence must be an array`);
  const whenExhausted = readWhenExhausted(roleName, options);
  assertBehavior(roleName, values.length, whenExhausted);
  return Object.freeze({ values: Object.freeze([...values]), whenExhausted });
}

/**
 * Creates a reader at the first value of `declaration`. The reader kind is chosen here, once,
 * so reads never check `whenExhausted` again. Each reader keeps its own position.
 * @param roleName What the sequence declares, named in error texts, e.g. `"nonce"`.
 * @throws {TypeError} If `whenExhausted` is not a sequence exhaustion behavior.
 * @throws {RangeError} If `values` is empty and `whenExhausted` is `"cycle"` or `"repeatLast"`.
 */
export function createSequenceReader<T>(
  roleName: string,
  declaration: ISequenceDeclaration<T>,
): ISequenceReader<T> {
  const { values, whenExhausted } = declaration;
  assertBehavior(roleName, values.length, whenExhausted);
  if (whenExhausted === "throw") return new ThrowOnExhaustionSequenceReader(roleName, values);
  if (values.length === 1) return new SingleValueSequenceReader(values[0]);
  return whenExhausted === "cycle"
    ? new CycleOnExhaustionSequenceReader(values)
    : new RepeatLastOnExhaustionSequenceReader(values);
}
