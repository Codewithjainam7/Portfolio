"use client";

import {
  Award,
  Box,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useState } from "react";
import { PORTFOLIO_DATA, ProjectItem } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";

interface LiteModeViewProps {
  onEnable3DMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function LiteModeView({
  onEnable3DMode,
  soundEnabled,
  onToggleSound,
}: LiteModeViewProps) {
  const [activeSkillCat, setActiveSkillCat] = useState(
    PORTFOLIO_DATA.skills[0].id
  );
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(
    null
  );
  const [emailCopied, setEmailCopied] = useState(false);

  const currentSkillCategory =
    PORTFOLIO_DATA.skills.find((c) => c.id === activeSkillCat) ??
    PORTFOLIO_DATA.skills[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      setEmailCopied(true);
      roomAudio.playTick(680, 0.05);
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050507] text-[#f5f7fa]">
      {/* Subtle architectural dark-mode radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(34,211,238,0.09),transparent_38%),radial-gradient(circle_at_85%_18%,rgba(139,92,246,0.09),transparent_40%)]"
      />

      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050507]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <a
            href="#intro"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#f5f7fa]"
          >
            <span className="h-2 w-2 rounded-full bg-[#22d3ee]" />
            <span>{PORTFOLIO_DATA.profile.brand}</span>
          </a>

          <nav
            aria-label="2D portfolio sections"
            className="hidden items-center gap-6 text-xs font-medium text-[#9ca3b2] md:flex"
          >
            <a href="#intro" className="hover:text-[#f5f7fa]">
              Intro
            </a>
            <a href="#skills" className="hover:text-[#f5f7fa]">
              Skills
            </a>
            <a href="#projects" className="hover:text-[#f5f7fa]">
              Projects
            </a>
            <a href="#experience" className="hover:text-[#f5f7fa]">
              Experience
            </a>
            <a href="#contact" className="hover:text-[#f5f7fa]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute ambient audio" : "Enable ambient audio"}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                soundEnabled
                  ? "border-[#22d3ee]/45 bg-[#22d3ee]/15 text-[#f5f7fa]"
                  : "border-white/10 bg-white/5 text-[#9ca3b2] hover:text-[#f5f7fa]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#22d3ee]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Sound on" : "Sound"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                roomAudio.playTick(560, 0.05);
                onEnable3DMode();
              }}
              className="flex items-center gap-1.5 rounded-full bg-[#22d3ee] px-3.5 py-1.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Enter 3D Room</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-20 px-4 py-14 sm:px-6 md:py-20">
        {/* Intro Hero */}
        <section
          id="intro"
          className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-md md:grid-cols-[1.4fr_1fr] md:p-10"
        >
          <div>
            <p className="text-xs font-medium text-[#22d3ee]">
              {PORTFOLIO_DATA.profile.location}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#f5f7fa] sm:text-5xl">
              {PORTFOLIO_DATA.profile.name}
            </h1>
            <p className="mt-2 text-base font-medium text-[#c4b5fd] sm:text-lg">
              {PORTFOLIO_DATA.profile.role}
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#9ca3b2] sm:text-base">
              {PORTFOLIO_DATA.profile.bio}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="rounded-lg bg-[#22d3ee] px-4 py-2.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
              >
                Explore projects
              </a>
              <a
                href="#contact"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
              >
                Contact
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#080a10]/80 p-5">
            {PORTFOLIO_DATA.profile.specs.map((spec) => (
              <div
                key={spec.label}
                className="border-b border-white/8 pb-3 last:border-b-0 last:pb-0"
              >
                <div className="text-xs text-[#64748b]">{spec.label}</div>
                <div className="mt-1 text-sm font-medium text-[#f5f7fa]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#f5f7fa]">
                Technical Stack
              </h2>
              <p className="mt-1 text-sm text-[#9ca3b2]">
                {currentSkillCategory.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PORTFOLIO_DATA.skills.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveSkillCat(cat.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    cat.id === currentSkillCategory.id
                      ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#f5f7fa]"
                      : "border-white/10 bg-white/[0.03] text-[#9ca3b2] hover:text-[#f5f7fa]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {currentSkillCategory.items.map((skill) => (
              <div
                key={skill.name}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#f5f7fa]">
                    {skill.name}
                  </h3>
                  <span className="font-mono text-xs text-[#22d3ee]">
                    {skill.proficiency}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b2]">
                  {skill.context}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6]"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#f5f7fa]">
              Selected Work
            </h2>
            <p className="mt-1 text-sm text-[#9ca3b2]">
              Interactive WebGL instruments, developer tooling, and product interfaces
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {PORTFOLIO_DATA.projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-medium"
                      style={{ color: project.accentColor }}
                    >
                      {project.category}
                    </span>
                    <span className="font-mono text-xs text-[#64748b]">
                      {project.year}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-[#f5f7fa]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9ca3b2]">
                    {project.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#cbd5e1]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setInspectedProject(project)}
                    className="text-xs font-semibold text-[#22d3ee] hover:underline"
                  >
                    Read breakdown
                  </button>
                  <div className="flex items-center gap-3">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#cbd5e1] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live
                    </a>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#cbd5e1] hover:text-white"
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      Code
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#f5f7fa]">
              Experience & Milestones
            </h2>
            <p className="mt-1 text-sm text-[#9ca3b2]">
              Timeline of shipped architectures and industry recognition
            </p>
          </div>

          <div className="space-y-4">
            {PORTFOLIO_DATA.experience.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#22d3ee]">
                    {item.type === "award" ? (
                      <Award className="h-3.5 w-3.5 text-[#8b5cf6]" />
                    ) : (
                      <Briefcase className="h-3.5 w-3.5 text-[#22d3ee]" />
                    )}
                    <span>{item.period}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#f5f7fa]">
                    {item.role}
                  </h3>
                  <p className="text-xs text-[#9ca3b2]">{item.organization}</p>
                  <p className="max-w-2xl pt-1 text-sm leading-relaxed text-[#cbd5e1]">
                    {item.summary}
                  </p>
                </div>
                {item.metric && (
                  <span className="shrink-0 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-xs text-[#c4b5fd]">
                    {item.metric}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section
          id="contact"
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-medium text-[#22d3ee]">
                {PORTFOLIO_DATA.profile.availability}
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#f5f7fa]">
                Let&apos;s build something tactile
              </h2>
              <p className="mt-1 text-sm text-[#9ca3b2]">
                {PORTFOLIO_DATA.profile.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#22d3ee] px-4 py-2.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
            >
              {emailCopied ? (
                <>
                  <Check className="h-4 w-4" />
                  Email copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy email
                </>
              )}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5 border-t border-white/10 pt-6">
            {PORTFOLIO_DATA.socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-[#cbd5e1] transition-colors hover:border-[#22d3ee]/50 hover:text-white"
              >
                <span className="font-medium text-[#f5f7fa]">{social.label}</span>
                <span className="text-[#64748b]">{social.handle}</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Project Detail Modal */}
      {inspectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setInspectedProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={inspectedProject.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0a0c13]/95 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="text-xs font-medium"
                  style={{ color: inspectedProject.accentColor }}
                >
                  {inspectedProject.category} ({inspectedProject.year})
                </p>
                <h3 className="mt-1 text-2xl font-semibold text-[#f5f7fa]">
                  {inspectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setInspectedProject(null)}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#9ca3b2] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1]">
              {inspectedProject.details}
            </p>
            <ul className="mt-4 space-y-2">
              {inspectedProject.highlights.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2 text-xs text-[#9ca3b2]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: inspectedProject.accentColor }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex gap-3 border-t border-white/10 pt-4">
              <a
                href={inspectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22d3ee] px-4 py-2 text-xs font-semibold text-[#050507]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open live site
              </a>
              <a
                href={inspectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#f5f7fa]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                View repository
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
