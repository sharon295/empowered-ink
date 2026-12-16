import { z } from "zod";

export function countWords(text: string): number {
  return text.trim().length === 0 ? 0 : text.trim().split(/\s+/).length;
}

export const DESCRIPTION_MAX = 2000;

// Built per request from the current category list (lib/categories.ts), so
// categories renamed or added in /admin are accepted immediately.
export const submitBookSchema = (categories: string[], { requireDescription = false } = {}) => {
  const categoryEnum = z.string().refine((c) => categories.includes(c), "Choose a category from the list.");
  return z
  .object({
    author: z.string().trim().min(1, "Author's name is required"),
    email: z.string().trim().email("Enter a valid email"),
    phone: z.string().trim().min(7, "Enter a valid phone number"),
    title: z.string().trim().min(1, "Book title is required"),
    purchaseLink: z.string().trim().url("Enter a valid purchase URL"),
    primaryCategory: categoryEnum,
    // Paid features only, which must have one.
    description: z.string().trim().max(DESCRIPTION_MAX, `Keep the description under ${DESCRIPTION_MAX} characters`),
    consent: z.coerce.boolean(),
  })
  .superRefine((data, ctx) => {
    if (requireDescription && !data.description) {
      ctx.addIssue({ code: "custom", path: ["description"], message: "A description is required." });
    }
    if (!data.consent) {
      ctx.addIssue({
        code: "custom",
        path: ["consent"],
        message: "You must agree to the terms to submit.",
      });
    }
  });
};

export type SubmitBookInput = z.infer<ReturnType<typeof submitBookSchema>>;

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png"];
