// Money is stored as whole cents (integers) to avoid floating-point rounding
// errors, e.g. 0.1 + 0.2 !== 0.3. The API accepts and returns euros.
export const toCents = (euros) => Math.round(euros * 100);
export const toEuros = (cents) => cents / 100;

export const MIN_DONATION_EUR = 1;
export const MAX_DONATION_EUR = 10_000;
