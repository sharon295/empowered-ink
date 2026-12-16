// The three shareable author form links, like the member directory's
// /join?tier=… links:
//   /book-feature-submission-form?type=featured
//   /book-feature-submission-form?type=new
//   /book-feature-submission-form?type=list
// The type is saved on the submission as a suggestion; the owner still
// approves every book and can place it anywhere.

export const SUBMISSION_TYPES = {
  featured: {
    requested: "featured",
    heading: "Paid Feature Book Submission",
    intro: "Send us your book for a $75 paid feature in Empowered Ink.",
    adminLabel: "Paid Feature",
  },
  new: {
    requested: "new_on_shelf",
    heading: "Complimentary Book Submission",
    intro: "Send us your book for a complimentary listing in Empowered Ink.",
    adminLabel: "Complimentary",
  },
  list: {
    requested: "list",
    heading: "Add Your Book to Empowered Ink",
    intro: "Send us your book for the Empowered Ink collection.",
    adminLabel: "A–Z list",
  },
} as const;

export type SubmissionType = keyof typeof SUBMISSION_TYPES;
export type RequestedPlacement = (typeof SUBMISSION_TYPES)[SubmissionType]["requested"];

export function submissionTypeOf(value: unknown): SubmissionType | null {
  return typeof value === "string" && value in SUBMISSION_TYPES ? (value as SubmissionType) : null;
}

export function requestedLabel(requested: string | null): string | null {
  const match = Object.values(SUBMISSION_TYPES).find((t) => t.requested === requested);
  return match?.adminLabel ?? null;
}

// The two choices offered to authors, in button order. "list" still works as a
// link but isn't offered as a button.
export const SUBMISSION_CHOICES = ["new", "featured"] as const;

// The owner's wording, shown on the directory, the form and the thank-you page.
export const APPROVAL_RULE =
  "If the book submissions meet the requirements of the form, they will be approved. This applies to both submissions. If they do not, the book will be denied.";
export const NO_OUTREACH_NOTE =
  "Because of the amount of books we receive, please do not reach out. If your book is selected, we will email you so that we can connect with you on my social media outlets so that we can share your book.";
export const PAYMENT_NOTE =
  "If the Paid Feature Book Submission is approved, you will receive an email from me and you have 48 hours to pay the $75. If it is not received, the book submission will be deleted.";
