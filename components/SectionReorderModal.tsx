"use client";

import { useCVStore } from "@/lib/store";
import { SectionId } from "@/lib/types";
import { SECTIONS } from "./CVForm";
import { Modal, Button, Icon, useToast } from "./ui";

const DEFAULT_ORDER: SectionId[] = [
  "personal",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "leadership",
  "publications",
  "awards",
  "memberships",
  "languages",
];

export default function SectionReorderModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { cv, setSectionOrder, toggleSectionVisibility } = useCVStore();
  const { showToast } = useToast();

  const currentOrder = cv.sectionOrder && cv.sectionOrder.length > 0 ? cv.sectionOrder : DEFAULT_ORDER;
  const hidden = cv.hiddenSections || [];

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= currentOrder.length) return;
    const copy = [...currentOrder];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setSectionOrder(copy);
  };

  const handleResetOrder = () => {
    setSectionOrder(DEFAULT_ORDER);
    showToast("Section order reset to default standard.");
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reorder & Organize CV Sections"
      description="Click the arrows to rearrange the order in which sections appear on your resume."
      maxWidth="max-w-md"
    >
      <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
        {currentOrder.map((sectionId, idx) => {
          const sec = SECTIONS.find((s) => s.id === sectionId);
          if (!sec) return null;
          const isHidden = hidden.includes(sectionId);

          return (
            <div
              key={sectionId}
              className={`flex items-center justify-between rounded-xl border p-2.5 transition ${
                isHidden
                  ? "border-slate-100 bg-slate-50 opacity-60"
                  : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-2xs"
              }`}
            >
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

                {/* Move Up */}
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, "up")}
                  title="Move section up"
                  className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-20"
                >
                  <Icon name="arrow-up" className="h-3.5 w-3.5" />
                </button>

                {/* Move Down */}
                <button
                  type="button"
                  disabled={idx === currentOrder.length - 1}
                  onClick={() => move(idx, "down")}
                  title="Move section down"
                  className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-20"
                >
                  <Icon name="arrow-down" className="h-3.5 w-3.5" />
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
