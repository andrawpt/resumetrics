import React from 'react';

interface NavbarProps {
  onReset?: () => void;
  showReset?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onReset, showReset = false }) => {
  return (
    <header className="no-print w-full border-b border-rule bg-canvas/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="w-full max-w-[94vw] lg:max-w-[92vw] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onReset}
          disabled={!showReset}
          className={`flex items-baseline gap-2.5 text-left ${showReset ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <span className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-ink">
            Resumetrics
          </span>
        </button>
      </div>
    </header>
  );
};
