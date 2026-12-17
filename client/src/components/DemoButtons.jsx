import { useNavigate } from "react-router";
import { homeFor, useAuth } from "../context/auth.js";
import styles from "./DemoButtons.module.css";

// One click into the shared demo accounts, so nobody has to sign up
export default function DemoButtons({ redirectTo }) {
  const { demo } = useAuth();
  const navigate = useNavigate();

  const enter = (role) =>
    demo.mutate(role, { onSuccess: ({ user }) => navigate(redirectTo ?? homeFor(user), { replace: true }) });

  return (
    <div className={styles.demo}>
      <p className={styles.title}>Just looking around?</p>
      <p className="muted">Try the demo accounts. No sign-up needed.</p>
      <div className={styles.buttons}>
        <button type="button" className="button button--small" disabled={demo.isPending} onClick={() => enter("donor")}>
          Try as a donor
        </button>
        <button type="button" className="button button--small" disabled={demo.isPending} onClick={() => enter("admin")}>
          Try as an admin
        </button>
      </div>
      {demo.isError && <p className="field-error">{demo.error.message}</p>}
    </div>
  );
}
