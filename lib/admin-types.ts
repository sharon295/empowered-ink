import type { Book } from "@prisma/client";
import type { Section } from "./books";

// A book as the admin screens see it (plain JSON, safe to pass to the client).
export type AdminBook = {
  id: string;
  title: string;
  author: string;
  email: string;
  phone: string;
  description: string | null;
  coverImageUrl: string | null;
  purchaseLink: string;
  primaryCategory: string;
  secondaryCategories: string[];
  otherCategoryLabel: string | null;
  categoryAddonPaid: boolean;
  status: "pending" | "approved" | "rejected";
  placement: "featured" | "new_on_shelf" | null;
  placementMonth: string | null;
  requestedPlacement: string | null;
  approvedAt: string | null;
  submittedAt: string;
  section: Section;
  // Set while a paid feature is awaiting payment. Worked out on the server so
  // the page doesn't depend on the browser's clock or date formatting.
  paymentDue: { label: string; overdue: boolean } | null;
};

const PAYMENT_WINDOW_MS = 48 * 60 * 60 * 1000;

function paymentDueFor(book: Book): AdminBook["paymentDue"] {
  if (book.status !== "pending" || !book.paymentRequestedAt) return null;
  const due = new Date(book.paymentRequestedAt.getTime() + PAYMENT_WINDOW_MS);
  const label = due.toLocaleString("en-US", {
    weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    timeZone: "America/Denver", timeZoneName: "short",
  });
  return { label, overdue: Date.now() > due.getTime() };
}

export function toAdminBook(book: Book, section: Section): AdminBook {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    email: book.email,
    phone: book.phone,
    description: book.description,
    coverImageUrl: book.coverImageUrl,
    purchaseLink: book.purchaseLink,
    primaryCategory: book.primaryCategory,
    secondaryCategories: JSON.parse(book.secondaryCategories || "[]"),
    otherCategoryLabel: book.otherCategoryLabel,
    categoryAddonPaid: book.categoryAddonPaid,
    status: book.status,
    placement: book.placement,
    placementMonth: book.placementMonth,
    requestedPlacement: book.requestedPlacement,
    approvedAt: book.approvedAt?.toISOString() ?? null,
    submittedAt: book.submittedAt.toISOString(),
    section,
    paymentDue: paymentDueFor(book),
  };
}
