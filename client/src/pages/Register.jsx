import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import DemoButtons from "../components/DemoButtons.jsx";
import Field from "../components/Field.jsx";
import { useAuth } from "../context/auth.js";
import styles from "./Auth.module.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    register.mutate(form, { onSuccess: () => navigate(from ?? "/my-donations", { replace: true }) });
  };
  const errors = register.error?.fields ?? {};

  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.intro}>
        <h1>Create an account</h1>
        <p className="muted measure">
          An account keeps a history of your gifts. You can still give as a guest without one.
        </p>
        <DemoButtons redirectTo={from} />
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <Field label="Name" autoComplete="name" required value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={errors.email} />
        <Field
          label="Password"
          hint="At least 8 characters."
          type="password"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={set("password")}
          error={errors.password}
        />
        {register.isError && !Object.keys(errors).length && <p className="form-error" role="alert">{register.error.message}</p>}
        <button type="submit" className="button button--primary" disabled={register.isPending}>
          {register.isPending ? "Creating account" : "Create account"}
        </button>
        <p className={styles.switch}>Already have an account? <Link to="/login" state={{ from }}>Sign in</Link></p>
      </form>
    </div>
  );
}
