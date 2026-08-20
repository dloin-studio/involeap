import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  Users2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Submit to Involeap — Events & Opportunities for Students" },
      {
        name: "description",
        content:
          "A simple submission portal for clubs: add your event or opportunity to Involeap in a few minutes and our team reviews it before publishing.",
      },
      { property: "og:title", content: "Submit to Involeap — Events & Opportunities for Students" },
      {
        property: "og:description",
        content: "A simple submission portal for clubs: add your event or opportunity to Involeap in a few minutes and our team reviews it before publishing.",
      },
    ],
  }),
  component: Index,
});

const steps = [
  {
    icon: CheckCircle2,
    title: "Fill the right form",
    text: "Clear sections, helpful hints, and only the fields our website actually needs.",
  },
  {
    icon: Clock,
    title: "Takes a few minutes",
    text: "No spreadsheets, no confusing questions. Save your club's time.",
  },
  {
    icon: Users,
    title: "Reviewed by our team",
    text: "We check every submission, then publish it to thousands of students.",
  },
];

function Index() {
  return (
    <div>
      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:py-24">
          <span className="badge-category">For clubs & organizations</span>
          <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-tight text-primary sm:text-5xl">
            Share your event or opportunity with students
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Involeap helps students find clubs, events, and opportunities to grow. Use the forms
            below to send us what you're organizing — it's faster and clearer than a generic form.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/submit/event" className="btn-primary">
              Submit an event <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/submit/opportunity" className="btn-secondary">
              Submit an opportunity
            </Link>
            <Link to="/submit/club" className="btn-secondary">
              Submit a club
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Link to="/submit/event" className="surface-card-interactive block overflow-hidden">
            <div className="flex h-40 items-center justify-center bg-accent">
              <CalendarDays className="h-14 w-14 text-accent-foreground" />
            </div>
            <div className="p-6">
              <span className="badge-category">Event</span>
              <h2 className="mt-3 font-card text-xl font-extrabold text-foreground">
                An event, workshop or competition
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Anything with a date and time: conferences, bootcamps, club meetings, hackathons,
                online sessions. Includes registration link and event status.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open the event form <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          <Link to="/submit/opportunity" className="surface-card-interactive block overflow-hidden">
            <div className="flex h-40 items-center justify-center bg-muted">
              <GraduationCap className="h-14 w-14 text-primary" />
            </div>
            <div className="p-6">
              <span className="badge-category">Opportunity</span>
              <h2 className="mt-3 font-card text-xl font-extrabold text-foreground">
                A scholarship, program or internship
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Anything students apply to: exchange programs, scholarships, fellowships,
                internships. Includes deadlines, eligibility and application link.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open the opportunity form <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          <Link to="/submit/club" className="surface-card-interactive block overflow-hidden">
            <div className="flex h-40 items-center justify-center bg-accent">
              <Users2 className="h-14 w-14 text-accent-foreground" />
            </div>
            <div className="p-6">
              <span className="badge-category">Club</span>
              <h2 className="mt-3 font-card text-xl font-extrabold text-foreground">
                Your student club or organization
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Add your club profile: mission, activities, languages, social links and the
                organizers behind it, so students can find and join you.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open the club form <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-center font-display text-2xl font-bold text-primary">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.title} className="surface-card p-6">
                <step.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-card text-base font-extrabold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
