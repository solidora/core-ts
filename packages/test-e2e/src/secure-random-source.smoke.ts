// The secure random source mark: the guard from the main entry, the marking from /internal.
import { isSecureRandomSource } from "@solidora/core";
import { markAsSecureRandomSource } from "@solidora/core/internal";

function check(condition: boolean, message: string): void {
  if (!condition) throw new Error(`smoke check failed: ${message}`);
}

const generateBytes = ({ length }: { length: number }): Uint8Array =>
  globalThis.crypto.getRandomValues(new Uint8Array(length));

check(!isSecureRandomSource({ generateBytes }), "an unmarked source is refused");
const source = markAsSecureRandomSource({ generateBytes });
check(isSecureRandomSource(source), "a marked source is accepted");
check(!isSecureRandomSource({ ...source }), "a copy drops the mark");
check(source.generateBytes({ length: 8 }).length === 8, "the marked source still draws bytes");
