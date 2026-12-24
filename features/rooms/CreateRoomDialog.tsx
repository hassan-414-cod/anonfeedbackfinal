"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { Field } from "@/components/ui/Fields";
import { Modal } from "@/components/ui/Modal";
import { ROOM_TOPICS } from "@/lib/constants";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";
import { createRoom } from "@/services/rooms";

export default function CreateRoomDialog({ initialTopic, onClose }: { initialTopic?: string; onClose: () => void }) {
  const toast = useToast();
  const router = useRouter();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(initialTopic && ROOM_TOPICS.includes(initialTopic) ? initialTopic : ROOM_TOPICS[0]);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setError("The name needs at least 3 characters.");
    setError("");
    setBusy(true);
    try {
      const { id } = await createRoom({ name: name.trim(), topic, description: description.trim() });
      toast("Room created.", "success");
      router.push(`/rooms/${id}`);
    } catch (err) {
      setError(errorMessage(err, "Couldn't create the room. Try again."));
      setBusy(false);
    }
  };

  return (
    <Modal title="Create a room" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Room name">
          {(id) => <input id={id} data-autofocus maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="e.g. Landing page roast" />}
        </Field>
        <Field label="Topic">
          {(id) => (
            <select id={id} value={topic} onChange={(e) => setTopic(e.target.value)} className="field">
              {ROOM_TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
          )}
        </Field>
        <Field label="Description" note="(optional)">
          {(id) => <input id={id} maxLength={100} value={description} onChange={(e) => setDescription(e.target.value)} className="field" placeholder="What's this room for?" />}
        </Field>
        <Alert>{error}</Alert>
        <Button type="submit" size="lg" loading={busy} className="w-full">Create &amp; enter</Button>
      </form>
    </Modal>
  );
}
