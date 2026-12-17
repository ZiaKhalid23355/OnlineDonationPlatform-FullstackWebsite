// Shared accounts for the public demo (used by the one-click demo buttons).
export const DEMO_ACCOUNTS = {
  donor: { name: "Demo Donor", email: "donor@demo.com", role: "donor" },
  admin: { name: "Demo Admin", email: "admin@demo.com", role: "admin" },
};

export const DEMO_EMAILS = Object.values(DEMO_ACCOUNTS).map((a) => a.email);
