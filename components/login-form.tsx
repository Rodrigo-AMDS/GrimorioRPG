"use client";

import { useFormStatus } from "react-dom";

type LoginFormProps = {
  action: (formData: FormData) => void | Promise<void>;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button className="button login-button" type="submit" disabled={pending} aria-disabled={pending}>
    {pending ? "ABRINDO O GRIMÓRIO…" : "ABRIR O GRIMÓRIO"} <span aria-hidden="true">→</span>
  </button>;
}

function PendingMessage() {
  const { pending } = useFormStatus();
  return pending ? <p className="login-progress" aria-live="polite">Autenticando e abrindo o arquivo…</p> : null;
}

export function LoginForm({ action }: LoginFormProps) {
  return <form action={action}>
    <label>Nome de usuário<input name="username" autoComplete="username" required /></label>
    <label>Senha<input name="password" type="password" autoComplete="current-password" required /></label>
    <SubmitButton />
    <PendingMessage />
  </form>;
}
