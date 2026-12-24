"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { CATEGORIES, DESCRIPTION_MAX, TITLE_MAX } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { updateProject } from "@/services/projects";
import type { Project } from "@/types";

/** Title, description and field of my own project. */
export default function EditProjectDialog({ project, onSaved, onClose }: { project: Project; onSaved: (changes: Partial<Project>) => void; onClose: () => void }) {
  const toast = useToast();
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description || "");
  const [category, setCategory] = useState(project.category || "Other");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Give your project a title.");
    const changes = { title: title.trim(), description: description.trim(), category };
    setBusy(true);
    setError("");
    try {
      await updateProject(project.id, changes);
      onSaved(changes);
      toast("Project updated.", "success");
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Couldn't save your changes."));
      setBusy(false);
    }
  };

  // Projects from before the current list of fields keep theirs until it is changed.
  const fields = CATEGORIES.includes(category) ? CATEGORIES : [category, ...CATEGORIES];
  return (
    <Modal title="Edit project" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Title">
          {(id) => <input id={id} data-autofocus maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} className="field" />}
        </Field>
        <Field label="Description">
          {(id) => <textarea id={id} rows={5} maxLength={DESCRIPTION_MAX} value={description} onChange={(e) => setDescription(e.target.value)} className="field" />}
        </Field>
        <Field label="Field">
          {(id) => (
            <select id={id} value={category} onChange={(e) => setCategory(e.target.value)} className="field">
              {fields.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </Field>
        <Alert>{error}</Alert>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}
