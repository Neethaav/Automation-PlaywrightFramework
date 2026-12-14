import { randomUUID } from 'node:crypto';

export class PlaywrightUtil {
  static createUniqueId(): string {
    return randomUUID();
  }

  static addUniqueSuffixToEmail(email: string, suffix: string): string {
    const atIndex = email.lastIndexOf('@');
    if (atIndex <= 0 || atIndex === email.length - 1) {
      throw new Error(`Cannot add a unique suffix to invalid email address "${email}".`);
    }

    return `${email.slice(0, atIndex)}-${suffix}${email.slice(atIndex)}`;
  }
}
