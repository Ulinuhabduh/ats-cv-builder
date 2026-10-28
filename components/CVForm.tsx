"use client";

import { useRef, useState } from "react";
import { useCVStore } from "@/lib/store";
import { SectionId } from "@/lib/types";
import {
  DEFAULT_PROFILE_PHOTO_SIZE,
  MAX_PROFILE_PHOTO_SIZE,
  MAX_PROFILE_PHOTO_DATA_URL_LENGTH,
  MAX_PROFILE_PHOTO_FILE_SIZE,
  MIN_PROFILE_PHOTO_SIZE,
  PROFILE_PHOTO_SIZE_STEP,
  PHOTO_FRAMES,
  isProfilePhotoDataUrl,
  normalizeProfilePhotoSize,
} from "@/lib/profilePhoto";
import {
  Field,
  Input,
  Textarea,
  Section,
  AddButton,
  RemoveButton,
  EntryCard,
  Checkbox,
  Icon,
  IconName,
  Button,
} from "./ui";
import ActionVerbHelper from "./ActionVerbHelper";

async function compressProfilePhoto(file: File): Promise<string> {
  const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!supportedTypes.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > MAX_PROFILE_PHOTO_FILE_SIZE) {
    throw new Error("The original photo must be 8 MB or smaller.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > 40_000_000) {
      throw new Error("This image is too large to process. Choose a smaller photo.");
    }

    const maxDimension = 384;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This photo could not be processed by the browser.");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let quality = 0.86;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > MAX_PROFILE_PHOTO_DATA_URL_LENGTH && quality > 0.5) {
      quality = Math.max(0.5, quality - 0.1);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    if (!isProfilePhotoDataUrl(dataUrl)) {
      throw new Error("The photo could not be compressed enough. Choose a smaller image.");
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
}

export { type SectionId };

export const SECTIONS: { id: SectionId; label: string; icon: IconName }[] = [
  { id: "personal", label: "Personal", icon: "user" },
  { id: "summary", label: "Summary", icon: "sparkles" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "education", label: "Education", icon: "book" },
  { id: "skills", label: "Skills", icon: "code" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "certifications", label: "Certifications", icon: "award" },
  { id: "leadership", label: "Leadership", icon: "users" },
  { id: "publications", label: "Publications", icon: "file" },
  { id: "awards", label: "Awards", icon: "trophy" },
  { id: "memberships", label: "Memberships", icon: "star" },
  { id: "languages", label: "Languages", icon: "globe" },
];

function TimelineSortingHint({ freeText = false }: { freeText?: boolean }) {
  return (
    <p className="mb-3 text-[11px] leading-relaxed text-slate-500">
      Preview and exports show ongoing and recent entries first. {freeText
        ? "Put dates at the end in parentheses, e.g. (2024), (2020–2023), or (Since 2020)."
        : "Use dates like 2024, Jan 2024, or 2024-01 for automatic sorting."} Entries without a recognized date follow the form order.
    </p>
  );
}

export default function CVForm({ active }: { active: SectionId }) {
  const {
    cv,
    updatePersonal,
    setSummary,
    addSkill,
    updateSkill,
    removeSkill,
    moveSkill,
    addExperience,
    updateExperience,
    removeExperience,
    duplicateExperience,
    moveExperience,
    addEducation,
    updateEducation,
    removeEducation,
    duplicateEducation,
    moveEducation,
    addProject,
    updateProject,
    removeProject,
    duplicateProject,
    moveProject,
    addCertification,
    updateCertification,
    removeCertification,
    moveCertification,
    addLanguage,
    updateLanguage,
    removeLanguage,
    moveLanguage,
    addLeadership,
    updateLeadership,
    removeLeadership,
    duplicateLeadership,
    moveLeadership,
    addPublication,
    updatePublication,
    removePublication,
    movePublication,
    setAwards,
    setMemberships,
  } = useCVStore();

  const [showVerbHelper, setShowVerbHelper] = useState(false);
  const [isPhotoProcessing, setIsPhotoProcessing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);
  const p = cv.personal;
  const photoPreview = isProfilePhotoDataUrl(p.photoDataUrl) ? p.photoDataUrl : "";

  const handleProfilePhoto = async (file?: File) => {
    if (!file) return;
    setPhotoError("");
    setIsPhotoProcessing(true);
    try {
      updatePersonal("photoDataUrl", await compressProfilePhoto(file));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "The photo could not be processed.");
    } finally {
      setIsPhotoProcessing(false);
    }
  };

  switch (active) {
    case "personal":
      return (
        <Section
          title="Personal Details"
          desc="Contact information shown prominently at the top of your CV."
          icon={<Icon name="user" className="h-4 w-4" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Full Name">
              <Input
                value={p.fullName}
                onChange={(e) => updatePersonal("fullName", e.target.value)}
                placeholder="e.g. John Smith"
              />
            </Field>
            <Field label="Title / Target Role">
              <Input
                value={p.title}
                onChange={(e) => updatePersonal("title", e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
              />
            </Field>
            <Field label="Email Address">
              <Input
                type="email"
                value={p.email}
                onChange={(e) => updatePersonal("email", e.target.value)}
                placeholder="e.g. john.smith@email.com"
              />
            </Field>
            <Field label="Phone Number">
              <Input
                value={p.phone}
                onChange={(e) => updatePersonal("phone", e.target.value)}
                placeholder="e.g. +1 555 123 4567"
              />
            </Field>
            <Field label="Location (City, Country)">
              <Input
                value={p.location}
                onChange={(e) => updatePersonal("location", e.target.value)}
                placeholder="e.g. San Francisco, CA"
              />
            </Field>
            <Field label="Website / Portfolio">
              <Input
                value={p.website}
                onChange={(e) => updatePersonal("website", e.target.value)}
                placeholder="e.g. yourname.dev"
              />
            </Field>
            <Field label="LinkedIn / GitHub URL" className="sm:col-span-2">
              <Input
                value={p.linkedin}
                onChange={(e) => updatePersonal("linkedin", e.target.value)}
                placeholder="e.g. linkedin.com/in/yourname"
              />
            </Field>
            <div className="sm:col-span-2">
              <label htmlFor="profile-photo-file" className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Profile Photo <span className="font-normal normal-case tracking-normal">(optional)</span>
              </label>
              <input
                ref={photoInputRef}
                id="profile-photo-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-describedby="profile-photo-help"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = "";
                  void handleProfilePhoto(file);
                }}
              />
              <div className="flex flex-wrap items-center gap-3">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Profile photo preview"
                    className="h-16 w-16 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="grid h-16 w-16 place-items-center rounded-full border border-dashed border-slate-300 bg-slate-50 text-slate-400" aria-hidden="true">
                    <Icon name="user" className="h-6 w-6" />
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    icon="upload"
                    disabled={isPhotoProcessing}
                    onClick={() => photoInputRef.current?.click()}
                  >
                    {isPhotoProcessing ? "Optimizing…" : photoPreview ? "Change photo" : "Upload photo"}
                  </Button>
                  {photoPreview && (
                    <Button
                      variant="ghost"
                      icon="trash"
                      disabled={isPhotoProcessing}
                      onClick={() => {
                        updatePersonal("photoDataUrl", "");
                        setPhotoError("");
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
              <p id="profile-photo-help" className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
                JPEG, PNG, or WebP up to 8 MB. Optimized and saved in your browser/project; included in PDF, but not text exports or AI review. A photo may reduce ATS compatibility.
              </p>
              {photoPreview && (
                <fieldset className="mt-3">
                  <legend className="mb-1.5 text-[11px] font-semibold text-slate-600">Photo frame</legend>
                  <div className="flex flex-wrap gap-2">
                    {PHOTO_FRAMES.map(({ value, label }) => {
                      const selected = (p.photoFrame ?? "circle") === value;
                      const shapeClass =
                        value === "circle"
                          ? "rounded-full"
                          : value === "rounded"
                          ? "rounded-lg"
                          : value === "polaroid"
                          ? "rounded-sm border-[3px] border-b-[7px] border-white shadow-sm"
                          : "rounded-none";
                      return (
                        <label
                          key={value}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition focus-within:ring-2 focus-within:ring-indigo-400 ${
                            selected
                              ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="profile-photo-frame"
                            value={value}
                            checked={selected}
                            onChange={() => updatePersonal("photoFrame", value)}
                            className="sr-only"
                          />
                          <span className={`grid h-7 w-7 shrink-0 place-items-center border border-slate-300 bg-slate-200 ${shapeClass}`} aria-hidden="true">
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                          </span>
                          {label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
              {photoPreview && (
                <div className="mt-3 max-w-sm">
                  <div className="flex items-center justify-between">
                    <label htmlFor="profile-photo-size" className="text-[11px] font-semibold text-slate-600">
                      Photo size
                    </label>
                    <span className="text-[10.5px] font-medium text-slate-500">
                      {normalizeProfilePhotoSize(p.photoSize ?? DEFAULT_PROFILE_PHOTO_SIZE)} px
                    </span>
                  </div>
                  <input
                    id="profile-photo-size"
                    type="range"
                    min={MIN_PROFILE_PHOTO_SIZE}
                    max={MAX_PROFILE_PHOTO_SIZE}
                    step={PROFILE_PHOTO_SIZE_STEP}
                    value={normalizeProfilePhotoSize(p.photoSize ?? DEFAULT_PROFILE_PHOTO_SIZE)}
                    onChange={(event) => updatePersonal("photoSize", Number(event.target.value))}
                    aria-describedby="profile-photo-size-help"
                    className="mt-1 w-full cursor-pointer accent-indigo-600"
                  />
                  <div id="profile-photo-size-help" className="flex justify-between text-[10px] text-slate-400">
                    <span>Smaller</span>
                    <span>Larger</span>
                  </div>
                </div>
              )}
              {photoError && <p role="alert" className="mt-1 text-[11px] text-rose-600">{photoError}</p>}
            </div>
          </div>
        </Section>
      );

    case "summary": {
      const words = cv.summary.trim().split(/\s+/).filter(Boolean).length;
      return (
        <Section
          title="Professional Summary"
          desc="2–4 impactful sentences highlighting your experience, key skills & quantifiable achievements."
          icon={<Icon name="sparkles" className="h-4 w-4" />}
          badge={
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                words >= 25 && words <= 90
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : words > 0
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {words} words (ideal: 30–80)
            </span>
          }
        >
          <Textarea
            rows={8}
            value={cv.summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="e.g. Product-minded Senior Frontend Engineer with 5+ years of experience building high-performance web apps..."
          />
        </Section>
      );
    }

    case "experience":
      return (
        <Section
          title="Work Experience"
          desc="Add your positions and use bullet points starting with action verbs."
          icon={<Icon name="briefcase" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.experience.length} {cv.experience.length === 1 ? "entry" : "entries"}
            </span>
          }
          action={
            <Button
              variant={showVerbHelper ? "secondary" : "outline"}
              icon="sparkles"
              onClick={() => setShowVerbHelper((prev) => !prev)}
            >
              {showVerbHelper ? "Hide Action Verbs" : "Action Verbs"}
            </Button>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-4">
            {showVerbHelper && <ActionVerbHelper />}

            {cv.experience.map((e, idx) => (
              <EntryCard
                key={e.id}
                title={e.position || "Untitled Position"}
                subtitle={e.company ? `${e.company} ${e.location ? `· ${e.location}` : ""}` : ""}
                isFirst={idx === 0}
                isLast={idx === cv.experience.length - 1}
                onMoveUp={() => moveExperience(e.id, "up")}
                onMoveDown={() => moveExperience(e.id, "down")}
                onDuplicate={() => duplicateExperience(e.id)}
                onRemove={() => removeExperience(e.id)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Job Position / Role">
                    <Input
                      value={e.position}
                      placeholder="e.g. Senior Frontend Engineer"
                      onChange={(ev) => updateExperience(e.id, { position: ev.target.value })}
                    />
                  </Field>
                  <Field label="Company / Organization">
                    <Input
                      value={e.company}
                      placeholder="e.g. Acme Cloud Corp"
                      onChange={(ev) => updateExperience(e.id, { company: ev.target.value })}
                    />
                  </Field>
                  <Field label="Location">
                    <Input
                      value={e.location}
                      placeholder="e.g. San Francisco, CA (or Remote)"
                      onChange={(ev) => updateExperience(e.id, { location: ev.target.value })}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Start Date">
                      <Input
                        value={e.startDate}
                        placeholder="e.g. Jan 2022"
                        onChange={(ev) => updateExperience(e.id, { startDate: ev.target.value })}
                      />
                    </Field>
                    <Field label="End Date">
                      <Input
                        value={e.current ? "Present" : e.endDate}
                        placeholder="e.g. Dec 2023"
                        disabled={e.current}
                        onChange={(ev) => updateExperience(e.id, { endDate: ev.target.value })}
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Checkbox
                    label="I currently work here (Present)"
                    checked={e.current}
                    onChange={(checked) => updateExperience(e.id, { current: checked })}
                  />
                </div>
                <div className="mt-3">
                  <Field
                    label="Achievements & Responsibilities"
                    hint="One line = one bullet point on CV"
                  >
                    <Textarea
                      rows={5}
                      value={e.bullets.join("\n")}
                      onChange={(ev) =>
                        updateExperience(e.id, { bullets: ev.target.value.split("\n") })
                      }
                      placeholder={
                        "Architected real-time dashboard used by 120,000+ monthly active users.\nElevated Lighthouse performance from 58 to 96 through SSR and lazy loading.\nMentored 4 junior developers and streamlined PR review cycles by 35%."
                      }
                    />
                  </Field>
                </div>
              </EntryCard>
            ))}
            <AddButton onClick={addExperience}>Add Work Experience</AddButton>
          </div>
        </Section>
      );

    case "education":
      return (
        <Section
          title="Education"
          desc="Add your academic degrees, certifications or training background."
          icon={<Icon name="book" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.education.length} {cv.education.length === 1 ? "entry" : "entries"}
            </span>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-4">
            {cv.education.map((e, idx) => (
              <EntryCard
                key={e.id}
                title={e.school || "Untitled Institution"}
                subtitle={[e.degree, e.field].filter(Boolean).join(" in ")}
                isFirst={idx === 0}
                isLast={idx === cv.education.length - 1}
                onMoveUp={() => moveEducation(e.id, "up")}
                onMoveDown={() => moveEducation(e.id, "down")}
                onDuplicate={() => duplicateEducation(e.id)}
                onRemove={() => removeEducation(e.id)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="School / University">
                    <Input
                      value={e.school}
                      placeholder="e.g. UC Berkeley"
                      onChange={(ev) => updateEducation(e.id, { school: ev.target.value })}
                    />
                  </Field>
                  <Field label="Degree">
                    <Input
                      value={e.degree}
                      placeholder="e.g. Bachelor of Science"
                      onChange={(ev) => updateEducation(e.id, { degree: ev.target.value })}
                    />
                  </Field>
                  <Field label="Field of Study / Major">
                    <Input
                      value={e.field}
                      placeholder="e.g. Computer Science"
                      onChange={(ev) => updateEducation(e.id, { field: ev.target.value })}
                    />
                  </Field>
                  <Field label="GPA / Honors (optional)">
                    <Input
                      value={e.gpa}
                      placeholder="e.g. 3.85 / 4.00"
                      onChange={(ev) => updateEducation(e.id, { gpa: ev.target.value })}
                    />
                  </Field>
                  <Field label="Start Year">
                    <Input
                      value={e.startDate}
                      placeholder="e.g. 2016"
                      onChange={(ev) => updateEducation(e.id, { startDate: ev.target.value })}
                    />
                  </Field>
                  <Field label="End Year / Expected">
                    <Input
                      value={e.endDate}
                      placeholder="e.g. 2020"
                      onChange={(ev) => updateEducation(e.id, { endDate: ev.target.value })}
                    />
                  </Field>
                </div>
              </EntryCard>
            ))}
            <AddButton onClick={addEducation}>Add Education Entry</AddButton>
          </div>
        </Section>
      );

    case "skills":
      return (
        <Section
          title="Technical Skills"
          desc="Group your skills by categories (e.g. Languages, Frameworks, Cloud/DevOps) to make your CV easy to parse."
          icon={<Icon name="code" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.skills.length} categories
            </span>
          }
        >
          <div className="space-y-3">
            {cv.skills.map((sk, idx) => (
              <div
                key={sk.id}
                className="group flex flex-col sm:flex-row items-start sm:items-end gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="w-full sm:w-1/3">
                  <Field label="Category / Skill">
                    <Input
                      value={sk.name}
                      placeholder="e.g. Frameworks & Libs"
                      onChange={(ev) => updateSkill(sk.id, { name: ev.target.value })}
                    />
                  </Field>
                </div>
                <div className="w-full sm:flex-1">
                  <Field label="Technologies & Tools (comma-separated)">
                    <Input
                      value={sk.technologies}
                      placeholder="e.g. React, Next.js, Tailwind CSS, Redux"
                      onChange={(ev) => updateSkill(sk.id, { technologies: ev.target.value })}
                    />
                  </Field>
                </div>
                <div className="flex items-center gap-1 self-end sm:self-center pt-2 sm:pt-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSkill(sk.id, "up")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-up" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === cv.skills.length - 1}
                    onClick={() => moveSkill(sk.id, "down")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-down" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSkill(sk.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <AddButton onClick={addSkill}>Add Skill Category</AddButton>
          </div>
        </Section>
      );

    case "projects":
      return (
        <Section
          title="Projects (Optional)"
          desc="Showcase relevant open source projects, client work, or portfolio applications."
          icon={<Icon name="folder" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.projects.length} {cv.projects.length === 1 ? "project" : "projects"}
            </span>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-4">
            {cv.projects.map((pr, idx) => (
              <EntryCard
                key={pr.id}
                title={pr.name || "Untitled Project"}
                subtitle={pr.tech}
                isFirst={idx === 0}
                isLast={idx === cv.projects.length - 1}
                onMoveUp={() => moveProject(pr.id, "up")}
                onMoveDown={() => moveProject(pr.id, "down")}
                onDuplicate={() => duplicateProject(pr.id)}
                onRemove={() => removeProject(pr.id)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Project Name">
                    <Input
                      value={pr.name}
                      placeholder="e.g. PulseUI Design System"
                      onChange={(ev) => updateProject(pr.id, { name: ev.target.value })}
                    />
                  </Field>
                  <Field label="Tech Stack">
                    <Input
                      value={pr.tech}
                      placeholder="e.g. Next.js, TypeScript, Tailwind"
                      onChange={(ev) => updateProject(pr.id, { tech: ev.target.value })}
                    />
                  </Field>
                  <Field label="Project / Repo Link" className="sm:col-span-2">
                    <Input
                      value={pr.link}
                      placeholder="e.g. github.com/yourname/project"
                      onChange={(ev) => updateProject(pr.id, { link: ev.target.value })}
                    />
                  </Field>
                  <Field label="Start Date (optional)">
                    <Input
                      value={pr.startDate || ""}
                      placeholder="e.g. Jan 2024"
                      onChange={(ev) => updateProject(pr.id, { startDate: ev.target.value })}
                    />
                  </Field>
                  <Field label="End Date (optional)">
                    <Input
                      value={pr.current ? "Present" : pr.endDate || ""}
                      placeholder="e.g. Dec 2024"
                      disabled={pr.current}
                      onChange={(ev) => updateProject(pr.id, { endDate: ev.target.value })}
                    />
                  </Field>
                </div>
                <div className="mt-2.5">
                  <Checkbox
                    label="Currently working on this project"
                    checked={pr.current === true}
                    onChange={(checked) => updateProject(pr.id, { current: checked })}
                  />
                </div>
                <div className="mt-3">
                  <Field label="Description & Metrics (one line = one bullet)">
                    <Textarea
                      rows={3}
                      value={pr.bullets.join("\n")}
                      onChange={(ev) =>
                        updateProject(pr.id, { bullets: ev.target.value.split("\n") })
                      }
                      placeholder={
                        "Authored open-source UI kit with 1,200+ GitHub stars and 25K+ monthly downloads.\nAutomated CI/CD pipelines with GitHub Actions for automated visual testing."
                      }
                    />
                  </Field>
                </div>
              </EntryCard>
            ))}
            <AddButton onClick={addProject}>Add Project</AddButton>
          </div>
        </Section>
      );

    case "certifications":
      return (
        <Section
          title="Certifications & Licenses"
          desc="Add industry credentials, cloud certifications, or specialized courses."
          icon={<Icon name="award" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.certifications.length}
            </span>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-3">
            {cv.certifications.map((c, idx) => (
              <div
                key={c.id}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_100px_auto] items-end gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <Field label="Certification Name">
                  <Input
                    value={c.name}
                    placeholder="e.g. AWS Solutions Architect"
                    onChange={(ev) => updateCertification(c.id, { name: ev.target.value })}
                  />
                </Field>
                <Field label="Issuing Organization">
                  <Input
                    value={c.issuer}
                    placeholder="e.g. Amazon Web Services"
                    onChange={(ev) => updateCertification(c.id, { issuer: ev.target.value })}
                  />
                </Field>
                <Field label="Year">
                  <Input
                    value={c.date}
                    placeholder="e.g. 2023"
                    onChange={(ev) => updateCertification(c.id, { date: ev.target.value })}
                  />
                </Field>
                <div className="flex items-center gap-1 pb-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCertification(c.id, "up")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-up" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === cv.certifications.length - 1}
                    onClick={() => moveCertification(c.id, "down")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-down" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCertification(c.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <AddButton onClick={addCertification}>Add Certification</AddButton>
          </div>
        </Section>
      );

    case "leadership":
      return (
        <Section
          title="Leadership & Volunteering"
          desc="Organizations, community chapters, or student government positions."
          icon={<Icon name="users" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.leadership.length}
            </span>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-4">
            {cv.leadership.map((e, idx) => (
              <EntryCard
                key={e.id}
                title={e.position || "Untitled Role"}
                subtitle={e.company}
                isFirst={idx === 0}
                isLast={idx === cv.leadership.length - 1}
                onMoveUp={() => moveLeadership(e.id, "up")}
                onMoveDown={() => moveLeadership(e.id, "down")}
                onDuplicate={() => duplicateLeadership(e.id)}
                onRemove={() => removeLeadership(e.id)}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Leadership Role">
                    <Input
                      value={e.position}
                      placeholder="e.g. Chapter Lead / Organizer"
                      onChange={(ev) => updateLeadership(e.id, { position: ev.target.value })}
                    />
                  </Field>
                  <Field label="Organization / Community">
                    <Input
                      value={e.company}
                      placeholder="e.g. Google Developer Group"
                      onChange={(ev) => updateLeadership(e.id, { company: ev.target.value })}
                    />
                  </Field>
                  <Field label="Location">
                    <Input
                      value={e.location}
                      placeholder="e.g. Jakarta, Indonesia"
                      onChange={(ev) => updateLeadership(e.id, { location: ev.target.value })}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Start">
                      <Input
                        value={e.startDate}
                        placeholder="e.g. 2022"
                        onChange={(ev) => updateLeadership(e.id, { startDate: ev.target.value })}
                      />
                    </Field>
                    <Field label="End">
                      <Input
                        value={e.current ? "Present" : e.endDate}
                        placeholder="e.g. Present"
                        disabled={e.current}
                        onChange={(ev) => updateLeadership(e.id, { endDate: ev.target.value })}
                      />
                    </Field>
                  </div>
                </div>
                <div className="mt-2.5">
                  <Checkbox
                    label="Currently active in this role"
                    checked={e.current}
                    onChange={(checked) => updateLeadership(e.id, { current: checked })}
                  />
                </div>
                <div className="mt-3">
                  <Field label="Impact & Details (one line = one bullet)">
                    <Textarea
                      rows={3}
                      value={e.bullets.join("\n")}
                      onChange={(ev) =>
                        updateLeadership(e.id, { bullets: ev.target.value.split("\n") })
                      }
                      placeholder="Organized monthly meetups for 300+ local tech enthusiasts and coordinated 8 speaker sessions."
                    />
                  </Field>
                </div>
              </EntryCard>
            ))}
            <AddButton onClick={addLeadership}>Add Leadership Role</AddButton>
          </div>
        </Section>
      );

    case "publications":
      return (
        <Section
          title="Publications & Research"
          desc="Academic papers, conference articles, or published technical articles."
          icon={<Icon name="file" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.publications.length}
            </span>
          }
        >
          <TimelineSortingHint />
          <div className="space-y-4">
            {cv.publications.map((p, idx) => (
              <EntryCard
                key={p.id}
                title={p.title || "Untitled Publication"}
                subtitle={p.venue}
                isFirst={idx === 0}
                isLast={idx === cv.publications.length - 1}
                onMoveUp={() => movePublication(p.id, "up")}
                onMoveDown={() => movePublication(p.id, "down")}
                onRemove={() => removePublication(p.id)}
              >
                <div className="space-y-3">
                  <Field label="Publication Title">
                    <Input
                      value={p.title}
                      placeholder="e.g. Scalable Transformer Architectures for Low-Resource Languages"
                      onChange={(ev) => updatePublication(p.id, { title: ev.target.value })}
                    />
                  </Field>
                  <Field label="Authors (comma-separated)">
                    <Input
                      value={p.authors}
                      placeholder="e.g. Smith, J., Doe, A."
                      onChange={(ev) => updatePublication(p.id, { authors: ev.target.value })}
                    />
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_1fr] gap-3">
                    <Field label="Venue / Journal / Conference">
                      <Input
                        value={p.venue}
                        placeholder="e.g. IEEE BigData 2023"
                        onChange={(ev) => updatePublication(p.id, { venue: ev.target.value })}
                      />
                    </Field>
                    <Field label="Year">
                      <Input
                        value={p.year}
                        placeholder="e.g. 2023"
                        onChange={(ev) => updatePublication(p.id, { year: ev.target.value })}
                      />
                    </Field>
                    <Field label="DOI / Link (optional)">
                      <Input
                        value={p.link}
                        placeholder="e.g. doi.org/10.1109/..."
                        onChange={(ev) => updatePublication(p.id, { link: ev.target.value })}
                      />
                    </Field>
                  </div>
                </div>
              </EntryCard>
            ))}
            <AddButton onClick={addPublication}>Add Publication</AddButton>
          </div>
        </Section>
      );

    case "awards":
      return (
        <Section
          title="Honors & Awards"
          desc="One award per line. Include competitions, hackathon wins, scholarships, or academic honors."
          icon={<Icon name="trophy" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.awards.filter((a) => a.trim()).length}
            </span>
          }
        >
          <TimelineSortingHint freeText />
          <Textarea
            rows={6}
            value={cv.awards.join("\n")}
            onChange={(e) => setAwards(e.target.value.split("\n"))}
            placeholder={"1st Place Winner — Silicon Valley Hackathon (2023)\nDean's Honors List — UC Berkeley (2017 – 2019)"}
          />
        </Section>
      );

    case "memberships":
      return (
        <Section
          title="Memberships & Affiliations"
          desc="Professional associations or academic societies (e.g. IEEE, ACM). One per line."
          icon={<Icon name="star" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.memberships.filter((m) => m.trim()).length}
            </span>
          }
        >
          <TimelineSortingHint freeText />
          <Textarea
            rows={5}
            value={cv.memberships.join("\n")}
            onChange={(e) => setMemberships(e.target.value.split("\n"))}
            placeholder={"ACM Professional Member (Since 2020)\nIEEE Computational Intelligence Society"}
          />
        </Section>
      );

    case "languages":
      return (
        <Section
          title="Languages"
          desc="Languages spoken and proficiency levels."
          icon={<Icon name="globe" className="h-4 w-4" />}
          badge={
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
              {cv.languages.length}
            </span>
          }
        >
          <div className="space-y-3">
            {cv.languages.map((l, idx) => (
              <div
                key={l.id}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] items-end gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <Field label="Language">
                  <Input
                    value={l.name}
                    placeholder="e.g. English"
                    onChange={(ev) => updateLanguage(l.id, { name: ev.target.value })}
                  />
                </Field>
                <Field label="Proficiency Level">
                  <Input
                    value={l.level}
                    placeholder="e.g. Native / Fluent / Professional"
                    onChange={(ev) => updateLanguage(l.id, { level: ev.target.value })}
                  />
                </Field>
                <div className="flex items-center gap-1 pb-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveLanguage(l.id, "up")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-up" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === cv.languages.length - 1}
                    onClick={() => moveLanguage(l.id, "down")}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-20 shadow-2xs"
                  >
                    <Icon name="arrow-down" className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLanguage(l.id)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            <AddButton onClick={addLanguage}>Add Language</AddButton>
          </div>
        </Section>
      );
  }
}
