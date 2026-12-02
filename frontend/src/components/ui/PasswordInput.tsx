import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';

import { Input } from './Input';
import type { InputProps } from './Input';

export type PasswordInputProps = Omit<InputProps, 'type'>;

/**
 * Password field with an accessible show/hide control.
 *
 * The toggle is always rendered, so switching the input between `password` and
 * `text` never changes the field's height or the position of its content. Its
 * label states the action that will be performed and names the field, e.g.
 * "Show password" / "Hide password" or "Show confirm password".
 */
export function PasswordInput({ id, label, ...props }: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = useState(false);

  const fieldName = label ? label.toLowerCase() : 'password';
  const toggleLabel = visible ? `Hide ${fieldName}` : `Show ${fieldName}`;

  return (
    <Input
      {...props}
      id={inputId}
      label={label}
      type={visible ? 'text' : 'password'}
      trailingAction={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={toggleLabel}
          aria-pressed={visible}
          aria-controls={inputId}
          title={toggleLabel}
          className="flex size-11 items-center justify-center rounded-sm text-muted transition-colors duration-150 ease-standard hover:text-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-void"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="size-4" />
          ) : (
            <Eye aria-hidden="true" className="size-4" />
          )}
        </button>
      }
    />
  );
}
