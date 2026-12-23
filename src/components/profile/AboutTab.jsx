"use client";

import { useAbout } from "@/lib/profile";
import { ABOUT_QUESTIONS } from "@/lib/about";
import { Choice, Row, Rows, Section } from "./parts";

export default function AboutTab() {
  const { about, choose } = useAbout();
  return (
    <Section title="About you" description="Your answers become the words on your cover. Skip any you like. Discover doesn't use them yet.">
      <Rows>
        {ABOUT_QUESTIONS.map(({ key, q, options }) => (
          <Row key={key} label={q} id={`about-${key}`}>
            <div role="group" aria-labelledby={`about-${key}`} className="flex flex-wrap gap-2">
              {options.map((o) => (
                <Choice key={o.value} selected={about[key] === o.value} onClick={() => choose(key, o.value)}>{o.label}</Choice>
              ))}
            </div>
          </Row>
        ))}
      </Rows>
    </Section>
  );
}
