import React from 'react';
import { LoadingStageLabel } from './CinematicCamera';

export interface HeroTransitionProps {
  stageLabel: LoadingStageLabel;
  stepIndex: 1 | 2 | 3;
  progress: number;
  fadingToHero: boolean;
  onSkip: () => void;
}

const STEP_TITLES: Record<1 | 2 | 3, string> = {
  1: '1. Map View — Find Salon',
  2: '2. Map Opens',
  3: '3. 3D Salon Build Up',
};

export const HeroTransition: React.FC<HeroTransitionProps> = ({
  stageLabel,
  stepIndex,
  progress,
  fadingToHero,
  onSkip,
}) => {
  const pct = Math.min(100, Math.max(2, Math.round(progress * 100)));

  return (
    <>
      {/* Top-Left Architectural Stage Badge & Brand Mark (No backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-none fixed top-5 left-5 right-5 z-10 flex flex-wrap items-center justify-between gap-3 sm:top-7 sm:left-8 sm:right-8 transition-opacity duration-500 ${
          fadingToHero ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="inline-flex items-center gap-3 rounded-full border border-[#B9A36A]/40 bg-[#222420]/92 px-4 py-2 text-[#F7F5EE] shadow-[0_12px_28px_rgba(18,20,16,0.32)]">
          <span className="h-2 w-2 rounded-full bg-[#E6C778] shadow-[0_0_8px_#E6C778]" />
          <span className="font-sans text-xs font-semibold tracking-[0.04em] text-[#F7F5EE] sm:text-[13px]">
            {STEP_TITLES[stepIndex]}
          </span>
          <span className="hidden border-l border-[#F7F5EE]/20 pl-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D7C496] sm:inline">
            {stageLabel}
          </span>
        </div>

        {/* Step Indicator Dots (1 -> 2 -> 3) */}
        <div className="hidden items-center gap-2 rounded-full border border-[#394638]/20 bg-[#F7F5EE]/92 px-3.5 py-1.5 shadow-sm sm:inline-flex">
          {[1, 2, 3].map((step) => {
            const isCurrent = step === stepIndex;
            const isDone = step < stepIndex;
            return (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'w-6 bg-[#586924]'
                    : isDone
                    ? 'w-2 bg-[#B9A36A]'
                    : 'w-2 bg-[#394638]/25'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom Progress Bar & Skip Intro Button */}
      <div
        className={`fixed bottom-5 left-5 right-5 z-10 flex items-center justify-between gap-4 sm:bottom-7 sm:left-8 sm:right-8 transition-opacity duration-500 ${
          fadingToHero ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex flex-1 max-w-xs flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#222420]/80">
            <span>NITA’S SALON · RAJKOT</span>
            <span>{pct}%</span>
          </div>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#394638]/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#586924] via-[#394638] to-[#B9A36A] transition-[width] duration-75 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="cursor-pointer rounded-full border border-[#394638]/30 bg-[#F7F5EE]/95 px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#222420] shadow-[0_8px_20px_rgba(34,36,32,0.14)] transition-all hover:border-[#394638] hover:bg-[#394638] hover:text-[#F7F5EE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#737B4C]"
        >
          Skip Intro
        </button>
      </div>

      {/* Soft Cream-Colored (#F7F5EE) Cinematic Cross-Dissolve Into Existing Hero Section */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-20 bg-[#F7F5EE] transition-opacity duration-[580ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          fadingToHero ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
};

export default HeroTransition;
