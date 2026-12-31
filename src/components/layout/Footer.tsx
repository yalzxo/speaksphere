import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#E4E4E7] bg-[#FAFAFA] pt-12 pb-8 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#E4E4E7]">
          
          <div className="space-y-3 md:col-span-1">
            <span className="text-base font-bold text-[#18181B] block">
              SpeakSphere
            </span>
            <p className="text-xs text-[#71717A] leading-relaxed font-normal">
              A realistic presentation flight simulator and speech analysis tool designed to help you prepare for high-stakes public speaking.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-3">
              Practice Scenarios
            </h4>
            <ul className="space-y-1.5 text-xs text-[#71717A] font-medium">
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Presentation</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Startup Pitch</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">HR Interview</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Technical Defense</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Academic Viva</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Debate</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-3">
              Environments
            </h4>
            <ul className="space-y-1.5 text-xs text-[#71717A] font-medium">
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Conference Room</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Investor Boardroom</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Interview Room</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Lecture Hall</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">University Examination Room</li>
              <li className="hover:text-[#18181B] transition-colors cursor-pointer">Debate Hall</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-3">
              Analysis Method
            </h4>
            <div className="card-base p-4 space-y-2">
              <span className="text-xs font-semibold text-[#18181B] block">Speech & Vision Telemetry</span>
              <p className="text-[11px] text-[#71717A] leading-relaxed">
                Evaluates camera gaze consistency, speaking pace, posture alignment, filler words, and audience comprehension.
              </p>
            </div>
          </div>

        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A] font-medium">
          <p>© {new Date().getFullYear()} SpeakSphere. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#18181B] transition cursor-pointer">Privacy</span>
            <span className="hover:text-[#18181B] transition cursor-pointer">Terms</span>
            <span className="hover:text-[#18181B] transition cursor-pointer">Telemetry</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
