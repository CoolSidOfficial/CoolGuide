"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { useSettings } from "@/lib/profile";
import { KEYS, clearProfile, readStore } from "@/lib/storage";
import { toast } from "@/components/ui/Toaster";
import { Row, Rows, Section } from "./parts";

function Switch({ label, on, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`flex h-8 w-14 items-center rounded-full p-1 transition-colors ${on ? "bg-accent" : "bg-line/[0.18]"}`}
    >
      <span className={`h-6 w-6 rounded-full transition-transform ${on ? "translate-x-6 bg-accent-ink" : "bg-fg"}`} />
    </button>
  );
}

function download() {
  const data = Object.fromEntries(Object.entries(KEYS).map(([name, key]) => [name, readStore(key, null)]));
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "coolguide-profile.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SettingsTab() {
  const { settings, set } = useSettings();
  const [confirm, setConfirm] = useState(false);
  return (
    <Section title="Settings" description="Your profile is saved in this browser only. Your username is sent to our forum to check it and find its public posts. Ask CoolGuide sends parts of your profile only when you ask it something.">
      <Rows>
        <Row label="Bigger text" hint="On every page.">
          <Switch label="Bigger text" on={!!settings.bigText} onChange={(v) => set("bigText", v)} />
        </Row>
        <Row label="White colours" hint="Turn off for dark.">
          <Switch label="White colours" on={settings.theme === "light"} onChange={(v) => set("theme", v ? "light" : "dark")} />
        </Row>
        <Row label="Usage log" hint="Helps us see what works. No name or email.">
          <Switch label="Usage log" on={!settings.noLog} onChange={(v) => set("noLog", !v)} />
        </Row>
        <Row label="Your data" hint="A copy of everything here.">
          <button type="button" className="btn btn-secondary" onClick={download}><Download className="h-4 w-4" aria-hidden /> Download my data</button>
        </Row>
        <Row label="Delete profile" hint="Removes everything here except these settings. It doesn't delete your CoolGuide account.">
          {confirm ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20"
                onClick={() => {
                  clearProfile();
                  setConfirm(false);
                  toast("Profile deleted");
                }}
              >
                Yes, delete it all
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setConfirm(false)}>Keep it</button>
            </div>
          ) : (
            <button type="button" className="btn btn-secondary text-danger" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" aria-hidden /> Delete my profile</button>
          )}
        </Row>
      </Rows>
    </Section>
  );
}
