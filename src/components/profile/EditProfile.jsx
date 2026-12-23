"use client";

import { useState } from "react";
import { Check, Loader2, Upload } from "lucide-react";
import { useAccount } from "@/lib/profile";
import { USERNAME, isUsernameFree } from "@/lib/forum";
import { CATEGORIES, shortLabel } from "@/lib/categories";
import { toast } from "@/components/ui/Toaster";
import { Avatar, COLORS, Choice, Row, Rows, Section, colorOf } from "./parts";

const STATUS = {
  free: "This name is free right now. It's only reserved once you can sign up here.",
  member: "This is a forum member's name. Their public posts and comments show on your profile.",
  unchecked: "We couldn't check whether this name is free. Save again to retry.",
};
const SIZE = 256;

/** Crop to a small square in the browser. The photo is never uploaded. */
async function toPhoto(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // behind see-through images
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  img.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function EditProfile() {
  const { account, setAccount } = useAccount();
  const [form, setForm] = useState({ name: "", username: "", bio: "", city: "", interests: [], ...account });
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [taken, setTaken] = useState(null);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  function save(username, status) {
    const next = { ...form, name: form.name.trim(), bio: form.bio.trim(), city: form.city.trim(), username, status };
    setAccount(next);
    setForm(next);
    setTaken(null);
    toast("Profile saved");
  }

  async function submit(e) {
    e.preventDefault();
    const wanted = form.username.trim().toLowerCase();
    setError("");
    setTaken(null);
    if (!wanted) return save("", undefined);
    if (!USERNAME.test(wanted)) {
      setError("Use 3 to 30 letters, numbers, dots, dashes or underscores.");
      document.getElementById("p-username")?.focus();
      return;
    }
    if (wanted === account.username && account.status !== "unchecked") return save(wanted, account.status);
    setChecking(true);
    try {
      if (await isUsernameFree(wanted)) save(wanted, "free");
      else setTaken(wanted);
    } catch {
      save(wanted, "unchecked");
    } finally {
      setChecking(false);
    }
  }

  async function pickPhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be picked again
    if (!file) return;
    try {
      set("photo", await toPhoto(file));
      setPhotoError("");
    } catch {
      setPhotoError("We couldn't open that picture. Try a JPG or PNG.");
    }
  }

  const sameName = form.username.trim().toLowerCase() === account.username;

  return (
    <Section title="Edit profile" description="Everything here is optional.">
      <form onSubmit={submit} noValidate>
        <fieldset disabled={checking}>
          <Rows>
            <Row label="Photo">
              <div className="flex flex-wrap items-center gap-4">
                <Avatar account={form} className="h-16 w-16 text-2xl" />
                <label className="btn btn-secondary cursor-pointer focus-within:ring-2 focus-within:ring-accent">
                  <Upload className="h-4 w-4" aria-hidden /> {form.photo ? "Change photo" : "Upload photo"}
                  <input type="file" accept="image/*" className="sr-only" onChange={pickPhoto} />
                </label>
                {form.photo && <button type="button" className="btn btn-ghost" onClick={() => set("photo", undefined)}>Remove</button>}
              </div>
              {photoError && <p role="alert" className="mt-3 text-sm text-danger">{photoError}</p>}
            </Row>
            <Row label="Colour" id="p-color" hint="For your cover.">
              <div role="group" aria-labelledby="p-color" className="flex flex-wrap gap-3">
                {COLORS.map((c) => {
                  const on = colorOf(form).id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={c.label}
                      aria-pressed={on}
                      onClick={() => set("color", c.id)}
                      className="flex h-11 w-11 items-center justify-center rounded-full"
                      style={{ background: c.bg, color: c.ink }}
                    >
                      {on && <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden />}
                    </button>
                  );
                })}
              </div>
            </Row>
            <Row label="Name" htmlFor="p-name">
              <input id="p-name" className="input" value={form.name} maxLength={60} autoComplete="name" onChange={(e) => set("name", e.target.value)} />
            </Row>
            <Row label="Username" htmlFor="p-username" hint="Shown next to your name.">
              <input
                id="p-username"
                className="input"
                value={form.username}
                maxLength={30}
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!error || !!taken}
                aria-describedby="p-username-msg"
                onChange={(e) => {
                  set("username", e.target.value);
                  setTaken(null);
                  setError("");
                }}
              />
              <div id="p-username-msg" role="status" className="mt-2 text-sm text-muted">
                {error && <p className="text-danger">{error}</p>}
                {taken && (
                  <p>
                    <span className="text-warn">@{taken} is already taken.</span> Try another, or if it&apos;s yours on the forum,{" "}
                    <button type="button" className="font-medium text-accent hover:underline" onClick={() => save(taken, "member")}>
                      use it and show its public posts
                    </button>
                    .
                  </p>
                )}
                {!error && !taken && sameName && account.status && <p>{STATUS[account.status]}</p>}
              </div>
            </Row>
            <Row label="City" htmlFor="p-city">
              <input id="p-city" className="input" value={form.city} maxLength={60} autoComplete="address-level2" onChange={(e) => set("city", e.target.value)} />
            </Row>
            <Row label="Bio" htmlFor="p-bio" hint={`${form.bio.length} of 160`}>
              <textarea id="p-bio" rows={3} className="input resize-y" value={form.bio} maxLength={160} placeholder="A line or two about you" onChange={(e) => set("bio", e.target.value)} />
            </Row>
            <Row label="Shopping for" id="p-interests" hint="Shown first on your overview.">
              <div role="group" aria-labelledby="p-interests" className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const on = form.interests.includes(c.slug);
                  return (
                    <Choice key={c.slug} selected={on} onClick={() => set("interests", on ? form.interests.filter((s) => s !== c.slug) : [...form.interests, c.slug])}>
                      {shortLabel(c)}
                    </Choice>
                  );
                })}
              </div>
            </Row>
          </Rows>
        </fieldset>
        <button type="submit" className="btn btn-primary btn-lg mt-6" disabled={checking}>
          {checking && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {checking ? "Checking username" : "Save profile"}
        </button>
      </form>
    </Section>
  );
}
