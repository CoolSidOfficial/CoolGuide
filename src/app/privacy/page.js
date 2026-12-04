import Link from "next/link";
import { EXTERNAL, SITE } from "@/lib/site";

export const metadata = {
  title: "Privacy",
  description: "What data the CoolGuide website stores and sends, in plain language.",
  alternates: { canonical: "/privacy" },
};

// Factual description of what this website's code does. Review with the
// CoolGuide team before treating it as a formal policy.
export default function PrivacyPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <header className="max-w-prose">
        <p className="eyebrow">Privacy</p>
        <h1 className="h-display mt-4 text-[clamp(2rem,4.2vw,3rem)]">Your data, plainly explained</h1>
        <p className="lead mt-4">What the CoolGuide website stores, what it sends, and how to remove it.</p>
      </header>

      <div className="prose-guide mt-10">
        <h2>Your buying profile stays on your device</h2>
        <p>
          Saved preferences, your shortlist, saved comparisons and the products in your comparison tray are
          stored in your browser&apos;s local storage. They are not sent to CoolGuide&apos;s servers. You can view
          and delete them on <Link href="/profile">My Profile</Link>, or by clearing your browser data.
        </p>

        <h2>Recommendation requests</h2>
        <p>
          When you ask for recommendations, the category and the answers you chose are sent to the CoolGuide
          recommendation service to select products. These requests do not include your name or email.
        </p>

        <h2>Contact form</h2>
        <p>
          If you use the contact form, the name, email address and message you enter are sent to CoolGuide so
          we can reply. You can also email us directly at{" "}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>

        <h2>Community and sign-in</h2>
        <p>
          The community forum and sign-in are a separate service at{" "}
          <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer">
            forums-self.vercel.app
          </a>
          , with its own data handling.
        </p>

        <h2>Retailer links</h2>
        <p>
          Product links take you to retailers such as Amazon. Some may be affiliate links. Once you leave
          CoolGuide, the retailer&apos;s own privacy policy applies.
        </p>
      </div>
    </div>
  );
}
