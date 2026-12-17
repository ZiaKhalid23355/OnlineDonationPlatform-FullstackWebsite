import { useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PRESET_AMOUNTS } from "../config.js";
import { useAuth } from "../context/auth.js";
import { api } from "../lib/api.js";
import { euros } from "../lib/format.js";
import { keys } from "../lib/queries.js";
import CauseProgress from "./CauseProgress.jsx";
import Field from "./Field.jsx";
import styles from "./DonatePanel.module.css";

export default function DonatePanel({ cause }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [preset, setPreset] = useState(25);
  const [custom, setCustom] = useState("");
  const [form, setForm] = useState({ donorName: "", email: "", isAnonymous: false, message: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const amount = custom !== "" ? Number(custom) : preset;
  const validAmount = Number.isFinite(amount) && amount >= 1;

  const donate = useMutation({
    mutationFn: (body) => api("/donations", { method: "POST", body }),
    onSuccess: ({ receipt, cause: updated }) => {
      // The new total shows everywhere without waiting for a refetch
      queryClient.setQueryData(keys.cause(cause.slug), (old) => old && { ...old, cause: updated });
      queryClient.invalidateQueries({ queryKey: ["causes"] });
      queryClient.invalidateQueries({ queryKey: keys.cause(cause.slug) });
      queryClient.invalidateQueries({ queryKey: keys.impact });
      queryClient.invalidateQueries({ queryKey: keys.mine });
      navigate(`/thank-you/${receipt.reference}`, { state: { receipt } });
    },
  });

  const submit = (e) => {
    e.preventDefault();
    donate.mutate({
      causeSlug: cause.slug,
      amount,
      donorName: form.donorName.trim() || undefined,
      email: form.email.trim() || undefined,
      isAnonymous: form.isAnonymous,
      message: form.message.trim() || undefined,
    });
  };

  const errors = donate.error?.fields ?? {};

  return (
    <form className={styles.panel} onSubmit={submit} noValidate aria-labelledby="donate-title">
      <h2 id="donate-title" className={styles.title}>Donate to {cause.title}</h2>
      <CauseProgress raised={cause.raised} goal={cause.goal} donationCount={cause.donationCount} size="large" />

      <fieldset className={styles.amounts}>
        <legend className="label">Amount</legend>
        <div className={styles.presets}>
          {PRESET_AMOUNTS.map((value) => (
            <label key={value} className={styles.preset}>
              <input
                type="radio"
                name="amount"
                value={value}
                checked={custom === "" && preset === value}
                onChange={() => { setPreset(value); setCustom(""); }}
              />
              <span>{euros(value)}</span>
            </label>
          ))}
        </div>
        <Field
          label="Or enter an amount (€)"
          type="number"
          inputMode="decimal"
          min="1"
          max="10000"
          step="0.01"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          error={errors.amount}
        />
      </fieldset>

      {!user && (
        <Field label="Your name" autoComplete="name" value={form.donorName} onChange={set("donorName")} error={errors.donorName} disabled={form.isAnonymous} />
      )}
      <Field
        label="Email for your receipt"
        hint="Optional. Never shown publicly."
        type="email"
        autoComplete="email"
        value={form.email}
        placeholder={user?.email}
        onChange={set("email")}
        error={errors.email}
      />
      <Field label="Message" hint="Optional. Shown with your gift." as="textarea" rows={3} maxLength={280} value={form.message} onChange={set("message")} error={errors.message} />

      <label className="check">
        <input type="checkbox" checked={form.isAnonymous} onChange={set("isAnonymous")} />
        <span>Give anonymously. Your name won't appear on the site.</span>
      </label>

      {donate.isError && !Object.keys(errors).length && <p className="form-error" role="alert">{donate.error.message}</p>}

      <button type="submit" className={`button button--primary ${styles.submit}`} disabled={!validAmount || donate.isPending}>
        {donate.isPending ? "Processing" : validAmount ? `Donate ${euros(amount)}` : "Donate"}
      </button>
      <p className={styles.note}>
        Demo checkout: no card details are asked for and nothing is charged. {user ? `This gift will be saved to your account, ${user.name}.` : "Sign in to keep a history of your gifts."}
      </p>
    </form>
  );
}
