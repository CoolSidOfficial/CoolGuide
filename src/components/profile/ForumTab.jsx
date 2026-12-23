"use client";

import { MessageCircle, MessagesSquare } from "lucide-react";
import { EXTERNAL } from "@/lib/site";
import { useAccount } from "@/lib/profile";
import { postHref, useForumList } from "@/lib/forum";
import StatePanel from "@/components/ui/StatePanel";
import { Section, fmtDate } from "./parts";

const COPY = {
  posts: { icon: MessagesSquare, none: "No posts yet", hint: "Ask a question or share what a product is really like to live with." },
  comments: { icon: MessageCircle, none: "No comments yet", hint: "Reply to someone on the forum and it will show up here." },
};

const ForumLink = () => (
  <a href={EXTERNAL.forum} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Open the forum</a>
);

function Item({ kind, item }) {
  const post = kind === "posts" ? item : item.post;
  const replies = item.commentsCount ?? 0;
  return (
    <li>
      <a href={postHref(post)} target="_blank" rel="noopener noreferrer" className="card card-interactive block p-5">
        {kind === "comments" && <p className="text-sm text-subtle">{item.parentComment ? "Replied in" : "Commented on"} {post.title}</p>}
        {kind === "posts" && <h3 className="break-words font-semibold">{post.title}</h3>}
        <p className={`mt-1 line-clamp-3 whitespace-pre-line break-words ${kind === "posts" ? "text-sm text-muted" : ""}`}>{item.content}</p>
        <p className="mt-3 text-xs text-subtle">
          {fmtDate(item.createdAt)}
          {kind === "posts" && ` · ${replies} ${replies === 1 ? "comment" : "comments"}`}
        </p>
      </a>
    </li>
  );
}

function List({ kind, username }) {
  const { loading, items, error, retry } = useForumList(username, kind);
  const { icon, none, hint } = COPY[kind];

  if (loading) return <div role="status" aria-label="Loading" className="space-y-3"><div className="skeleton h-28" /><div className="skeleton h-28" /></div>;
  if (error) {
    return (
      <StatePanel tone="error" title={`We couldn't load your ${kind}`} description="The forum didn't answer properly. Nothing has been lost.">
        <button type="button" className="btn btn-secondary" onClick={retry}>Try again</button>
      </StatePanel>
    );
  }
  if (!items.length) return <StatePanel icon={icon} title={none} description={hint}><ForumLink /></StatePanel>;
  return (
    <>
      <ul className="grid gap-3">{items.map((i) => <Item key={i._id} kind={kind} item={i} />)}</ul>
      {items.length === 50 && <p className="mt-4 text-sm text-subtle">Showing the latest 50.</p>}
    </>
  );
}

function Body({ kind, account }) {
  const { icon, none, hint } = COPY[kind];
  if (!account.username) {
    return (
      <StatePanel icon={icon} title="Pick a username first" description={`Then your forum ${kind} will show up here.`}>
        <a href="#edit" className="btn btn-primary">Choose a username</a>
      </StatePanel>
    );
  }
  // Nobody has this name on the forum, so there is nothing to fetch.
  if (account.status === "free") return <StatePanel icon={icon} title={none} description={hint}><ForumLink /></StatePanel>;
  return <List key={account.username} kind={kind} username={account.username} />;
}

export default function ForumTab({ kind }) {
  const { account } = useAccount();
  return (
    <Section title={kind === "posts" ? "Posts" : "Comments"} description={account.username ? `Public ${kind} by @${account.username} on the forum.` : undefined}>
      <Body kind={kind} account={account} />
    </Section>
  );
}
