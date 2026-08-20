import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CalendarDays, GraduationCap, Users2, ExternalLink, Copy, RefreshCw } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { REVIEW_STATES, type ReviewState } from "@/lib/submissions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Submissions Inbox — Involeap" },
      {
        name: "description",
        content:
          "Review every event and opportunity submitted by clubs, then mark it as added to the Involeap website.",
      },
      { property: "og:title", content: "Submissions Inbox — Involeap" },
      { property: "og:description", content: "Review club submissions for Involeap." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type Submission = {
  id: string;
  submission_type: string;
  title: string;
  slug: string | null;
  category: string | null;
  image_url: string | null;
  image_path: string | null;
  short_description: string | null;
  long_description: string | null;
  organizer: string | null;
  contact_email: string | null;
  start_at: string | null;
  duration: string | null;
  end_at: string | null;
  event_format: string | null;
  registration_url: string | null;
  status: string;
  languages: string | null;
  eligible_countries: string | null;
  application_open_date: string | null;
  application_deadline: string | null;
  application_status: string | null;
  tagline: string | null;
  founded_on: string | null;
  instagram_url: string | null;
  server_type: string | null;
  server_link: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  organizer_role: string | null;
  organizer_photo_path: string | null;
  other_organizers: string | null;
  other_organizer_photo_paths: string[] | null;
  review_state: string;
  created_at: string;
};

function UploadedImage({ path, title }: { path: string; title: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.storage
      .from("submission-images")
      .createSignedUrl(path, 60 * 60 * 24 * 7)
      .then(({ data }) => {
        if (active) setUrl(data?.signedUrl ?? null);
      });
    return () => {
      active = false;
    };
  }, [path]);

  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer noopener" className="shrink-0">
      <img
        src={url}
        alt={`Uploaded cover for ${title}`}
        loading="lazy"
        className="h-20 w-32 rounded-md object-cover"
      />
    </a>
  );
}

