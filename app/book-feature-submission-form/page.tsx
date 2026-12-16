import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import SubmissionForm from "@/components/SubmissionForm";
import EmbedResizer from "@/components/EmbedResizer";
import { getCategoryNames } from "@/lib/categories";
import {
  APPROVAL_RULE,
  NO_OUTREACH_NOTE,
  PAYMENT_NOTE,
  SUBMISSION_CHOICES,
  SUBMISSION_TYPES,
  submissionTypeOf,
} from "@/lib/submission-types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submit Your Book — Empowered Ink",
};

// One form, three shareable links (see lib/submission-types.ts). Works as a
// standalone page, or embedded in another page with &embed=1, which drops
// this page's own header and footer (same approach as the directory).
export default async function SubmissionFormPage({ searchParams }: PageProps<"/book-feature-submission-form">) {
  const params = await searchParams;
  const type = submissionTypeOf(params.type);
  const embedded = params.embed === "1";
  const copy = type ? SUBMISSION_TYPES[type] : null;
  const categories = await getCategoryNames();
  const formLink = (choice: string) => `/book-feature-submission-form?type=${choice}${embedded ? "&embed=1" : ""}`;
  // Without a chosen type the page offers both, so the payment terms show there too.
  const rules = [APPROVAL_RULE, NO_OUTREACH_NOTE, ...(!type || type === "featured" ? [PAYMENT_NOTE] : [])];

  return (
    <>
      {!embedded && <SiteNav />}
      <main id="ei-root">
        <EmbedResizer />
        <section className="bg-plum py-14 text-ivory sm:py-18">
          <div className="mx-auto max-w-2xl px-8">
            <p className="label text-[15px] text-cover">Our Author Community</p>
            <h1 className="font-display mt-2 text-[36px] italic leading-tight sm:text-[46px]">
              {copy?.heading ?? "Submit Your Book"}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-cover">
              {copy?.intro ?? "Get your book in front of the Possible Woman community."} Every submission is reviewed
              before it appears in Empowered Ink.
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-2xl px-8 pt-10">
          <ul className="list-disc space-y-3 border border-hairline bg-tint py-5 pl-9 pr-5 text-[13.5px] leading-relaxed text-soft marker:text-brass">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <nav aria-label="Submission type" className="mt-6 flex flex-col gap-3 sm:flex-row">
            {SUBMISSION_CHOICES.map((choice) => (
              <Link
                key={choice}
                href={formLink(choice)}
                aria-current={type === choice ? "page" : undefined}
                className={`flex-1 border border-plum px-4 py-3 text-center text-[14px] ${
                  type === choice ? "bg-plum text-ivory" : "text-ink hover:bg-plum hover:text-ivory"
                }`}
              >
                {SUBMISSION_TYPES[choice].heading}
              </Link>
            ))}
          </nav>
        </div>
        {type ? (
          <SubmissionForm key={type} categories={categories} type={type} embedded={embedded} />
        ) : (
          <p className="mx-auto max-w-2xl px-8 pb-16 pt-5 text-center text-[13.5px] text-muted-text">
            Choose one of the options above to open the form.
          </p>
        )}
      </main>
      {!embedded && <SiteFooter />}
    </>
  );
}
