"use client";

import { Modal, Button } from "./ui";

const SHORTCUTS = [
  { key: "Ctrl / ⌘ + P", action: "Export / Print to PDF" },
  { key: "Ctrl / ⌘ + S", action: "Save Project (.json backup)" },
  { key: "Ctrl / ⌘ + O", action: "Import Project file" },
  { key: "Ctrl / ⌘ + B", action: "Toggle Split / Fullscreen View" },
  { key: "Ctrl / ⌘ + J", action: "Jump to ATS Keyword Scanner" },
  { key: "Ctrl / ⌘ + E", action: "Jump to Resume Editor" },
  { key: "?", action: "Open Keyboard Shortcuts Help" },
  { key: "Esc", action: "Close any modal or dialog" },
];

export default function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Keyboard Shortcuts"
      description="Work faster with keyboard shortcuts."
      maxWidth="max-w-md"
    >
      <div className="space-y-2">
        {SHORTCUTS.map((s, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2 text-xs"
          >
            <span className="text-slate-700 font-medium">{s.action}</span>
            <kbd className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 font-mono shadow-2xs">
              {s.key}
            </kbd>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Got it
        </Button>
      </div>
    </Modal>
  );
}
