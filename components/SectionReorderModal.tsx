"use client";

import { useState } from "react";
import { useCVStore } from "@/lib/store";
import { SectionId } from "@/lib/types";
import { getDefaultSectionOrder, getSectionOrder } from "@/lib/cvSections";
import { SECTIONS } from "./CVForm";
import { Modal, Button, Icon, useToast } from "./ui";

type DropPosition = "before" | "after";

export default function SectionReorderModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { cv, setSectionOrder, toggleSectionVisibility } = useCVStore();
  const { showToast } = useToast();
  const [draggedSection, setDraggedSection] = useState<SectionId | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    sectionId: SectionId;
    position: DropPosition;
  } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const currentOrder = getSectionOrder(cv);
  const hidden = cv.hiddenSections || [];

  const moveByKeyboard = (sectionId: SectionId, direction: "up" | "down") => {
    const index = currentOrder.indexOf(sectionId);
    const target = direction === "up" ? index - 1 : index + 1;
    if (
      sectionId === "personal" ||
      index < 0 ||
      target < 0 ||
      target >= currentOrder.length ||
      currentOrder[target] === "personal"
    ) return;

    const copy = [...currentOrder];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSectionOrder(copy);
    const label = SECTIONS.find((section) => section.id === sectionId)?.label ?? sectionId;
    setAnnouncement(`${label} moved to position ${target + 1} of ${copy.length}.`);
  };

  const reorderByDrop = (
    sourceId: SectionId,
    targetId: SectionId,
    position: DropPosition
  ) => {
    if (sourceId === "personal" || targetId === "personal" || sourceId === targetId) return;

    const copy = currentOrder.filter((id) => id !== sourceId);
    const targetIndex = copy.indexOf(targetId);
    if (targetIndex < 0 || copy.length === currentOrder.length) return;

    copy.splice(targetIndex + (position === "after" ? 1 : 0), 0, sourceId);
    setSectionOrder(copy);

    const label = SECTIONS.find((section) => section.id === sourceId)?.label ?? sourceId;
    setAnnouncement(`${label} moved to position ${copy.indexOf(sourceId) + 1} of ${copy.length}.`);
  };

  const handleResetOrder = () => {
    setSectionOrder(getDefaultSectionOrder(cv.template));
    showToast("Section order reset to the template default.");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reorder & Organize CV Sections"
      description="Personal details stay at the top. Drag other grips or focus one and use ↑ / ↓ to reorder."
      maxWidth="max-w-md"
    >
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <div role="list" aria-label="CV sections" className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
        {currentOrder.map((sectionId, idx) => {
          const sec = SECTIONS.find((s) => s.id === sectionId);
          if (!sec) return null;
          const isHidden = hidden.includes(sectionId);
          const dropPosition = dropTarget?.sectionId === sectionId ? dropTarget.position : null;

          return (
            <div
              key={sectionId}
              role="listitem"
              onDragOver={(event) => {
                if (!draggedSection || draggedSection === sectionId || sectionId === "personal") return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";

                const rect = event.currentTarget.getBoundingClientRect();
                const position = event.clientY < rect.top + rect.height / 2 ? "before" : "after";
                setDropTarget((current) =>
                  current?.sectionId === sectionId && current.position === position
                    ? current
                    : { sectionId, position }
                );
              }}
              onDrop={(event) => {
                event.preventDefault();
                const sourceId = (event.dataTransfer.getData("text/plain") || draggedSection) as SectionId | null;
                if (sourceId && currentOrder.includes(sourceId)) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const position = event.clientY < rect.top + rect.height / 2 ? "before" : "after";
                  reorderByDrop(sourceId, sectionId, position);
                }
                setDraggedSection(null);
                setDropTarget(null);
              }}
              className={`relative flex items-center justify-between rounded-xl border p-2.5 transition ${
                isHidden
                  ? "border-slate-100 bg-slate-50 opacity-60"
                  : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-2xs"
              } ${draggedSection === sectionId ? "opacity-40" : ""} ${dropPosition ? "bg-slate-50" : ""}`}
            >
              {dropPosition && (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-3 right-3 h-0.5 rounded-full bg-brand-600 ${
                    dropPosition === "before" ? "top-0" : "bottom-0"
                  }`}
                />
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">
                  {idx + 1}
                </span>
                <span className="flex items-center gap-2 text-xs font-bold text-slate-800 truncate">
                  <Icon name={sec.icon} className="h-3.5 w-3.5 text-slate-500" />
                  {sec.label}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {/* Visibility Toggle */}
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(sectionId)}
                  title={isHidden ? "Show on CV" : "Hide from CV"}
                  className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <Icon
                    name={isHidden ? "eye-off" : "eye"}
                    className={`h-3.5 w-3.5 ${isHidden ? "text-slate-400" : "text-emerald-600"}`}
                  />
                </button>

                <button
                  type="button"
                  disabled={sectionId === "personal"}
                  draggable={sectionId !== "personal"}
                  aria-label={sectionId === "personal"
                    ? "Personal details stay at the top of the CV."
                    : `Reorder ${sec.label}. Drag to move, or use the up and down arrow keys when focused.`}
                  aria-keyshortcuts="ArrowUp ArrowDown"
                  title={sectionId === "personal" ? "Personal details stay at the top" : "Drag to reorder · use ↑ / ↓ when focused"}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                      event.preventDefault();
                      moveByKeyboard(sectionId, event.key === "ArrowUp" ? "up" : "down");
                    }
                  }}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", sectionId);
                    setDraggedSection(sectionId);
                    setDropTarget(null);
                  }}
                  onDragEnd={() => {
                    setDraggedSection(null);
                    setDropTarget(null);
                  }}
                  className="grid h-7 w-7 shrink-0 cursor-grab place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Icon name="grid" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={handleResetOrder} className="text-xs text-slate-500">
          Reset to Default
        </Button>
        <Button variant="primary" onClick={onClose}>
          Save Order
        </Button>
      </div>
    </Modal>
  );
}
