import React, { useState } from 'react';
import {
  Mic,
  Play,
  Monitor,
  Users,
  Clock,
} from 'lucide-react';

interface LandingPageProps {
  onStartPractice: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStartPractice }) => {
  const [showDemoModal, setShowDemoModal] = useState(false);

  return (
    <div className="bg-[#FAFAFA] text-[#18181B] space-y-16 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-semibold text-[#71717A] tracking-wider uppercase block">
              REALISTIC PRESENTATION PRACTICE
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#18181B] tracking-tight leading-tight">
              Practice speaking <br />
              before the real room.
            </h1>

            <p className="text-base text-[#71717A] leading-relaxed font-normal max-w-lg">
              Step into realistic presentation environments, practice under pressure, and receive clear feedback on how you communicate.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onStartPractice}
                className="px-5 py-3 rounded-lg font-semibold text-xs btn-primary"
              >
                Start Practice Session
              </button>

              <button
                onClick={() => {
                  const el = document.getElementById('how-it-works-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-5 py-3 rounded-lg font-semibold text-xs btn-secondary"
              >
                How It Works
              </button>
            </div>
          </div>

          {/* Right Session Preview */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-lg card-dark p-5 shadow-lg space-y-4">
              
              <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-white/70 uppercase">
                <span>SIMULATION • CONFERENCE ROOM</span>
              </div>

              <div className="relative aspect-video rounded-lg bg-black overflow-hidden group border border-white/10 flex items-center justify-center">
                <img
                  src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80"
                  alt="Realistic Room Preview"
                  className="w-full h-full object-cover opacity-80"
                />
                
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/80 text-white text-xs font-semibold">
                  Recording • 06:42
                </div>

                <button
                  onClick={() => setShowDemoModal(true)}
                  className="absolute p-3 rounded-full bg-white text-[#18181B] shadow-md hover:scale-105 transition"
                >
                  <Play className="w-5 h-5 fill-current" />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs font-medium text-white/80">
                <span>Audience Engagement <strong className="text-white">84%</strong></span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  18 Listeners
                </span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 2. 4-STEP WORKFLOW */}
      <section id="how-it-works-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
              A clear loop for your speech run-through.
            </h2>
          </div>
          <p className="text-xs text-[#71717A] max-w-xs font-normal">
            Four simple steps from setup to feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-base p-5 space-y-2">
            <span className="text-xs font-mono font-bold text-[#71717A]">01</span>
            <h4 className="text-sm font-bold text-[#18181B]">Select Scenario</h4>
            <p className="text-xs text-[#71717A]">Choose presentation, interview, or pitch mode.</p>
          </div>

          <div className="card-base p-5 space-y-2">
            <span className="text-xs font-mono font-bold text-[#71717A]">02</span>
            <h4 className="text-sm font-bold text-[#18181B]">Enter Environment</h4>
            <p className="text-xs text-[#71717A]">Load 3D room & realistic audience seating.</p>
          </div>

          <div className="card-base p-5 space-y-2">
            <span className="text-xs font-mono font-bold text-[#71717A]">03</span>
            <h4 className="text-sm font-bold text-[#18181B]">Deliver Speech</h4>
            <p className="text-xs text-[#71717A]">Speak naturally with optional presentation slides.</p>
          </div>

          <div className="card-base p-5 space-y-2">
            <span className="text-xs font-mono font-bold text-[#71717A]">04</span>
            <h4 className="text-sm font-bold text-[#18181B]">Review Feedback</h4>
            <p className="text-xs text-[#71717A]">Understand gaze, pace, posture, and Q&A hints.</p>
          </div>
        </div>
      </section>

      {/* 3. SCENARIOS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
              Practice scenarios tailored to your goal.
            </h2>
          </div>
          <p className="text-xs text-[#71717A] max-w-xs font-normal">
            Build confidence across 6 distinct presentation settings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Monitor className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">Presentation</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Conference hall keynote with slides.</p>
            </div>
          </div>

          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Users className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">HR Interview</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Behavioral questions in an interview room.</p>
            </div>
          </div>

          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Mic className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">Technical Interview</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Architecture & engineering panel defense.</p>
            </div>
          </div>

          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Monitor className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">Startup Pitch</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Investor boardroom pitch deck defense.</p>
            </div>
          </div>

          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Clock className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">Viva</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Academic thesis defense before faculty.</p>
            </div>
          </div>

          <div
            onClick={onStartPractice}
            className="card-base p-6 cursor-pointer hover:border-[#2563EB] transition-colors space-y-8 flex flex-col justify-between"
          >
            <Users className="w-5 h-5 text-[#18181B]" />
            <div>
              <h3 className="text-base font-bold text-[#18181B]">Debate</h3>
              <p className="text-xs text-[#71717A] mt-1 font-normal">Persuasive argument & counter-point structure.</p>
            </div>
          </div>

        </div>
      </section>

      {/* Demo Video Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card-base p-6 max-w-xl w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#18181B] flex items-center gap-2">
                <Play className="w-4 h-4 text-[#2563EB] fill-current" />
                <span>SpeakSphere Simulation Overview</span>
              </h3>
              <button
                onClick={() => setShowDemoModal(false)}
                className="text-[#71717A] hover:text-[#18181B] text-xs font-semibold px-2.5 py-1 rounded bg-[#F4F4F5]"
              >
                Close
              </button>
            </div>

            <div className="aspect-video rounded-lg overflow-hidden bg-black relative flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80"
                alt="Demo Stage"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute p-5 rounded-lg bg-white text-[#18181B] text-center max-w-xs space-y-3 shadow-lg border border-[#E4E4E7]">
                <h4 className="text-sm font-bold">Ready to practice?</h4>
                <p className="text-xs text-[#71717A]">
                  Select your scenario and enter the presentation room.
                </p>
                <button
                  onClick={() => {
                    setShowDemoModal(false);
                    onStartPractice();
                  }}
                  className="px-4 py-2 rounded-lg btn-primary text-xs w-full"
                >
                  Start Practice Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
