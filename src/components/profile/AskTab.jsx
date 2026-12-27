"use client";

import AskGuide from "@/components/ask/AskGuide";
import { profileFacts } from "@/lib/ask";
import { useAbout, useOwned, useSavedAnswers, useShortlist } from "@/lib/profile";
import { Section } from "./parts";

export default function AskTab() {
  const { about } = useAbout();
  const { list: owned } = useOwned();
  const { list: shortlist } = useShortlist();
  const { all: saved } = useSavedAnswers();
  return (
    <Section title="Ask CoolGuide" description="Ask about something you own, something you saved, or what to look for next.">
      <AskGuide
        whenOff="Ask CoolGuide isn't available yet. Please check back soon."
        suggestions={[
          shortlist.length > 1 ? "Which of my saved products suits me best?" : "What should I look for in a laptop?",
          owned.length ? "Is it time to replace anything I own?" : "What do the numbers on an AC mean?",
          "What matters most for how I live?",
        ]}
        facts={profileFacts({ about, owned, shortlist, saved })}
        shares="what you told us about yourself, the things you own, your shortlist and your saved answers"
      />
    </Section>
  );
}
