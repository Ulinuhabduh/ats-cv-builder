"use client";

import { CVData } from "@/lib/types";
import {
  downloadProject,
  downloadPlainText,
  downloadMarkdown,
  generatePlainText,
} from "@/lib/projectIO";
import { Modal, Button, Icon, useToast } from "./ui";

export default function ExportModal({
  isOpen,
  onClose,
  cv,
  jobDescription,
}: {
  isOpen: boolean;
  onClose: () => void;
  cv: CVData;
  jobDescription: string;
}) {
  const { showToast } = useToast();

  const plainText = generatePlainText(cv);

  const handleCopyText = () => {
    navigator.clipboard.writeText(plainText);
    showToast("Plain text resume copied to clipboard!");
  };

  const handlePrintPDF = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Export & Download Resume"
      description="Choose a resume format. Use plain text for text-only application fields and PDF when you need to preserve layout; parser behavior varies by platform."
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        {/* PDF Option Card */}
        <div className="rounded-2xl border border-brand-200/80 bg-brand-50/40 p-4">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white shadow-xs">
                <Icon name="download" className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Print-ready PDF
                </h4>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  Selectable text in an A4 layout. Check the print preview before downloading; layout and parsing can vary by browser and ATS.
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Icon name="info" className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                  <span>
                    Print Setting: Set <b className="text-slate-800">Destination: Save as PDF</b> and keep <b className="text-slate-800">Margins: Default</b>.
                  </span>
                </div>
              </div>
            </div>
            <Button variant="primary" onClick={handlePrintPDF} className="shrink-0 px-4 py-2 w-full sm:w-auto">
              Print / PDF
            </Button>
          </div>
        </div>

        {/* Formats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Plain Text */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Icon name="clipboard" className="h-4 w-4 text-emerald-600" />
                  Plain Text (TXT)
              </div>
              <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                Best for text-only application fields and a simple, linear reading order.
              </p>
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              <Button variant="secondary" onClick={handleCopyText} className="w-full text-[11px] py-1.5">
                Copy Text
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  downloadPlainText(cv);
                  showToast("TXT file downloaded!");
                }}
                className="w-full text-[11px] py-1.5"
              >
                Download .txt
              </Button>
            </div>
          </div>

          {/* Project JSON */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Icon name="save" className="h-4 w-4 text-indigo-600" />
                Project Backup
              </div>
              <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                Save full project as an editable .json file to reload or continue editing later.
              </p>
            </div>
            <div className="mt-3">
              <Button
                variant="outline"
                onClick={() => {
                  downloadProject(cv, jobDescription);
                  showToast("Project saved as .cvproj.json!");
                }}
                className="w-full text-[11px] py-1.5"
              >
                Download .json
              </Button>
            </div>
          </div>

          {/* Markdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Icon name="file" className="h-4 w-4 text-amber-600" />
                Markdown (.md)
              </div>
              <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                Markdown for GitHub, Notion, or personal notes; use PDF or TXT for job applications.
              </p>
            </div>
            <div className="mt-3">
              <Button
                variant="outline"
                onClick={() => {
                  downloadMarkdown(cv);
                  showToast("Markdown downloaded!");
                }}
                className="w-full text-[11px] py-1.5"
              >
                Download .md
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
