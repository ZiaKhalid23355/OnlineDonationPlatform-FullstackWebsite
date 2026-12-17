import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Field from "../components/Field.jsx";
import { api } from "../lib/api.js";
import styles from "./Contact.module.css";

const EMPTY = { name: "", email: "", subject: "", body: "" };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const send = useMutation({ mutationFn: (body) => api("/messages", { method: "POST", body }), onSuccess: () => setForm(EMPTY) });

  const submit = (e) => {
    e.preventDefault();
    send.mutate(form);
  };
  const errors = send.error?.fields ?? {};

  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.intro}>
        <h1>Contact us</h1>
        <p className="muted measure">
          Questions about a cause, volunteering or partnering with us? Send a message and the team will reply by email.
        </p>
        <img src="/media/site/contact-1280.webp" alt="" className={styles.photo} loading="lazy" />
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        {send.isSuccess && (
          <p className={styles.sent} role="status">Message sent. {send.data.message.replace("Thanks for getting in touch. ", "")}</p>
        )}
        <Field label="Name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Subject" value={form.subject} onChange={set("subject")} error={errors.subject} />
        <Field label="Message" as="textarea" rows={6} maxLength={2000} value={form.body} onChange={set("body")} error={errors.body} />
        <p className={styles.note}>
          This is a public demo: messages are visible in the shared admin account (with emails partly hidden) and are deleted
          every day. Please don't include anything private.
        </p>
        {send.isError && !Object.keys(errors).length && <p className="form-error" role="alert">{send.error.message}</p>}
        <button type="submit" className="button button--primary" disabled={send.isPending}>
          {send.isPending ? "Sending" : "Send message"}
        </button>
      </form>
    </div>
  );
}
