import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import DemoButtons from "../components/DemoButtons.jsx";
import Field from "../components/Field.jsx";
import { homeFor, useAuth } from "../context/auth.js";
import styles from "./Auth.module.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [form, setForm] = useState({ email: "", password: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    login.mutate(form, { onSuccess: ({ user }) => navigate(from ?? homeFor(user), { replace: true }) });
  };
  const errors = login.error?.fields ?? {};

  return (
    <div className={`page ${styles.page}`}>
      <div className={styles.intro}>
        <h1>Sign in</h1>
        <p className="muted measure">See every gift you've made in one place, and give faster next time.</p>
        <DemoButtons redirectTo={from} />
      </div>

      <form className={styles.form} onSubmit={submit} noValidate>
        <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Password" type="password" autoComplete="current-password" required value={form.password} onChange={set("password")} error={errors.password} />
        {login.isError && !Object.keys(errors).length && <p className="form-error" role="alert">{login.error.message}</p>}
        <button type="submit" className="button button--primary" disabled={login.isPending}>
          {login.isPending ? "Signing in" : "Sign in"}
        </button>
        <p className={styles.switch}>New here? <Link to="/register" state={{ from }}>Create an account</Link></p>
      </form>
    </div>
  );
}
