import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CauseProgress from "../../components/CauseProgress.jsx";
import { ErrorState, Loading } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { imageSet } from "../../lib/format.js";
import { useAdmin } from "../../lib/queries.js";
import CauseEditor from "./CauseEditor.jsx";
import styles from "./Admin.module.css";

export default function AdminCauses() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error, refetch } = useAdmin("causes");
  const [editing, setEditing] = useState(null); // null: closed, "new", or a cause
  const [confirming, setConfirming] = useState(null);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin"] });
    queryClient.invalidateQueries({ queryKey: ["causes"] });
    queryClient.invalidateQueries({ queryKey: ["cause"] });
  };
  const remove = useMutation({ mutationFn: (id) => api(`/admin/causes/${id}`, { method: "DELETE" }), onSuccess: () => { setConfirming(null); refresh(); } });
  const restore = useMutation({ mutationFn: (id) => api(`/admin/causes/${id}`, { method: "PATCH", body: { isActive: true } }), onSuccess: refresh });

  if (isPending) return <Loading />;
  if (isError) return <ErrorState error={error} retry={refetch} />;

  return (
    <div className={styles.section}>
      <div className={styles.blockHead}>
        <p className="muted">{data.causes.length} causes. Archived causes keep their donation history but are hidden from the site.</p>
        <button type="button" className="button button--primary button--small" onClick={() => setEditing("new")}>New cause</button>
      </div>

      <ul className={styles.causeList}>
        {data.causes.map((cause) => (
          <li key={cause.id} className={cause.isActive ? undefined : styles.archived}>
            <img {...imageSet(cause.image)} sizes="4.5rem" alt="" className={styles.thumb} loading="lazy" />
            <div className={styles.causeInfo}>
              <p className={styles.strong}>
                {cause.isActive ? <Link to={`/causes/${cause.slug}`}>{cause.title}</Link> : cause.title}
              </p>
              <p className={styles.sub}>
                {[cause.category, cause.featured && "Featured", !cause.isActive && "Archived"].filter(Boolean).join(", ")}
              </p>
            </div>
            <div className={styles.causeProgress}>
              <CauseProgress raised={cause.raised} goal={cause.goal} />
            </div>
            <div className={styles.rowActions}>
              {confirming === cause.id ? (
                <>
                  <span className={styles.confirmText}>{cause.donationCount ? "Archive it?" : "Delete it?"}</span>
                  <button type="button" className="button button--small button--danger" disabled={remove.isPending} onClick={() => remove.mutate(cause.id)}>
                    {cause.donationCount ? "Archive" : "Delete"}
                  </button>
                  <button type="button" className="button button--small button--quiet" onClick={() => setConfirming(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <button type="button" className="button button--small" onClick={() => setEditing(cause)}>Edit</button>
                  {cause.isActive ? (
                    <button type="button" className="button button--small button--quiet" onClick={() => setConfirming(cause.id)}>
                      {cause.donationCount ? "Archive" : "Delete"}
                    </button>
                  ) : (
                    <button type="button" className="button button--small button--quiet" disabled={restore.isPending} onClick={() => restore.mutate(cause.id)}>Restore</button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <CauseEditor key={editing === "new" ? "new" : editing.id} cause={editing === "new" ? null : editing} open onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
