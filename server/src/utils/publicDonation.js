import { toEuros } from "./money.js";

// What anyone may see about a donation: no email, no user id, and no name
// when the donor chose to give anonymously.
export function publicDonation(donation, cause) {
  return {
    id: donation._id.toString(),
    donorName: donation.isAnonymous ? "Anonymous" : donation.donorName,
    amount: toEuros(donation.amountCents),
    message: donation.message || undefined,
    createdAt: donation.createdAt,
    ...(cause && { cause: { slug: cause.slug, title: cause.title } }),
  };
}

// "zia.khalid@gmail.com" -> "z***@gmail.com"
export function maskEmail(email) {
  if (!email) return email;
  const [local, domain] = email.split("@");
  return `${local[0]}***@${domain}`;
}
