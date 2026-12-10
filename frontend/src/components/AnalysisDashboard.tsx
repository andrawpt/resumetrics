import React, { useState } from 'react';
import type { ResumeAnalysisData } from '../types/resume';
import {
  Check,
  Copy,
  RotateCcw,
  FileText,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

interface AnalysisDashboardProps {
  filename: string;
  data: ResumeAnalysisData;
  onReset: () => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  filename,
  data,
  onReset,
}) => {
  const [copied, setCopied] = useState(false);

  const {
    profile_classification,
    candidate_profile,
    strengths,
    job_recommendations,
    keyword_and_skill_gap,
    actionable_improvements,
  } = data;

  const handleCopySummary = () => {
    const textToCopy = `=== ATS RESUME SUMMARY: ${filename} ===\nHeadline: ${candidate_profile.headline}\nCareer Stage: ${profile_classification.career_stage}\nSummary: ${candidate_profile.summary}\n\nTop Strengths:\n${strengths.map((s) => `- ${s}`).join('\n')}\n\nRecommended Roles:\n${job_recommendations.map((j) => `- ${j.role} (${j.match_score} match)`).join('\n')}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-[94vw] lg:max-w-[92vw] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-6 xl:gap-8">
      <header className="animate-dossier-item stagger-1 bg-surface border border-rule rounded-xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(17,19,24,0.04)]">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted mb-2 break-words">
              <FileText size={14} className="shrink-0 text-accent" />
              <span>{filename}</span>
              <span aria-hidden="true">·</span>
              <span>{profile_classification.career_stage}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-[-0.02em] leading-[1.15] text-ink mb-2">
              {candidate_profile.headline || 'Resume analysis & career dossier'}
            </h1>

            {candidate_profile.summary && (
              <p className="text-sm sm:text-base text-ink-muted leading-[1.6] max-w-[65ch]">
                {candidate_profile.summary}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rule-strong bg-surface hover:bg-canvas text-ink text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check size={14} className="text-accent" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy summary'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-blue-900 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={14} />
              <span>Analyze another</span>
            </button>
          </div>
        </div>
      </header>

      <div className="animate-dossier-item stagger-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-surface border border-rule rounded-xl p-6 sm:p-7">
          <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink mb-5">
            Role recommendations & match score
          </h2>

          <div className="divide-y divide-rule">
            {job_recommendations.map((job, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                <div className="px-2.5 py-1.5 rounded-lg bg-accent-soft border border-accent/15 text-accent font-semibold text-sm tabular-nums shrink-0 whitespace-nowrap">
                  {job.match_score}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mb-1">
                    <h3 className="text-base font-semibold text-ink leading-[1.35]">
                      {job.role}
                    </h3>
                    <span className="text-xs font-medium text-ink-subtle">
                      {job.seniority_level}
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted leading-[1.55] max-w-[60ch]">
                    {job.match_reason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface border border-rule rounded-xl p-6 sm:p-7">
          <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink mb-5">
            Verifiable strengths
          </h2>

          <ul className="space-y-3.5">
            {strengths.map((strength, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm leading-[1.55] text-ink">
                <CheckCircle2 size={17} className="text-emerald-700 shrink-0 mt-0.5" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="animate-dossier-item stagger-3 bg-surface border border-rule rounded-xl p-6 sm:p-7">
        <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink mb-5">
          Skill matrix & gap analysis
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-ink mb-3 flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-700 shrink-0" />
              <span>Demonstrated skills</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {keyword_and_skill_gap.demonstrated_skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2.5 py-1.5 rounded-md bg-canvas border border-rule text-ink text-xs font-medium max-w-full whitespace-normal break-words leading-[1.45]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-ink mb-3 flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-700 shrink-0" />
              <span>Critical gaps for employment</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {keyword_and_skill_gap.critical_gaps_for_employment.map((gap, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2.5 py-1.5 rounded-md bg-amber-50 border border-amber-200/80 text-amber-950 text-xs font-medium max-w-full whitespace-normal break-words leading-[1.45]"
                >
                  {gap}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="animate-dossier-item stagger-4 bg-surface border border-rule rounded-xl p-6 sm:p-7">
        <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink mb-5">
          Actionable improvements
        </h2>

        <div className="divide-y divide-rule">
          {actionable_improvements.map((item, idx) => (
            <div
              key={idx}
              className="py-5 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6"
            >
              <div className="md:col-span-3 min-w-0">
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-accent-soft text-accent max-w-full whitespace-normal break-words leading-[1.4]">
                  {item.section}
                </span>
              </div>

              <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-semibold text-ink-subtle mb-1">
                    Identified issue
                  </div>
                  <p className="text-sm text-ink-muted leading-[1.55]">
                    {item.identified_issue}
                  </p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-ink mb-1">
                    Recommended action
                  </div>
                  <p className="text-sm text-ink leading-[1.55]">
                    {item.recommended_action}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
