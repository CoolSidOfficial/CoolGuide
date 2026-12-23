import { Section } from "./parts";

const STEPS = [
  ["Invite a friend", "You'll get your own link to share."],
  ["They join CoolGuide", "We'll count it once they've made an account."],
  ["You earn points", "Use them for more finds."],
];

// No made-up numbers: points can't be earned until accounts and a referral
// backend exist. Replace the zeros with real totals then.
export default function RewardsTab() {
  return (
    <Section title="Rewards" description="Invite friends, earn points, get more finds. Not open yet.">
      <dl className="grid grid-cols-2 gap-3 sm:gap-4">
        {["Points", "Friends joined"].map((label) => (
          <div key={label} className="card flex flex-col-reverse p-5 sm:p-6">
            <dt className="mt-1 text-sm text-muted">{label}</dt>
            <dd className="font-display text-5xl font-semibold tracking-tight">0</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-4 mt-10 text-lg font-semibold tracking-tight">How it will work</h3>
      <ol className="card divide-y divide-line/[0.08]">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-5 p-5">
            <span className="font-display text-2xl font-semibold text-accent" aria-hidden>{i + 1}</span>
            <div><p className="font-semibold">{title}</p><p className="text-sm text-muted">{text}</p></div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
