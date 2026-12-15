import type { ZodError } from 'zod';

export function toSignupFieldErrors(error: ZodError, aliases: Record<string, string> = {}) {
  return error.issues.reduce<Record<string, string>>((errors, issue) => {
    const field = String(issue.path[0] ?? 'form');
    const key = aliases[field] ?? field;
    errors[key] ??= issue.message;
    return errors;
  }, {});
}
