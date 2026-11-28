import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/validation";

/** The message under a field. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} role="alert" className="text-alert text-xs mt-1.5">
      {message}
    </p>
  );
}

/** Always visible under a new password; each rule turns green once met. */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs" aria-label="Password rules">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        const Icon = met ? Check : Circle;
        return (
          <li key={rule.label} data-met={met} className={`flex items-center gap-1.5 ${met ? "text-acid font-bold" : "text-fog"}`}>
            <Icon className={met ? "w-3.5 h-3.5" : "w-2 h-2 mx-[3px]"} aria-hidden />
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
