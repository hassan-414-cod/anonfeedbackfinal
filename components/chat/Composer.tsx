"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { errorMessage } from "@/lib/format";
import { useToast } from "@/lib/toast-context";

/** Text box and send button. Enter sends, Shift+Enter starts a new line. The text stays if sending fails. */
export default function Composer({ onSend, placeholder, maxLength, initial = "" }: { onSend: (text: string) => Promise<unknown>; placeholder: string; maxLength: number; initial?: string }) {
  const toast = useToast();
  const box = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(initial);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (initial) setText((t) => t || initial);
  }, [initial]);

  // Grows with the text, up to about six lines.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, 160)}px`;
  }, [text]);

  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await onSend(text.trim());
      setText("");
    } catch (e) {
      toast(errorMessage(e, "Message not sent."), "error");
    } finally {
      setSending(false);
      box.current?.focus();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="p-3 sm:p-4 border-t border-line flex items-end gap-2"
    >
      <textarea
        ref={box}
        rows={1}
        value={text}
        maxLength={maxLength}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
          e.preventDefault();
          send();
        }}
        className="field resize-none placeholder:whitespace-nowrap py-2.5"
        placeholder={placeholder}
        aria-label="Message"
      />
      <Button type="submit" loading={sending} disabled={!text.trim()} className="h-11 w-11 p-0 shrink-0" aria-label="Send">
        {!sending && <Send className="w-4 h-4" />}
      </Button>
    </form>
  );
}
