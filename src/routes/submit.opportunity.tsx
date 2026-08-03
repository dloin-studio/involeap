import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Field, FormSection, FieldError } from "@/components/site/form-fields";
import { ImageUpload } from "@/components/site/image-upload";
import { opportunitySchema, slugify, type OpportunityInput } from "@/lib/submissions";

export const Route = createFileRoute("/submit/opportunity")({
  head: () => ({
    meta: [
      { title: "Submit an Opportunity — Involeap" },
      {
        name: "description",
        content:
          "Add a scholarship, exchange program, fellowship or internship to Involeap so students across the region can apply.",
      },
      { property: "og:title", content: "Submit an Opportunity — Involeap" },
      {
        property: "og:description",
        content: "Share a scholarship, program or internship with students on Involeap.",
      },
    ],
  }),
  component: SubmitOpportunity,
});

const emptyOpportunity: OpportunityInput = {
  title: "",
  slug: "",
  category: "",
  image_url: "",
  short_description: "",
  long_description: "",
  organizer: "",
  contact_email: "",
  eligible_countries: "",
  application_open_date: "",
  application_deadline: "",
  registration_url: "",
  event_format: "Online",
  application_status: "open",
  languages: "",
};

const LONG_TEMPLATE = `Full Description
…

Key Dates
- Application start date:
- Application deadline:

Eligibility
- …

Financial Aid
- …

Benefits
- …

How to Apply
1. …`;

function SubmitOpportunity() {
  const [form, setForm] = useState<OpportunityInput>(emptyOpportunity);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof OpportunityInput, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }) as OpportunityInput);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = opportunitySchema.safeParse(form);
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
      submission_type: "opportunity",
      title: v.title,
      slug: v.slug || slugify(v.title),
      category: v.category,
      image_url: v.image_url || null,
      image_path: imagePath,
      short_description: v.short_description,
      long_description: v.long_description,
      organizer: v.organizer,
      contact_email: v.contact_email,
      eligible_countries: v.eligible_countries || null,
      application_open_date: v.application_open_date || null,
      application_deadline: v.application_deadline,
      registration_url: v.registration_url,
      event_format: v.event_format,
      application_status: v.application_status,
      status: "upcoming",
      languages: v.languages || null,
    });
    setSaving(false);
    if (error) {
      toast.error("We couldn't save your submission. Please try again.");
      return;
    }
    setDone(true);
    setForm(emptyOpportunity);
    setImagePath(null);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="surface-card p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h1 className="mt-5 font-display text-2xl font-bold text-primary">Submission received</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Thank you! The Involeap team will review this opportunity and publish it on the website.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => setDone(false)}>
              Submit another opportunity
            </button>
            <Link to="/" className="btn-secondary">
              Back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>
      <h1 className="mt-5 font-display text-3xl font-bold text-primary">Submit an opportunity</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        For scholarships, exchange programs, fellowships and internships that students apply to.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-6" noValidate>
        <FormSection title="Basic information">
          <Field label="Title" required className="sm:col-span-2">
            <input
              className="field-control"
              value={form.title}
              maxLength={200}
              onChange={(e) => set("title", e.target.value)}
              placeholder="YES Program – 1-Year Exchange Program"
            />
            <FieldError message={errors["title"]} />
          </Field>
          <Field label="Slug" hint="Leave empty and we'll generate it from the title.">
            <input
              className="field-control"
              value={form.slug ?? ""}
              maxLength={150}
              onChange={(e) => set("slug", e.target.value)}
            />
            <FieldError message={errors["slug"]} />
          </Field>
          <Field label="Category" required hint="e.g. Exchange program, Scholarship, Internship">
            <input
              className="field-control"
              value={form.category}
              maxLength={80}
              onChange={(e) => set("category", e.target.value)}
            />
            <FieldError message={errors["category"]} />
          </Field>
          <Field
            label="Opportunity image"
            hint="Upload a square or 16:9 poster image, or a cover image for this opportunity."
            className="sm:col-span-2"
          >
            <ImageUpload value={imagePath} onChange={setImagePath} />
          </Field>
          <Field
            label="Or paste an image link"
            hint="Optional — use this instead if the image is already online."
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
            label="Small description"
            required
            hint="One or two sentences shown on the card."
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-20"
              value={form.short_description}
              maxLength={300}
              onChange={(e) => set("short_description", e.target.value)}
              placeholder="Fully funded exchange year in the U.S. for Moroccan high school students."
            />
            <FieldError message={errors["short_description"]} />
          </Field>
          <Field
            label="Full description"
            required
            hint="Include key dates, eligibility, financial aid, benefits and how to apply."
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-72"
              value={form.long_description}
              maxLength={20000}
              onChange={(e) => set("long_description", e.target.value)}
            />
            <FieldError message={errors["long_description"]} />
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-primary hover:underline"
              onClick={() => set("long_description", LONG_TEMPLATE)}
            >
              Insert a structure template
            </button>
          </Field>
        </FormSection>

        <FormSection title="Organizer & eligibility">
          <Field label="Organizer" required>
            <input
              className="field-control"
              value={form.organizer}
              maxLength={200}
              onChange={(e) => set("organizer", e.target.value)}
              placeholder="U.S. Department of State"
            />
            <FieldError message={errors["organizer"]} />
          </Field>
          <Field label="Contact email" required>
            <input
              className="field-control"
              type="email"
              value={form.contact_email}
              maxLength={255}
              onChange={(e) => set("contact_email", e.target.value)}
            />
            <FieldError message={errors["contact_email"]} />
          </Field>
          <Field label="Eligible countries" hint="Comma separated, e.g. morocco, egypt">
            <input
              className="field-control"
              value={form.eligible_countries ?? ""}
              maxLength={300}
              onChange={(e) => set("eligible_countries", e.target.value)}
            />
            <FieldError message={errors["eligible_countries"]} />
          </Field>
          <Field label="Language(s)" hint="e.g. English, French">
            <input
              className="field-control"
              value={form.languages ?? ""}
              maxLength={200}
              onChange={(e) => set("languages", e.target.value)}
            />
            <FieldError message={errors["languages"]} />
          </Field>
        </FormSection>

        <FormSection title="Dates, application & type">
          <Field label="Application open date">
            <input
              className="field-control"
              type="date"
              value={form.application_open_date ?? ""}
              onChange={(e) => set("application_open_date", e.target.value)}
            />
            <FieldError message={errors["application_open_date"]} />
          </Field>
          <Field label="Deadline" required>
            <input
              className="field-control"
              type="date"
              value={form.application_deadline}
              onChange={(e) => set("application_deadline", e.target.value)}
            />
            <FieldError message={errors["application_deadline"]} />
          </Field>
          <Field label="Application URL" required className="sm:col-span-2">
            <input
              className="field-control"
              value={form.registration_url}
              maxLength={500}
              onChange={(e) => set("registration_url", e.target.value)}
              placeholder="https://www.yesprograms.org/"
            />
            <FieldError message={errors["registration_url"]} />
          </Field>
          <Field label="Type" required>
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
          <Field label="Application status" required>
            <select
              className="field-control"
              value={form.application_status}
              onChange={(e) => set("application_status", e.target.value)}
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="coming soon">Coming soon</option>
            </select>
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