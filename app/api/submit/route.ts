import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadCoverImage } from "@/lib/cloudinary";
import { submitBookSchema, ACCEPTED_IMAGE_TYPES } from "@/lib/validation";
import { getCategoryNames } from "@/lib/categories";
import { derivedFields } from "@/lib/normalize.mjs";
import { sendNewSubmissionEmail } from "@/lib/email";
import { SUBMISSION_TYPES, submissionTypeOf } from "@/lib/submission-types";

// Author submissions are limited to the essentials: author, contact details,
// title, cover, purchase link and one category. Paid features must also send a
// description; from any other form it is ignored, as is anything else. Every submission is saved as pending; the owner
// approves it and chooses Featured, New on the Shelf or the A–Z list.
export async function POST(req: Request) {
  const form = await req.formData();

  const type = submissionTypeOf(form.get("type"));

  const raw = {
    author: String(form.get("author") ?? ""),
    email: String(form.get("email") ?? ""),
    phone: String(form.get("phone") ?? ""),
    title: String(form.get("title") ?? ""),
    purchaseLink: String(form.get("purchaseLink") ?? ""),
    primaryCategory: String(form.get("primaryCategory") ?? ""),
    description: type === "featured" ? String(form.get("description") ?? "").replace(/\r\n/g, "\n") : "",
    consent: form.get("consent") === "true",
  };

  const schema = submitBookSchema(await getCategoryNames(), { requireDescription: type === "featured" });
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "validation", issues: parsed.error.issues }, { status: 400 });
  }
  const data = parsed.data;

  const coverImage = form.get("coverImage");
  if (!(coverImage instanceof File) || coverImage.size === 0) {
    return NextResponse.json(
      { error: "validation", issues: [{ path: ["coverImage"], message: "A cover image is required." }] },
      { status: 400 }
    );
  }
  if (!ACCEPTED_IMAGE_TYPES.includes(coverImage.type)) {
    return NextResponse.json(
      {
        error: "validation",
        issues: [{ path: ["coverImage"], message: "Cover image must be a JPG or PNG file." }],
      },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await coverImage.arrayBuffer());
  const coverImageUrl = await uploadCoverImage(buffer, coverImage.type);

  const fields = {
    title: data.title,
    author: data.author,
    primaryCategory: data.primaryCategory,
    // One category per book.
    secondaryCategories: "[]",
    categoryAddonPaid: false,
    otherCategoryLabel: null,
  };

  const book = await prisma.book.create({
    data: {
      ...fields,
      ...derivedFields(fields),
      email: data.email,
      phone: data.phone,
      description: data.description || null,
      coverImageUrl,
      purchaseLink: data.purchaseLink,
      status: "pending",
      requestedPlacement: type ? SUBMISSION_TYPES[type].requested : null,
    },
  });

  // Let the owner know there is something to approve. Not awaited: the author
  // shouldn't wait on the mail server, and a mail failure is only logged.
  const proto = req.headers.get("x-forwarded-proto") ?? "https";
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (host ? `${proto}://${host}` : "");
  void sendNewSubmissionEmail(book, siteUrl);

  return NextResponse.json({ bookId: book.id });
}
