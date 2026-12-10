import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

const FAQ_DATA: FaqItem[] = [
  {
    id: 0,
    question: 'How does the AI evaluate my resume?',
    answer:
      'Resumetrics extracts the plain text from your document and evaluates it with AI. It calibrates your experience level, estimates ATS match strength across target roles, and surfaces missing industry keywords alongside concrete rewrites.',
  },
  {
    id: 1,
    question: 'Which file formats and sizes are supported?',
    answer:
      'You can upload PDF, DOCX (Microsoft Word), or plain TXT files up to 5 MB per document.',
  },
  {
    id: 2,
    question: 'Is my resume stored or shared?',
    answer:
      'No. Uploaded documents are processed solely for your active session and are never stored permanently or shared with third parties.',
  },
  {
    id: 3,
    question: 'How long does an analysis take?',
    answer:
      'Evaluation runs in real time and typically finishes in a few seconds, returning role matches, skill gaps, and section-by-section improvements together.',
  },
  {
    id: 4,
    question: 'What if my match score comes back low?',
    answer:
      'Open the “Actionable improvements” section of your report. Each item pairs a specific flaw found in your resume with a direct recommendation you can apply right away.',
  },
];

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<number | null>(0);

  const toggleFaq = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="animate-hero-enter stagger-5 w-full max-w-[94vw] lg:max-w-[92vw] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-rule">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16">
        <div className="lg:col-span-4">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.15] text-ink mb-2">
            Common questions
          </h2>
          <p className="text-sm text-ink-muted leading-[1.6] max-w-[34ch]">
            How parsing, scoring, and privacy work before you upload.
          </p>
        </div>

        <div className="lg:col-span-8 border-t border-rule lg:border-t-0 divide-y divide-rule">
          {FAQ_DATA.map((item) => {
            const isOpen = openId === item.id;

            return (
              <div key={item.id} className="py-4 first:pt-0">
                <button
                  type="button"
                  onClick={() => toggleFaq(item.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer group"
                >
                  <span className="text-base font-medium text-ink group-hover:text-accent transition-colors duration-150 ease">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-ink-muted shrink-0 transition-transform duration-200 ease-[var(--ease-out)] ${
                      isOpen ? 'rotate-180 text-ink' : ''
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-220 ease-[var(--ease-out)] ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm text-ink-muted leading-[1.65] max-w-[65ch] pt-2 pb-1">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
