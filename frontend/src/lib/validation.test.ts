import { describe, expect, it } from 'vitest';

import { isPasswordValid, isValidEmail, MIN_PASSWORD_LENGTH, passwordRequirements } from './validation';

describe('isValidEmail', () => {
  it.each(['learner@example.com', 'a.b+tag@sub.domain.co.uk', '  spaced@example.com  '])(
    'accepts %s',
    (value) => {
      expect(isValidEmail(value)).toBe(true);
    },
  );

  it.each(['', 'no-at-sign.example.com', 'missing-domain@', 'missing-suffix@example', 'two words@example.com'])(
    'rejects %s',
    (value) => {
      expect(isValidEmail(value)).toBe(false);
    },
  );
});

describe('password requirements', () => {
  it('enforces exactly the advertised minimum length and nothing more', () => {
    expect(isPasswordValid('a'.repeat(MIN_PASSWORD_LENGTH - 1))).toBe(false);
    expect(isPasswordValid('a'.repeat(MIN_PASSWORD_LENGTH))).toBe(true);
    expect(isPasswordValid('lowercase only')).toBe(true);
  });

  it('reports requirement state as a list the form can render', () => {
    const [requirement] = passwordRequirements('short');
    expect(requirement).toMatchObject({ id: 'length', met: false });
    expect(passwordRequirements('long enough password')[0].met).toBe(true);
  });
});
