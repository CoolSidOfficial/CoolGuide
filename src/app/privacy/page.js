import Link from "next/link";
import { EXTERNAL, SITE } from "@/lib/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy: what we store and send",
  description: "What the CoolGuide website keeps in your browser, what it sends to our servers, and how to remove it. Written in plain language.",
  path: "/privacy",
});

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
        <h2>Your profile stays on your device</h2>
        <p>
          Your name, photo, username, city, what you tell us about yourself, the things you own, saved preferences, your shortlist, saved comparisons and the products in your comparison tray are
          stored in your browser&apos;s local storage. These are not sent to CoolGuide&apos;s servers, with three exceptions. Your username is sent to our community forum to check that it&apos;s free and to load that member&apos;s public posts and comments. The activity log below also notes when you save or compare a product. And if you ask our assistant a question, it gets the details described under “Ask CoolGuide”. You can view
          and delete them on <Link href="/profile">My Profile</Link>, or by clearing your browser data.
        </p>

        <h2>Recommendation requests</h2>
        <p>
          When you ask for recommendations, the category and the answers you chose are sent to the CoolGuide
          recommendation service to select products. These requests do not include your name or email.
        </p>

        <h2>Ask CoolGuide</h2>
        <p>
          Our assistant uses Claude, an AI service made by Anthropic. When you ask a question, we send Anthropic your question, the
          conversation so far and some details to answer from. On your results, those are your answers and the products shown. On your
          profile, they are what you told us about yourself, the things you own, your shortlist and your saved answers. We don&apos;t send your
          name, photo, username, email or city, so please don&apos;t type private details into a question. CoolGuide doesn&apos;t save these
          conversations. Anthropic may keep them for a limited time under its own policies. We check your login with our forum service first.
        </p>

        <h2>Activity log</h2>
        <p>To improve CoolGuide, we keep a detailed log of how the website is used:</p>
        <ul>
          <li>Pages visited, time spent, how far you scrolled, and the website you came from.</li>
          <li>Questions answered or skipped, and the products we showed you.</li>
          <li>Products you save or compare, and shop links you follow.</li>
          <li>Your browser, device type, screen size, language, time zone, and approximate city and country.</li>
          <li>Whether a contact message was sent or failed, but not what you typed.</li>
          <li>Errors that happen while you use the site.</li>
        </ul>
        <p>
          The log does not include your name, email or IP address, and sets no cookies. A random number links what
          happens in one visit; your browser keeps it only until you close the tab. Log entries are deleted after 90
          days. If your browser sends a “Do Not Track” or Global Privacy Control signal, we don&apos;t log your visit. You can also turn the log off in <Link href="/profile#settings">your profile settings</Link>.
        </p>
        <p>
          When a visit starts, we may email ourselves the page, time, your IP address, approximate location, device, browser, window size, language, time zone and the website or campaign you came from. We use this to see who CoolGuide reaches and to spot misuse. Our system deletes the IP address once that email is sent, or after about a day; the email itself still shows it.
          An email service, SMTP2GO, delivers it, and we may keep that email for longer than 90 days.
        </p>

        <h2>Contact form</h2>
        <p>
          If you use the contact form, the name, email address and message you enter are sent to CoolGuide so
          we can reply. Your message may also reach us by email through SMTP2GO. You can also email us directly at{" "}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>

        <h2>Accounts and free finds</h2>
        <p>
          Your browser remembers how many finds you&apos;ve used and in which categories. After three, you need to log in.
          Your username, email and password are sent to our forum service, which holds CoolGuide accounts. Your browser
          then keeps your username and a login key until you log out or it expires.
        </p>

        <h2>Community</h2>
        <p>
          The community forum is a separate service at{" "}
          <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer">
            forums.cool-guide.com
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
