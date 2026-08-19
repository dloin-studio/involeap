import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Field, FieldError } from "@/components/site/form-fields";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Team Sign In — Involeap Submissions" },
      {
        name: "description",
        content: "Sign in to review event and opportunity submissions sent by clubs to Involeap.",
      },
      { property: "og:title", content: "Team Sign In — Involeap Submissions" },
      { property: "og:description", content: "Involeap team access to the submissions inbox." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || password.length < 6) {
      setError("Enter your email and a password of at least 6 characters.");
      return;
    }
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError("Wrong email or password.");
      return;
    }
    navigate({ to: "/admin" });
  }

  return (
    <div className="mx-auto max-w-md px-5 py-20">
      <div className="surface-card p-8">
        <h1 className="font-display text-2xl font-bold text-primary">Involeap team access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only Involeap admins can open the submissions inbox.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4" noValidate>
          <Field label="Email" required>
            <input
              className="field-control"
              type="email"
              value={email}
              maxLength={255}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" required>
            <input
              className="field-control"
              type="password"
              value={password}
              maxLength={72}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <FieldError message={error} />
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Please wait…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}