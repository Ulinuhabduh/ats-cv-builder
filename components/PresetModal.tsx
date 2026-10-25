"use client";

import { Modal, Button } from "./ui";
import { RESUME_PRESETS } from "@/lib/sampleData";

export default function PresetModal({
  isOpen,
  onClose,
  onSelectPreset,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (presetId: string) => void;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose Industry Sample Resume"
      description="Select a pre-filled industry sample to start from or use as inspiration. Samples are not validated against a specific ATS."
      maxWidth="max-w-xl"
    >
      <div className="space-y-3">
        {RESUME_PRESETS.map((preset) => (
          <div
            key={preset.id}
            onClick={() => {
              onSelectPreset(preset.id);
              onClose();
            }}
            className="group cursor-pointer rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-600">
                    {preset.name}
                  </h4>
                  <span className="rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700">
                    {preset.role}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {preset.description}
                </p>
              </div>
              <Button variant="outline" className="shrink-0 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900">
                Load Preset
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
