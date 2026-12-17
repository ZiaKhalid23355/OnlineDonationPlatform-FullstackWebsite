import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Empty, ErrorState, Loading } from "../../components/States.jsx";
import { api } from "../../lib/api.js";
import { timeAgo } from "../../lib/format.js";
import { useAdmin } from "../../lib/queries.js";
import styles from "./Admin.module.css";

export default function Messages() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error, refetch } = useAdmin("messages");
  const mark = useMutation({
    mutationFn: ({ id, status }) => api(`/admin/messages/${id}`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });

  if (isPending) return <Loading />;
  if (isError) return <ErrorState error={error} retry={refetch} />;
  if (data.messages.length === 0) return <Empty title="No messages">Messages sent from the Contact page appear here.</Empty>;

  return (
    <ul className={styles.messages}>
      {data.messages.map((m) => (
        <li key={m.id} className={m.status === "new" ? styles.unread : undefined}>
          <div className={styles.messageHead}>
            <h2>{m.subject}</h2>
            <time className="muted" dateTime={m.createdAt}>{timeAgo(m.createdAt)}</time>
          </div>
          <p className={styles.sub}>From {m.name} ({m.email})</p>
          <p>{m.body}</p>
          <button
            type="button"
            className="button button--small"
            disabled={mark.isPending}
            onClick={() => mark.mutate({ id: m.id, status: m.status === "new" ? "read" : "new" })}
          >
            {m.status === "new" ? "Mark as read" : "Mark as unread"}
          </button>
        </li>
      ))}
    </ul>
  );
}
