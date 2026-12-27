"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  Bookmark, Gift, GitCompareArrows, House, MapPin, MessageCircle, MessagesSquare, Package, Pencil, Settings, SlidersHorizontal, Sparkles, UserRound,
} from "lucide-react";
import { useAbout, useAccount } from "@/lib/profile";
import { aboutPhrases } from "@/lib/about";
import { useHydrated } from "@/lib/storage";
import { Avatar, colorOf } from "./parts";
import Overview from "./Overview";
import EditProfile from "./EditProfile";
import AboutTab from "./AboutTab";
import AskTab from "./AskTab";
import { Comparisons, SavedAnswers, Shortlist } from "./Saved";
import Owned from "./Owned";
import ForumTab from "./ForumTab";
import RewardsTab from "./RewardsTab";
import SettingsTab from "./SettingsTab";

// Ids are used in links from other pages (/profile#shortlist), so keep them.
const GROUPS = [
  ["You", [
    { id: "overview", label: "Overview", icon: House, view: <Overview /> },
    { id: "about", label: "About you", icon: UserRound, view: <AboutTab /> },
    { id: "ask", label: "Ask CoolGuide", icon: Sparkles, view: <AskTab /> },
    { id: "edit", label: "Edit profile", icon: Pencil, view: <EditProfile /> },
  ]],
  ["Products", [
    { id: "shortlist", label: "Shortlist", icon: Bookmark, view: <Shortlist /> },
    { id: "comparisons", label: "Comparisons", icon: GitCompareArrows, view: <Comparisons /> },
    { id: "preferences", label: "Saved answers", icon: SlidersHorizontal, view: <SavedAnswers /> },
    { id: "owned", label: "Things I own", icon: Package, view: <Owned /> },
  ]],
  ["Community", [
    { id: "posts", label: "Posts", icon: MessagesSquare, view: <ForumTab key="posts" kind="posts" /> },
    { id: "comments", label: "Comments", icon: MessageCircle, view: <ForumTab key="comments" kind="comments" /> },
    { id: "rewards", label: "Rewards", icon: Gift, view: <RewardsTab /> },
  ]],
  ["Account", [{ id: "settings", label: "Settings", icon: Settings, view: <SettingsTab /> }]],
];
const PAGES = GROUPS.flatMap(([, items]) => items);

// The open page lives in the address, so it can be linked to and Back works.
function subscribeHash(callback) {
  window.addEventListener("hashchange", callback);
  window.addEventListener("popstate", callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener("popstate", callback);
  };
}
const useHash = () => useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");

/** The cover is the person: their own answers, in big type. */
function Cover() {
  const { account } = useAccount();
  const { about } = useAbout();
  const phrases = aboutPhrases(about);
  const c = colorOf(account);
  return (
    <header>
      <div className="rounded-[2rem] px-6 pb-20 pt-8 sm:px-10 sm:pb-24 sm:pt-10" style={{ background: c.bg, color: c.ink }}>
        <p className="max-w-4xl text-balance font-display text-[clamp(1.5rem,3.2vw,2.75rem)] font-semibold leading-[1.12] tracking-[-0.03em]">
          {phrases.length ? phrases.map((p) => `${p[0].toUpperCase()}${p.slice(1)}.`).join(" ") : "Tell us how you live, and this becomes you."}
        </p>
        {!phrases.length && (
          <a href="#about" className="btn mt-5 hover:opacity-90" style={{ background: c.ink, color: c.bg }}>Answer 7 quick questions</a>
        )}
      </div>
      <div className="-mt-12 flex flex-col gap-4 px-6 sm:-mt-10 sm:flex-row sm:items-end sm:gap-6 sm:px-10">
        <Avatar account={account} className="h-24 w-24 border-[6px] border-canvas text-4xl sm:h-32 sm:w-32 sm:text-5xl" />
        <div className="min-w-0 flex-1">
          <h1 className="break-words font-display text-3xl font-semibold tracking-tight sm:text-4xl">{account.name || account.username || "Your profile"}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
            {account.username && <span className="break-all">@{account.username}</span>}
            {account.city && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden />{account.city}</span>}
            {!account.username && !account.city && <span>Add your name, photo and username</span>}
          </p>
        </div>
        <a href="#edit" className="btn btn-secondary self-start sm:self-end"><Pencil className="h-4 w-4" aria-hidden /> Edit profile</a>
      </div>
      {account.bio && <p className="mt-5 max-w-2xl whitespace-pre-line break-words px-6 leading-relaxed text-fg/90 sm:px-10">{account.bio}</p>}
    </header>
  );
}

function Menu({ current }) {
  const nav = useRef(null);
  // On phones the menu scrolls sideways: keep the open page's link in sight.
  useEffect(() => {
    const el = nav.current?.querySelector("[aria-current]");
    if (el) nav.current.scrollLeft = el.offsetLeft - 20;
  }, [current]);
  return (
    <nav
      ref={nav}
      aria-label="Profile"
      className="scrollbar-none sticky top-16 z-20 -mx-5 flex gap-1 overflow-x-auto border-b border-line/[0.08] bg-canvas px-5 py-2 sm:-mx-8 sm:px-8 lg:top-24 lg:mx-0 lg:block lg:space-y-5 lg:self-start lg:border-0 lg:p-0"
    >
      {GROUPS.map(([group, items]) => (
        <div key={group} className="contents lg:block">
          <p className="hidden px-3 pb-1 text-sm text-subtle lg:block">{group}</p>
          <ul className="contents lg:block">
            {items.map(({ id, label, icon: Icon }) => (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  aria-current={current === id ? "page" : undefined}
                  className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    current === id ? "bg-elevated text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${current === id ? "text-accent" : ""}`} aria-hidden /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function ProfileView() {
  const hydrated = useHydrated();
  const hash = useHash();
  const page = PAGES.find((p) => p.id === hash) ?? PAGES[0];
  const content = useRef(null);
  const shown = useRef(null);

  // Opening another page from further down starts at its top, not halfway in.
  useEffect(() => {
    if (!hydrated) return;
    if (shown.current && shown.current !== page.id && content.current.getBoundingClientRect().top < 0) content.current.scrollIntoView();
    shown.current = page.id;
  }, [hydrated, page.id]);

  if (!hydrated) return <div className="skeleton h-96 rounded-card" aria-hidden />;
  return (
    <>
      <Cover />
      <div className="mt-10 grid gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
        <Menu current={page.id} />
        <div ref={content} className="min-h-[28rem] min-w-0 scroll-mt-36 lg:scroll-mt-24">{page.view}</div>
      </div>
    </>
  );
}
