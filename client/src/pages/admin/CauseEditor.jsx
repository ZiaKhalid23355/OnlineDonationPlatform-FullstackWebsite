import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Field from "../../components/Field.jsx";
import { BUNDLED_MEDIA } from "../../config.js";
import { api } from "../../lib/api.js";
import styles from "./Admin.module.css";

const CATEGORIES = ["Environment", "Health", "Education", "Community", "Emergency"];
const blank = { title: "", category: "Environment", summary: "", story: "", image: "/media/causes/plant-trees-1280.webp", video: "", goal: "", featured: false, isActive: true };

const toForm = (cause) =>
  cause
    ? { title: cause.title, category: cause.category, summary: cause.summary, story: cause.story, image: cause.image, video: cause.video ?? "", goal: String(cause.goal), featured: cause.featured, isActive: cause.isActive }
    : blank;

// Create or edit a cause, in a modal <dialog> (focus is trapped and Esc closes it)
export default function CauseEditor({ cause, open, onClose }) {
  const dialog = useRef(null);
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toForm(cause));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const save = useMutation({
    mutationFn: (body) =>
      cause ? api(`/admin/causes/${cause.id}`, { method: "PATCH", body }) : api("/admin/causes", { method: "POST", body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["causes"] });
      queryClient.invalidateQueries({ queryKey: ["cause"] });
      queryClient.invalidateQueries({ queryKey: ["impact"] });
      onClose();
    },
  });

  const submit = (e) => {
    e.preventDefault();
    save.mutate({ ...form, goal: Number(form.goal) });
  };
  const errors = save.error?.fields ?? {};
  const bundled = BUNDLED_MEDIA.map((slug) => `/media/causes/${slug}-1280.webp`);
  const customImage = !bundled.includes(form.image);

  return (
    <dialog ref={dialog} className={styles.dialog} onClose={onClose} aria-labelledby="editor-title">
      <form onSubmit={submit} noValidate className={styles.editor}>
        <div className={styles.editorHead}>
          <h2 id="editor-title">{cause ? `Edit ${cause.title}` : "New cause"}</h2>
          <button type="button" className="button button--small button--quiet" onClick={onClose}>Close</button>
        </div>

        <Field label="Title" value={form.title} onChange={set("title")} error={errors.title} />
        <div className={styles.twoCol}>
          <Field label="Area" as="select" value={form.category} onChange={set("category")} error={errors.category}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Field>
          <Field label="Goal (€)" type="number" min="100" step="1" inputMode="numeric" value={form.goal} onChange={set("goal")} error={errors.goal} />
        </div>
        <Field label="Summary" hint="One sentence for cause cards. Up to 160 characters." maxLength={160} value={form.summary} onChange={set("summary")} error={errors.summary} />
        <Field label="Story" hint="Shown on the cause page. Leave a blank line between paragraphs." as="textarea" rows={6} value={form.story} onChange={set("story")} error={errors.story} />

        <Field label="Photo" as="select" value={customImage ? "custom" : form.image} onChange={(e) => setForm((f) => ({ ...f, image: e.target.value === "custom" ? "https://" : e.target.value }))}>
          {BUNDLED_MEDIA.map((slug, i) => <option key={slug} value={bundled[i]}>{slug.replace(/-/g, " ")}</option>)}
          <option value="custom">Image link (https)</option>
        </Field>
        {customImage && <Field label="Image link" type="url" value={form.image} onChange={set("image")} error={errors.image} />}
        {!customImage && errors.image && <p className="field-error">{errors.image}</p>}
        <Field label="Video" hint="Optional. A /media/video/... path or an https link to an .mp4 file." value={form.video} onChange={set("video")} error={errors.video} />

        <div className={styles.checks}>
          <label className="check"><input type="checkbox" checked={form.featured} onChange={set("featured")} /> <span>Feature on the homepage</span></label>
          <label className="check"><input type="checkbox" checked={form.isActive} onChange={set("isActive")} /> <span>Visible on the site</span></label>
        </div>

        {save.isError && !Object.keys(errors).length && <p className="form-error" role="alert">{save.error.message}</p>}
        <div className={styles.editorActions}>
          <button type="submit" className="button button--primary" disabled={save.isPending}>
            {save.isPending ? "Saving" : cause ? "Save changes" : "Create cause"}
          </button>
          <button type="button" className="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}
