import crypto from "node:crypto";

// Receipt reference like "DEMO-7K3Q9X2M": 8 characters from an alphabet
// without look-alikes (no 0/O, 1/I/L), from a cryptographic random source.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function makeReference() {
  const bytes = crypto.randomBytes(8);
  return "DEMO-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}