function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sessionChecked, setSessionChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [typeFilter, setTypeFilter] = useState<"all" | "event" | "opportunity" | "club">("all");
  const [stateFilter, setStateFilter] = useState<"all" | ReviewState>("new");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
      setSessionChecked(true);
      if (!data.session) navigate({ to: "/auth" });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submissionsQuery = useQuery({
    queryKey: ["submissions"],
    enabled: signedIn,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Submission[];
    },
  });

  const updateState = useMutation({
    mutationFn: async ({ id, review_state }: { id: string; review_state: ReviewState }) => {
      const { error } = await supabase.from("submissions").update({ review_state }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
    },
    onError: () => toast.error("Couldn't update this submission."),
  });

  const rows = useMemo(() => {
    const all = submissionsQuery.data ?? [];
    return all.filter(
      (row) =>
        (typeFilter === "all" || row.submission_type === typeFilter) &&
        (stateFilter === "all" || row.review_state === stateFilter),
    );
  }, [submissionsQuery.data, typeFilter, stateFilter]);

  if (!sessionChecked) {
    return <p className="mx-auto max-w-6xl px-5 py-20 text-sm text-muted-foreground">Loading…</p>;
  }

  if (submissionsQuery.isError) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="surface-card p-8">
          <h1 className="font-display text-xl font-bold text-primary">No access yet</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            You're signed in, but this account isn't an Involeap admin yet. Ask for admin access,
            then reload this page.
          </p>
          <button
            type="button"
            className="btn-secondary mt-6"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/auth" });
            }}
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const counts = {
    total: submissionsQuery.data?.length ?? 0,
    pending: submissionsQuery.data?.filter((r) => r.review_state === "new").length ?? 0,
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Submissions inbox</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {counts.pending} waiting to be added · {counts.total} total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => submissionsQuery.refetch()}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/auth" });
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <FilterGroup
          value={typeFilter}
          onChange={(v) => setTypeFilter(v as typeof typeFilter)}
          options={[
            ["all", "All types"],
            ["event", "Events"],
            ["opportunity", "Opportunities"],
            ["club", "Clubs"],
          ]}
        />
        <FilterGroup
          value={stateFilter}
          onChange={(v) => setStateFilter(v as typeof stateFilter)}
          options={[
            ["new", "To review"],
            ["added", "Added"],
            ["rejected", "Rejected"],
            ["all", "Everything"],
          ]}
        />
      </div>

      {submissionsQuery.isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading submissions…</p>
      ) : rows.length === 0 ? (
        <div className="surface-card mt-8 p-10 text-center">
          <p className="text-sm text-muted-foreground">Nothing here yet.</p>
          <Link to="/submit/event" className="btn-secondary mt-5">
            Open the event form
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5">
          {rows.map((row) => (
            <SubmissionCard
              key={row.id}
              row={row}
              onState={(review_state) => updateState.mutate({ id: row.id, review_state })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterGroup({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-md border border-border bg-background p-1">
      {options.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition-colors ${
            value === key
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SubmissionCard({
  row,
  onState,
}: {
  row: Submission;
  onState: (state: ReviewState) => void;
}) {
  const [open, setOpen] = useState(false);
  const isEvent = row.submission_type === "event";
  const isClub = row.submission_type === "club";

  const details: [string, string | null][] = isClub
    ? [
        ["Slug", row.slug],
        ["Category", row.category],
        ["Tagline", row.tagline],
        ["Founded on", row.founded_on],
        ["In person / online", row.event_format],
        ["Language(s)", row.languages],
        ["Contact", row.contact_email],
        ["Instagram", row.instagram_url],
        ["Server type", row.server_type],
        ["Server link", row.server_link],
        ["Website", row.website_url],
        ["LinkedIn", row.linkedin_url],
        ["Twitter / X", row.twitter_url],
        ["YouTube", row.youtube_url],
        ["Main organizer", row.organizer],
        ["Organizer role", row.organizer_role],
        ["Other organizers", row.other_organizers],
      ]
    : isEvent
    ? [
        ["Slug", row.slug],
        ["Category", row.category],
        ["Organizer club", row.organizer],
        ["Contact", row.contact_email],
        ["Date", formatDate(row.start_at)],
        ["Duration", row.duration],
        ["Ending date", formatDate(row.end_at)],
        ["Event type", row.event_format],
        ["Status", row.status],
        ["Language(s)", row.languages],
        ["Registration link", row.registration_url],
        ["Image", row.image_url],
      ]
    : [
        ["Slug", row.slug],
        ["Category", row.category],
        ["Organizer", row.organizer],
        ["Contact", row.contact_email],
        ["Eligible countries", row.eligible_countries],
        ["Application open", row.application_open_date],
        ["Deadline", row.application_deadline],
        ["Type", row.event_format],
        ["Application status", row.application_status],
        ["Language(s)", row.languages],
        ["Application URL", row.registration_url],
        ["Image", row.image_url],
      ];

  function copyAll() {
    const text = [
      `Type: ${row.submission_type}`,
      `Title: ${row.title}`,
      ...details.map(([label, value]) => `${label}: ${value ?? "—"}`),
      `Small description: ${row.short_description ?? "—"}`,
      "",
      "Full description:",
      row.long_description ?? "—",
    ].join("\n");
    void navigator.clipboard.writeText(text);
    toast.success("Submission copied to clipboard.");
  }

  return (
    <article className="surface-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-category inline-flex items-center gap-1">
              {isClub ? (
                <Users2 className="h-3.5 w-3.5" />
              ) : isEvent ? (
                <CalendarDays className="h-3.5 w-3.5" />
              ) : (
                <GraduationCap className="h-3.5 w-3.5" />
              )}
              {isClub ? "Club" : isEvent ? "Event" : "Opportunity"}
            </span>
            <ReviewBadge state={row.review_state} />
            <span className="text-xs text-muted-foreground">
              received {formatDateTime(row.created_at)}
            </span>
          </div>
          <h2 className="mt-3 font-card text-lg font-extrabold text-foreground">{row.title}</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {row.short_description}
          </p>
        </div>
        {row.image_path ? (
          <UploadedImage path={row.image_path} title={row.title} />
        ) : row.image_url ? (
          <img
            src={row.image_url}
            alt={`Submitted cover for ${row.title}`}
            loading="lazy"
            className="h-20 w-32 shrink-0 rounded-md object-cover"
          />
        ) : null}
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {details
          .filter(([, value]) => Boolean(value))
          .map(([label, value]) => (
            <div key={label} className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {label}
              </p>
              {value && /^https?:\/\//.test(value) ? (
                <a
                  href={value}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 truncate text-sm font-semibold text-primary hover:underline"
                >
                  Open link <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="truncate text-sm text-foreground">{value}</p>
              )}
            </div>
          ))}
      </div>

      {open ? (
        <>
          <pre className="mt-5 max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-surface p-4 text-sm leading-relaxed text-foreground">
            {row.long_description}
          </pre>
          {row.organizer_photo_path || row.other_organizer_photo_paths?.length ? (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Organizer photos
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {[
                  ...(row.organizer_photo_path ? [row.organizer_photo_path] : []),
                  ...(row.other_organizer_photo_paths ?? []),
                ].map((path) => (
                  <UploadedImage key={path} path={path} title={row.title} />
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-divider pt-5">
        <button type="button" className="btn-secondary" onClick={() => setOpen(!open)}>
          {open ? "Hide full description" : "Show full description"}
        </button>
        <button type="button" className="btn-secondary" onClick={copyAll}>
          <Copy className="h-4 w-4" /> Copy all fields
        </button>
        <div className="ml-auto flex flex-wrap gap-2">
          {REVIEW_STATES.filter((state) => state !== row.review_state).map((state) => (
            <button
              key={state}
              type="button"
              className={state === "added" ? "btn-primary" : "btn-secondary"}
              onClick={() => onState(state)}
            >
              {state === "added"
                ? "Mark as added"
                : state === "rejected"
                  ? "Reject"
                  : "Move back to review"}
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}

function ReviewBadge({ state }: { state: string }) {
  const styles: Record<string, string> = {
    new: "bg-muted text-muted-foreground",
    added: "bg-success text-success-foreground",
    rejected: "bg-destructive text-destructive-foreground",
  };
  const labels: Record<string, string> = {
    new: "To review",
    added: "Added to website",
    rejected: "Rejected",
  };
  return (
    <span
      className={`inline-flex items-center rounded-[10px] px-2.5 py-0.5 text-xs font-bold ${styles[state] ?? styles["new"]}`}
    >
      {labels[state] ?? state}
    </span>
  );
}

function formatDateTime(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}