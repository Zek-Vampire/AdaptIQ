/**
 * Client-side form validation shared by the auth screens.
 *
 * These checks exist to give immediate feedback, not to enforce security.
 * The backend re-validates every field (Documents/11_Authentication_Authorization.docx).
 */

/**
 * Deliberately permissive: a valid address must contain a local part, an `@`,
 * a domain and a dot-separated suffix. The backend owns the authoritative
 * grammar and uniqueness check.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** Minimum password length advertised in the interface. */
export const MIN_PASSWORD_LENGTH = 8;

export interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
}

/**
 * The only rule the frontend enforces is the minimum length already used by the
 * registration form. No composition policy is invented here, because the
 * backend contract does not specify one.
 */
export function passwordRequirements(password: string): PasswordRequirement[] {
  return [
    {
      id: 'length',
      label: `At least ${MIN_PASSWORD_LENGTH} characters`,
      met: password.length >= MIN_PASSWORD_LENGTH,
    },
  ];
}

export function isPasswordValid(password: string): boolean {
  return passwordRequirements(password).every((requirement) => requirement.met);
}
