import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Field, FormSection, FieldError } from "@/components/site/form-fields";
import { ImageUpload } from "@/components/site/image-upload";
import { MultiImageUpload } from "@/components/site/multi-image-upload";
import { clubSchema, slugify, type ClubInput } from "@/lib/submissions";

export const Route = createFileRoute("/submit/club")({
  head: () => ({
    meta: [
      { title: "Submit a Club — Involeap" },
      {
        name: "description",
        content:
          "Add your student club to Involeap: share your mission, activities, languages, links and organizers so students can find and join you.",
      },
      { property: "og:title", content: "Submit a Club — Involeap" },
      {
        property: "og:description",
        content: "Add your student club to Involeap so students can discover and join it.",
      },
    ],
  }),
  component: SubmitClub,
});

const emptyClub: ClubInput = {
  title: "",
  category: "",
  tagline: "",
  long_description: "",
  founded_on: "",
  event_format: "In person",
  languages: "",
  contact_email: "",
  instagram_url: "",
  server_type: "",
  server_link: "",
  website_url: "",
  linkedin_url: "",
  twitter_url: "",
  youtube_url: "",
  organizer: "",
  organizer_role: "",
  other_organizers: "",
};

function SubmitClub() {
  const [form, setForm] = useState<ClubInput>(emptyClub);
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [organizerPhoto, setOrganizerPhoto] = useState<string | null>(null);
  const [otherPhotos, setOtherPhotos] = useState<{ path: string; name: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof ClubInput, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }) as ClubInput);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = clubSchema.safeParse(form);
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
    const otherNames = otherPhotos.map((p) => p.name).join(", ");
    const { error } = await supabase.from("submissions").insert({
      submission_type: "club",
      title: v.title,
      slug: slugify(v.title),
      category: v.category,
      tagline: v.tagline || null,
      short_description: (v.tagline || v.long_description).slice(0, 300),
      long_description: v.long_description,
      founded_on: v.founded_on,
      event_format: v.event_format,
      languages: v.languages,
      contact_email: v.contact_email,
      instagram_url: v.instagram_url,
      server_type: v.server_type || null,
      server_link: v.server_link || null,
      website_url: v.website_url || null,
      linkedin_url: v.linkedin_url || null,
      twitter_url: v.twitter_url || null,
      youtube_url: v.youtube_url || null,
      organizer: v.organizer,
      organizer_role: v.organizer_role,
      organizer_photo_path: organizerPhoto,
      other_organizers:
        [v.other_organizers, otherNames ? `Photos: ${otherNames}` : ""]
          .filter(Boolean)
          .join("\n")
          .slice(0, 2000) || null,
      other_organizer_photo_paths: otherPhotos.length ? otherPhotos.map((p) => p.path) : null,
      image_path: logoPath,
      status: "upcoming",
    });
    setSaving(false);
    if (error) {
      toast.error("We couldn't save your submission. Please try again.");
      return;
    }
    setDone(true);
    setForm(emptyClub);
    setLogoPath(null);
    setOrganizerPhoto(null);
    setOtherPhotos([]);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="surface-card p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
          <h1 className="mt-5 font-display text-2xl font-bold text-primary">Submission received</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Thank you! The Involeap team will review your club and add it to the website.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => setDone(false)}>
              Submit another club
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
      <h1 className="mt-5 font-display text-3xl font-bold text-primary">Submit a club</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Tell us about your club so students can discover it on Involeap.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-6" noValidate>
        <FormSection title="Club basic info">
          <Field label="Club name" required>
            <input
              className="field-control"
              value={form.title}
              maxLength={200}
              onChange={(e) => set("title", e.target.value)}
            />
            <FieldError message={errors["title"]} />
          </Field>
          <Field
            label="Category"
            required
            hint="e.g. Science, Debate, Art, Tech, Entrepreneurship"
          >
            <input
              className="field-control"
              value={form.category}
              maxLength={80}
              onChange={(e) => set("category", e.target.value)}
            />
            <FieldError message={errors["category"]} />
          </Field>
          <Field
            label="Tagline"
            hint="Short phrase describing the club's spirit"
            className="sm:col-span-2"
          >
            <input
              className="field-control"
              value={form.tagline ?? ""}
              maxLength={200}
              onChange={(e) => set("tagline", e.target.value)}
            />
            <FieldError message={errors["tagline"]} />
          </Field>
          <Field
            label="Logo upload"
            hint="A square logo works best."
            className="sm:col-span-2"
          >
            <ImageUpload value={logoPath} onChange={setLogoPath} />
          </Field>
        </FormSection>

        <FormSection
          title="About the club"
          description="Focus on your mission, activities, achievements and what makes your club unique. Emojis are welcome 🎉✨"
        >
          <Field
            label="Description"
            required
            hint="200–300 words is a good guideline — longer and more detailed is even better."
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-72"
              value={form.long_description}
              maxLength={20000}
              onChange={(e) => set("long_description", e.target.value)}
            />
            <FieldError message={errors["long_description"]} />
          </Field>
          <Field label="Founded on" required hint="e.g. September 2023">
            <input
              className="field-control"
              value={form.founded_on}
              maxLength={60}
              onChange={(e) => set("founded_on", e.target.value)}
            />
            <FieldError message={errors["founded_on"]} />
          </Field>
          <Field label="In person or online" required>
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
          <Field
            label="Languages used"
            required
            hint="e.g. English, French, Arabic — add any other language you use."
            className="sm:col-span-2"
          >
            <input
              className="field-control"
              value={form.languages}
              maxLength={200}
              onChange={(e) => set("languages", e.target.value)}
            />
            <FieldError message={errors["languages"]} />
          </Field>
        </FormSection>

        <FormSection title="Links & contacts">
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
          <Field label="Instagram link" required>
            <input
              className="field-control"
              value={form.instagram_url}
              maxLength={500}
              onChange={(e) => set("instagram_url", e.target.value)}
              placeholder="https://instagram.com/…"
            />
            <FieldError message={errors["instagram_url"]} />
          </Field>
          <Field label="Server type" hint="e.g. WhatsApp, Slack, Discord">
            <input
              className="field-control"
              value={form.server_type ?? ""}
              maxLength={80}
              onChange={(e) => set("server_type", e.target.value)}
            />
            <FieldError message={errors["server_type"]} />
          </Field>
          <Field label="Server link">
            <input
              className="field-control"
              value={form.server_link ?? ""}
              maxLength={500}
              onChange={(e) => set("server_link", e.target.value)}
              placeholder="https://…"
            />
            <FieldError message={errors["server_link"]} />
          </Field>
          <Field label="Official website">
            <input
              className="field-control"
              value={form.website_url ?? ""}
              maxLength={500}
              onChange={(e) => set("website_url", e.target.value)}
              placeholder="https://…"
            />
            <FieldError message={errors["website_url"]} />
          </Field>
          <Field label="LinkedIn link">
            <input
              className="field-control"
              value={form.linkedin_url ?? ""}
              maxLength={500}
              onChange={(e) => set("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/…"
            />
            <FieldError message={errors["linkedin_url"]} />
          </Field>
          <Field label="Twitter / X link">
            <input
              className="field-control"
              value={form.twitter_url ?? ""}
              maxLength={500}
              onChange={(e) => set("twitter_url", e.target.value)}
              placeholder="https://x.com/…"
            />
            <FieldError message={errors["twitter_url"]} />
          </Field>
          <Field label="YouTube link">
            <input
              className="field-control"
              value={form.youtube_url ?? ""}
              maxLength={500}
              onChange={(e) => set("youtube_url", e.target.value)}
              placeholder="https://youtube.com/…"
            />
            <FieldError message={errors["youtube_url"]} />
          </Field>
        </FormSection>

        <FormSection title="Organizers">
          <Field label="Main organizer name" required>
            <input
              className="field-control"
              value={form.organizer}
              maxLength={200}
              onChange={(e) => set("organizer", e.target.value)}
            />
            <FieldError message={errors["organizer"]} />
          </Field>
          <Field label="Main organizer role" required>
            <input
              className="field-control"
              value={form.organizer_role}
              maxLength={120}
              onChange={(e) => set("organizer_role", e.target.value)}
              placeholder="President, Founder…"
            />
            <FieldError message={errors["organizer_role"]} />
          </Field>
          <Field
            label="Main organizer photo"
            hint="Used for the organizer profile on the website."
            className="sm:col-span-2"
          >
            <ImageUpload value={organizerPhoto} onChange={setOrganizerPhoto} />
          </Field>
          <Field
            label="Other organizers"
            hint="One per line: name — role"
            className="sm:col-span-2"
          >
            <textarea
              className="field-control min-h-28"
              value={form.other_organizers ?? ""}
              maxLength={2000}
              onChange={(e) => set("other_organizers", e.target.value)}
            />
            <FieldError message={errors["other_organizers"]} />
          </Field>
          <Field
            label="Other organizer photos"
            hint="Name each photo file with the organizer's name so we can match them."
            className="sm:col-span-2"
          >
            <MultiImageUpload value={otherPhotos} onChange={setOtherPhotos} />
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