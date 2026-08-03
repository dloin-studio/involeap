import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Field, FormSection } from "@/components/site/form-fields";
import { ImageUpload } from "@/components/site/image-upload";
import { eventSchema, slugify, type EventInput } from "@/lib/submissions";

export const Route = createFileRoute("/submit/event")({
  head: () => ({
    meta: [
      { title: "Submit an Event — Involeap" },
      {
        name: "description",
        content:
          "Add your club's event, workshop or competition to Involeap. Fill in the details and our team publishes it after review.",
      },
      { property: "og:title", content: "Submit an Event — Involeap" },
      {
        property: "og:description",
        content: "Send your club event to Involeap in a few minutes.",
      },
    ],
  }),
  component: SubmitEvent,
});

const emptyEvent: EventInput = {
  title: "",
  slug: "",
  category: "",
  image_url: "",
  short_description: "",
  long_description: "",
  organizer: "",
  contact_email: "",
  start_at: "",
  duration: "",
  end_at: "",
  event_format: "In person",
  registration_url: "",
  status: "upcoming",
  languages: "",
};

function SubmitEvent() {
  const [form, setForm] = useState<EventInput>(emptyEvent);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof EventInput, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }) as EventInput);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = eventSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setSaving(true);
    const v = parsed.data;
    const { error } = await supabase.from("submissions").insert({
      submission_type: "event",
      title: v.title,
      slug: v.slug || slugify(v.title),
      category: v.category,
      image_url: v.image_url || null,
      image_path: imagePath,
      short_description: v.short_description,
      long_description: v.long_description,
      organizer: v.organizer,
      contact_email: v.contact_email,
      start_at: new Date(v.start_at).toISOString(),
      duration: v.duration || null,
      end_at: v.end_at ? new Date(v.end_at).toISOString() : null,
      event_format: v.event_format,
      registration_url: v.registration_url || null,
      status: v.status,
      languages: v.languages || null,
    });
    setSaving(false);
    if (error) {
      toast.error("We couldn't save your submission. Please try again.");
      return;
    }
    setDone(true);
    setForm(emptyEvent);
    setImagePath(null);
  }

  if (done) {
    return <SuccessCard onAgain={() => setDone(false)} />;
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <h1 className="mt-5 font-display text-3xl font-bold text-primary">Submit an event</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Fields marked with <span className="text-primary">*</span> are required. Everything else
        helps us publish a better listing.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-6" noValidate>
        <FormSection title="Basic event information">
          <Field label="Event name" required className="sm:col-span-2">
            <input
              className="field-control"
              value={form.title}
              maxLength={150}
              onChange={(e) => set("title", e.target.value)}
              placeholder="AI for Good Bootcamp 2026"
            />
            <FieldError message={errors["title"]} />
          </Field>
          <Field label="Slug" hint="Leave empty and we'll generate it from the name.">
            <input
              className="field-control"
              value={form.slug ?? ""}
              maxLength={150}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="ai-for-good-bootcamp-2026"
            />
            <FieldError message={errors["slug"]} />
          </Field>
          <Field label="Category" required>
            <input
              className="field-control"
              value={form.category}
              maxLength={80}
              onChange={(e) => set("category", e.target.value)}
              placeholder="Workshop, Conference, Hackathon…"
            />
            <FieldError message={errors["category"]} />
          </Field>
          <Field
            label="Event image"
            hint="Upload a square or 16:9 poster image, or a cover image for your event."
            className="sm:col-span-2"
          >
            <ImageUpload value={imagePath} onChange={setImagePath} />
          </Field>
          <Field
            label="Or paste an image link"
            hint="Optional — use this instead if your poster is already online."
            className="sm:col-span-2"
          >
            <input
              className="field-control"
              value={form.image_url ?? ""}
              maxLength={500}
              onChange={(e) => set("image_url", e.target.value)}
              placeholder="https://…"
            />
            <FieldError message={errors["image_url"]} />
          </Field>
          <Field
            label="Short description"
            required
            hint="One or two sentences shown on the event card."
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-20"
              value={form.short_description}
              maxLength={300}
              onChange={(e) => set("short_description", e.target.value)}
            />
            <FieldError message={errors["short_description"]} />
          </Field>
          <Field
            label="Long description"
            required
            hint="Full details: agenda, who it's for, what participants gain."
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-48"
              value={form.long_description}
              maxLength={8000}
              onChange={(e) => set("long_description", e.target.value)}
            />
            <FieldError message={errors["long_description"]} />
          </Field>
        </FormSection>

        <FormSection title="Organizer details">
          <Field label="Organizer club" required>
            <input
              className="field-control"
              value={form.organizer}
              maxLength={150}
              onChange={(e) => set("organizer", e.target.value)}
              placeholder="Enactus ENSA Marrakech"
            />
            <FieldError message={errors["organizer"]} />
          </Field>
          <Field label="Contact email" required hint="So we can reach you if something is missing.">
            <input
              className="field-control"
              type="email"
              value={form.contact_email}
              maxLength={255}
              onChange={(e) => set("contact_email", e.target.value)}
            />
            <FieldError message={errors["contact_email"]} />
          </Field>
        </FormSection>

        <FormSection title="Dates">
          <Field label="Date" required>
            <input
              className="field-control"
              type="date"
              value={form.start_at}
              onChange={(e) => set("start_at", e.target.value)}
            />
            <FieldError message={errors["start_at"]} />
          </Field>
          <Field label="Duration" hint="e.g. 3 hours, 2 days">
            <input
              className="field-control"
              value={form.duration ?? ""}
              maxLength={120}
              onChange={(e) => set("duration", e.target.value)}
            />
            <FieldError message={errors["duration"]} />
          </Field>
          <Field label="Ending date">
            <input
              className="field-control"
              type="date"
              value={form.end_at ?? ""}
              onChange={(e) => set("end_at", e.target.value)}
            />
            <FieldError message={errors["end_at"]} />
          </Field>
          <Field label="Event type" required>
            <select
              className="field-control"
              value={form.event_format}
              onChange={(e) => set("event_format", e.target.value)}
            >
              <option value="In person">In person</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </Field>
        </FormSection>

        <FormSection title="Registration, status & language">
          <Field label="Registration link" className="sm:col-span-2">
            <input
              className="field-control"
              value={form.registration_url ?? ""}
              maxLength={500}
              onChange={(e) => set("registration_url", e.target.value)}
              placeholder="https://…"
            />
            <FieldError message={errors["registration_url"]} />
          </Field>
          <Field label="Status" required>
            <select
              className="field-control"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
            >
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="ended">Ended</option>
            </select>
          </Field>
          <Field label="Language(s)" hint="e.g. English, French, Arabic">
            <input
              className="field-control"
              value={form.languages ?? ""}
              maxLength={200}
              onChange={(e) => set("languages", e.target.value)}
            />
            <FieldError message={errors["languages"]} />
          </Field>
        </FormSection>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? "Sending…" : "Send submission"}
          </button>
          <Link to="/" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

function FieldError({ message }: { message?: string | undefined }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs font-semibold text-destructive">{message}</p>;
}

function SuccessCard({ onAgain }: { onAgain: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <div className="surface-card p-10">
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
        <h1 className="mt-5 font-display text-2xl font-bold text-primary">Submission received</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Thank you! The Involeap team will review your event and publish it on the website. We'll
          email you if anything is missing.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" onClick={onAgain}>
            Submit another event
          </button>
          <Link to="/" className="btn-secondary">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}