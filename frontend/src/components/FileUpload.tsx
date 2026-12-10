import React, { useRef, useState } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { FaqSection } from './FaqSection';

interface FileUploadProps {
  onAnalyzeFile: (file: File) => void;
  onUseSample: () => void;
  isLoading: boolean;
  errorMessage: string | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onAnalyzeFile,
  onUseSample,
  isLoading,
  errorMessage,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = (file: File) => {
    setValidationError(null);
    const validExtensions = ['.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg', '.webp'];
    const fileNameLower = file.name.toLowerCase();
    const isValidExt = validExtensions.some((ext) => fileNameLower.endsWith(ext));

    if (!isValidExt) {
      setValidationError('Unsupported file format. Upload a PDF, DOCX, TXT, PNG, JPG, or WEBP file.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setValidationError('This file exceeds the 5 MB limit. Compress or trim it, then try again.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleStartAnalysis = () => {
    if (selectedFile) {
      onAnalyzeFile(selectedFile);
    }
  };

  const activeError = validationError || errorMessage;

  return (
    <div className="w-full">
      <section className="w-full max-w-[94vw] lg:max-w-[92vw] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:min-h-[calc(100vh-4rem)] lg:flex lg:items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 2xl:gap-20 items-center w-full">
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <h1 className="animate-hero-enter stagger-1 font-display text-4xl sm:text-5xl lg:text-[3.25rem] xl:text-[3.5rem] 2xl:text-[4rem] font-medium tracking-[-0.025em] leading-[1.08] text-ink mb-5">
              See how your resume reads before a recruiter does.
            </h1>

            <p className="animate-hero-enter stagger-2 text-base sm:text-lg 2xl:text-xl text-ink-muted leading-[1.6] max-w-[54ch] mb-8">
              Upload your resume to receive a structured diagnostic: realistic role fit, verifiable strengths, missing industry keywords, and specific line-level fixes.
            </p>

            <div className="animate-hero-enter stagger-3 w-full border-t border-rule divide-y divide-rule text-sm">
              <div className="py-3 flex items-baseline justify-between gap-4">
                <span className="font-medium text-ink">Role suitability</span>
                <span className="text-ink-muted text-right">Matched titles & seniority calibration</span>
              </div>
              <div className="py-3 flex items-baseline justify-between gap-4">
                <span className="font-medium text-ink">Skill matrix</span>
                <span className="text-ink-muted text-right">Demonstrated strengths vs. critical gaps</span>
              </div>
              <div className="py-3 flex items-baseline justify-between gap-4">
                <span className="font-medium text-ink">Action plan</span>
                <span className="text-ink-muted text-right">Targeted rewrites per resume section</span>
              </div>
            </div>
          </div>

          <div className="animate-hero-enter stagger-4 lg:col-span-6 w-full">
            <div className="bg-surface border border-rule rounded-xl p-6 sm:p-7 xl:p-8 2xl:p-9 shadow-[0_1px_2px_rgba(17,19,24,0.04),0_12px_28px_rgba(17,19,24,0.04)]">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h2 className="text-base font-semibold text-ink">
                  Upload resume
                </h2>
                <span className="text-xs text-ink-subtle tabular-nums">
                  PDF, DOCX, TXT, or Image · Max 5 MB
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-lg border border-dashed p-7 sm:p-8 text-center cursor-pointer transition-[border-color,background-color,transform] duration-200 ease-[var(--ease-out)] ${
                  isDragging
                    ? 'border-accent bg-accent-soft/60 scale-[1.01]'
                    : 'border-rule-strong bg-canvas/50 hover:border-ink-muted hover:bg-canvas'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                />

                <div
                  className={`w-10 h-10 mx-auto mb-3 rounded-lg bg-surface border border-rule flex items-center justify-center transition-[color,border-color,transform] duration-200 ease-[var(--ease-out)] ${
                    isDragging ? 'text-accent border-accent/40 -translate-y-0.5' : 'text-ink'
                  }`}
                >
                  <Upload size={18} />
                </div>

                <p className="text-sm font-medium text-ink mb-1">
                  Drop your resume here, or browse files
                </p>
                <p className="text-xs text-ink-muted">
                  Processed in-session and never stored permanently.
                </p>
              </div>

              {selectedFile && (
                <div
                  key={`${selectedFile.name}-${selectedFile.lastModified}`}
                  className="enter-panel mt-4 flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg bg-accent-soft/50 border border-accent/20"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-md bg-surface border border-rule flex items-center justify-center text-accent shrink-0">
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="text-sm font-medium text-ink truncate">
                        {selectedFile.name}
                      </div>
                      <div className="text-xs text-ink-muted tabular-nums">
                        {formatFileSize(selectedFile.size)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    aria-label="Remove selected file"
                    className="btn-tactile p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-surface cursor-pointer shrink-0"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {activeError && (
                <div
                  role="alert"
                  className="enter-panel mt-4 flex items-start gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm leading-[1.5]"
                >
                  <AlertCircle size={16} className="text-red-700 shrink-0 mt-0.5" />
                  <span>{activeError}</span>
                </div>
              )}

              <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  disabled={!selectedFile || isLoading}
                  onClick={handleStartAnalysis}
                  className={`btn-tactile flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap ${
                    selectedFile && !isLoading
                      ? 'bg-accent text-white hover:bg-blue-900 cursor-pointer'
                      : 'bg-rule text-ink-subtle cursor-not-allowed'
                  }`}
                >
                  {isLoading ? 'Analyzing resume…' : 'Analyze resume'}
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={onUseSample}
                  className="btn-tactile px-4 py-2.5 rounded-lg border border-rule-strong bg-surface text-ink hover:bg-canvas text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  Use sample resume
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />
    </div>
  );
};
