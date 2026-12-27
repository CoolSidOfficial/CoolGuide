import { MessagesSquare } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { EXTERNAL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact us",
  description: "Ask about a recommendation, tell us what isn't working, or suggest a product or category you'd like CoolGuide to cover.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <header>
        <p className="eyebrow">Contact</p>
        <h1 className="h-display mt-4 text-[clamp(2rem,4.2vw,3rem)]">Let&apos;s talk.</h1>
        <p className="lead mt-4">
          Questions about a recommendation, feedback on the site, or a category you&apos;d like us to cover —
          we read every message.
        </p>
        <div className="card mt-8 flex items-start gap-4 p-5">
          <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-sm font-medium text-fg">Need buying advice?</p>
            <p className="mt-1 text-sm text-muted">
              The community is often the fastest way to hear from people who own the product.{" "}
              <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Ask the community
              </a>
            </p>
          </div>
        </div>
      </header>
      <ContactForm />
    </div>
  );
}
