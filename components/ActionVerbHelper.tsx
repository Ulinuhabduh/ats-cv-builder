"use client";

import { useState } from "react";
import { ACTION_VERB_CATEGORIES, BULLET_FORMULAS } from "@/lib/actionVerbs";
import { Icon, useToast } from "./ui";

export default function ActionVerbHelper({
  onSelectVerb,
}: {
  onSelectVerb?: (verb: string) => void;
}) {
  const [search, setSearch] = useState("");
  const { showToast } = useToast();

  const filteredCategories = ACTION_VERB_CATEGORIES.map((cat) => {
    const verbs = cat.verbs.filter((v) =>
      v.toLowerCase().includes(search.toLowerCase())
    );
    return { ...cat, verbs };
  }).filter((cat) => cat.verbs.length > 0);

  const handleVerbClick = (verb: string) => {
    if (onSelectVerb) {
      onSelectVerb(verb);
    } else {
      navigator.clipboard.writeText(verb);
      showToast(`Copied "${verb}" to clipboard!`);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-brand-200/80 bg-brand-50/40 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand-100 text-brand-700">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
          </span>
          <h4 className="text-xs font-bold text-slate-900">
            Power Action Verbs & Bullet Formulas
          </h4>
        </div>
        <span className="text-[11px] text-slate-500 font-medium">Click to insert / copy</span>
      </div>

      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search action verbs (e.g. Led, Built, Meningkatkan)..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:outline-none shadow-2xs"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <Icon name="x" className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Verbs grid */}
      <div className="max-h-48 overflow-y-auto space-y-3 pr-1">
        {filteredCategories.map((cat) => (
          <div key={cat.category}>
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold tracking-wider text-slate-600 uppercase">
              <span>{cat.category}</span>
              <span className="text-slate-400 font-normal">{cat.categoryIndo}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cat.verbs.map((verb) => (
                <button
                  key={verb}
                  type="button"
                  onClick={() => handleVerbClick(verb)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 active:scale-95 shadow-2xs"
                >
                  {verb}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Formula Tips */}
      <div className="border-t border-brand-200/60 pt-3">
        <div className="rounded-xl bg-white p-3 border border-brand-100 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-800">
            💡 {BULLET_FORMULAS[0].name}:
          </p>
          <p className="mt-0.5 text-[11px] italic text-brand-700 font-medium">
            "{BULLET_FORMULAS[0].formula}"
          </p>
          <p className="mt-1 text-[10.5px] text-slate-500 leading-relaxed">
            Ex: {BULLET_FORMULAS[0].example}
          </p>
        </div>
      </div>
    </div>
  );
}
