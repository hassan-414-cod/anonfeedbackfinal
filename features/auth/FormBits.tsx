/** The message under a field. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} role="alert" className="text-alert text-xs mt-1.5">
      {message}
    </p>
  );
}
