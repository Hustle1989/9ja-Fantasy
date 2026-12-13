/** What a form's Server Action returns to the page: a message, and maybe a next step. */
export type ActionState = {
  ok: boolean;
  message: string;
  link?: { href: string; label: string };
} | null;
