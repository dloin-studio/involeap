import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().trim().min(3, "Event name is required").max(150),
  slug: z
    .string()
    .trim()
    .max(150)
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and dashes only")
    .optional()
    .or(z.literal("")),
  category: z.string().trim().min(2, "Category is required").max(80),
  image_url: z.string().trim().url("Enter a valid image link").max(500).optional().or(z.literal("")),
  short_description: z.string().trim().min(10, "Add a short description").max(300),
  long_description: z.string().trim().min(20, "Add a full description").max(8000),
  organizer: z.string().trim().min(2, "Organizer club is required").max(150),
  contact_email: z.string().trim().email("Enter a valid email").max(255),
  start_at: z.string().trim().min(1, "Date & time is required"),
  duration: z.string().trim().max(120).optional().or(z.literal("")),
  end_at: z.string().trim().optional().or(z.literal("")),
  event_format: z.enum(["In person", "Online", "Hybrid"]),
  registration_url: z
    .string()
    .trim()
    .url("Enter a valid link")
    .max(500)
    .optional()
    .or(z.literal("")),
  status: z.enum(["upcoming", "ongoing", "ended"]),
  languages: z.string().trim().max(200).optional().or(z.literal("")),
});

export const opportunitySchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .max(150)
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and dashes only")
    .optional()
    .or(z.literal("")),
  category: z.string().trim().min(2, "Category is required").max(80),
  image_url: z.string().trim().url("Enter a valid image link").max(500).optional().or(z.literal("")),
  short_description: z.string().trim().min(10, "Add a small description").max(300),
  long_description: z.string().trim().min(20, "Add the full description").max(20000),
  organizer: z.string().trim().min(2, "Organizer is required").max(200),
  contact_email: z.string().trim().email("Enter a valid email").max(255),
  eligible_countries: z.string().trim().max(300).optional().or(z.literal("")),
  application_open_date: z.string().trim().optional().or(z.literal("")),
  application_deadline: z.string().trim().min(1, "Deadline is required"),
  registration_url: z.string().trim().url("Enter a valid application link").max(500),
  event_format: z.enum(["In person", "Online", "Hybrid"]),
  application_status: z.enum(["open", "closed", "coming soon"]),
  languages: z.string().trim().max(200).optional().or(z.literal("")),
});

export type EventInput = z.infer<typeof eventSchema>;
export type OpportunityInput = z.infer<typeof opportunitySchema>;

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 120);
}

export const REVIEW_STATES = ["new", "added", "rejected"] as const;
export type ReviewState = (typeof REVIEW_STATES)[number];