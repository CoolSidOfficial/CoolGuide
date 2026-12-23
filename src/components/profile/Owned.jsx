"use client";

import { useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { useOwned } from "@/lib/profile";
import { CATEGORIES, getCategory, shortLabel } from "@/lib/categories";
import { WARRANTIES, warrantyStatus } from "@/lib/owned";
import { CategoryTile } from "@/components/ui/CategoryIcon";
import StatePanel from "@/components/ui/StatePanel";
import { Section, fmtDate } from "./parts";

const EMPTY = { name: "", category: "", bought: "", months: 12 };
const TONE = { soon: "text-warn", ok: "text-accent", ended: "text-subtle", none: "text-subtle" };
const localDay = (s) => new Date(`${s}T00:00`);
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};

function AddForm({ onAdd, onCancel }) {
  const [item, setItem] = useState(EMPTY);
  const field = (key) => ({ id: `o-${key}`, value: item[key], onChange: (e) => setItem((i) => ({ ...i, [key]: e.target.value })) });
  return (
    <form
      className="card mb-6 p-5 sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (item.name.trim()) onAdd({ ...item, name: item.name.trim(), months: Number(item.months) });
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="o-name" className="mb-2 block text-sm font-medium">What is it?</label><input {...field("name")} className="input" required maxLength={80} placeholder="Living room TV" /></div>
        <div>
          <label htmlFor="o-category" className="mb-2 block text-sm font-medium">Kind</label>
          <select {...field("category")} className="input">
            <option value="">Something else</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{shortLabel(c)}</option>)}
          </select>
        </div>
        <div><label htmlFor="o-bought" className="mb-2 block text-sm font-medium">When did you buy it?</label><input {...field("bought")} type="date" max={today()} className="input" /></div>
        <div>
          <label htmlFor="o-months" className="mb-2 block text-sm font-medium">Warranty</label>
          <select {...field("months")} className="input">{WARRANTIES.map(([m, l]) => <option key={m} value={m}>{l}</option>)}</select>
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <button type="submit" className="btn btn-primary">Add it</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Owned() {
  const { list, add, remove } = useOwned();
  const [adding, setAdding] = useState(false);
  const button = <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden /> Add something</button>;
  return (
    <Section title="Things I own" description="Keep track of what you have and when its warranty ends.">
      {adding && <AddForm onCancel={() => setAdding(false)} onAdd={(item) => { add(item); setAdding(false); }} />}
      {list.length > 0 && (
        <ul className="card mb-6 divide-y divide-line/[0.08]">
          {list.map((i) => {
            const w = warrantyStatus(i);
            return (
              <li key={i.id} className="flex items-center gap-4 p-4 sm:p-5">
                <CategoryTile icon={getCategory(i.category)?.icon} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium">{i.name}</p>
                  <p className="text-sm text-subtle">
                    {i.bought && `Bought ${fmtDate(localDay(i.bought))} · `}<span className={TONE[w.state]}>{w.text}</span>
                  </p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${i.name}`} onClick={() => remove(i.id)}><Trash2 className="h-4 w-4" aria-hidden /></button>
              </li>
            );
          })}
        </ul>
      )}
      {!adding && (list.length ? button : <StatePanel icon={Package} title="Nothing here yet" description="Add your TV, fridge or anything else. We'll flag it here when the warranty is about to end.">{button}</StatePanel>)}
    </Section>
  );
}
