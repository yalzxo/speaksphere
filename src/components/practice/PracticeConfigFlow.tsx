import React, { useState, useEffect } from 'react';
import {
  Presentation,
  Rocket,
  Users,
  Code,
  GraduationCap,
  Scale,
  Upload,
  FileText,
  Check,
  ArrowRight,
  Building,
  UserCheck,
} from 'lucide-react';
import {
  PracticeModeId,
  PracticeSessionSettings,
  UploadedSlide,
} from '../../types';
import { fetchModeConfigs } from '../../services/apiClient';

interface PracticeConfigFlowProps {
  onStartSession: (settings: PracticeSessionSettings) => void;
}

export const PracticeConfigFlow: React.FC<PracticeConfigFlowProps> = ({ onStartSession }) => {
  const [selectedMode, setSelectedMode] = useState<PracticeModeId>('startup_pitch');
  const [speechTitle, setSpeechTitle] = useState('My Pitch Presentation');
  const [uploadedSlides, setUploadedSlides] = useState<UploadedSlide[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [modeConfigs, setModeConfigs] = useState<Record<string, any>>({});

  useEffect(() => {
    let mounted = true;
    fetchModeConfigs()
      .then((configs) => {
        if (mounted && Object.keys(configs).length > 0) {
          setModeConfigs(configs);
        }
      })
      .catch((err) => console.warn('Config fetch notice:', err));

    return () => {
      mounted = false;
    };
  }, []);

  const getIcon = (id: string) => {
    switch (id) {
      case 'presentation': return <Presentation className="w-5 h-5 text-[#18181B]" />;
      case 'startup_pitch': return <Rocket className="w-5 h-5 text-[#18181B]" />;
      case 'hr_interview': return <Users className="w-5 h-5 text-[#18181B]" />;
      case 'tech_interview': return <Code className="w-5 h-5 text-[#18181B]" />;
      case 'viva': return <GraduationCap className="w-5 h-5 text-[#18181B]" />;
      case 'debate': return <Scale className="w-5 h-5 text-[#18181B]" />;
      default: return <Presentation className="w-5 h-5 text-[#18181B]" />;
    }
  };

  const currentConfig = modeConfigs[selectedMode] || {
    id: selectedMode,
    title: selectedMode === 'startup_pitch' ? 'Startup VC Pitch' : selectedMode.replace('_', ' ').toUpperCase(),
    environment: selectedMode === 'startup_pitch' ? 'investor_boardroom' : 'conference_hall',
    environmentName: selectedMode === 'startup_pitch' ? 'Investor Boardroom' : 'Conference Hall',
    audience_size: selectedMode === 'startup_pitch' ? 5 : 30,
    audience_type: selectedMode === 'startup_pitch' ? 'investors' : 'professional',
    audienceTypeName: selectedMode === 'startup_pitch' ? '5 VC Investors' : '30-Person Professional Audience',
    audienceBehaviors: [
      'Skeptical evaluation',
      'Leaning forward when interested',
      'Exchanging glances & notes',
      'Evaluating market size & scalability'
    ],
    questionFocus: ['business model', 'market size', 'competition', 'traction']
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadedSlides([
        { id: 'sl_1', title: 'Executive Summary & Vision', contentSnippet: 'Introducing SpeakSphere AI Flight Simulator', pageIndex: 1 },
        { id: 'sl_2', title: 'Market Opportunity ($14B TAM)', contentSnippet: 'Public speaking anxiety affects 70% of working professionals', pageIndex: 2 },
        { id: 'sl_3', title: 'Proprietary Vision Telemetry', contentSnippet: 'Real-time telemetry analysis of gaze, volume, and posture', pageIndex: 3 },
        { id: 'sl_4', title: 'Financial Forecast & ARR Milestone', contentSnippet: 'Projected $5M ARR with high B2B enterprise retention', pageIndex: 4 },
      ]);
    }, 1000);
  };

  const handleLaunch = () => {
    onStartSession({
      mode: selectedMode,
      environment: currentConfig.environment,
      audienceType: currentConfig.audience_type,
      audienceSize: currentConfig.audience_size,
      targetDurationSeconds: 300,
      speechTitle,
      slides: uploadedSlides,
    });
  };

  const modeList = [
    { id: 'presentation', title: 'Presentation', subtitle: 'Public Speaking & Slides', desc: 'Deliver structured slides or keynotes to a large audience.' },
    { id: 'hr_interview', title: 'HR Interview', subtitle: 'Behavioral & Culture Fit', desc: 'Answer STAR behavioral questions in a 1-on-1 interview room.' },
    { id: 'tech_interview', title: 'Technical Interview', subtitle: 'System Architecture Defense', desc: 'Defend engineering architecture decisions to a technical panel.' },
    { id: 'startup_pitch', title: 'Startup Pitch', subtitle: 'Venture Capital Pitch', desc: 'Present your pitch deck to investors under Q&A pressure.' },
    { id: 'viva', title: 'Viva', subtitle: 'Academic Thesis Defense', desc: 'Defend academic research methodology before faculty professors.' },
    { id: 'debate', title: 'Debate', subtitle: 'Persuasive Argumentation', desc: 'Structure counter-arguments before a debate audience.' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 bg-[#FAFAFA] text-[#18181B]">
      
      {/* Header */}
      <div className="text-center space-y-2 max-w-lg mx-auto">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight">
          Select Practice Scenario
        </h1>
        <p className="text-xs text-[#71717A] leading-relaxed">
          Choose a scenario to automatically configure room geometry, audience size, and audience behavior.
        </p>
      </div>

      {/* 6 Practice Mode Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modeList.map((m) => {
          const isSelected = selectedMode === m.id;
          return (
            <div
              key={m.id}
              onClick={() => setSelectedMode(m.id as PracticeModeId)}
              className={`card-base p-5 cursor-pointer transition-all space-y-3 relative flex flex-col justify-between ${
                isSelected
                  ? 'border-[#2563EB] ring-1 ring-[#2563EB] bg-[#EFF6FF]/40'
                  : 'hover:border-[#D4D4D8]'
              }`}
            >
              {isSelected && (
                <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              )}

              <div className="p-2.5 rounded-md bg-[#F4F4F5] w-fit">
                {getIcon(m.id)}
              </div>

              <div>
                <h3 className="text-base font-bold text-[#18181B]">{m.title}</h3>
                <span className="text-xs text-[#71717A] font-medium block mt-0.5">{m.subtitle}</span>
                <p className="text-xs text-[#71717A] leading-relaxed mt-2 font-normal">{m.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* SIMULATION SUMMARY CARD */}
      <div className="card-base p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
          <div>
            <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
              AUTOMATIC CONFIGURATION
            </span>
            <h3 className="text-lg font-bold text-[#18181B] mt-0.5">
              {currentConfig.title} Setup
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-[#F4F4F5] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
              <Building className="w-4 h-4 text-[#71717A]" />
              <span>Environment</span>
            </div>
            <p className="text-sm font-bold text-[#18181B]">
              {currentConfig.environmentName || currentConfig.environment}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#F4F4F5] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
              <UserCheck className="w-4 h-4 text-[#71717A]" />
              <span>Audience</span>
            </div>
            <p className="text-sm font-bold text-[#18181B]">
              {currentConfig.audienceTypeName || `${currentConfig.audience_size} Participants`}
            </p>
          </div>
        </div>
      </div>

      {/* OPTIONAL SLIDES ATTACHMENT */}
      <div className="card-base p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#18181B]">Presentation Title & Slides (Optional)</h3>
          <p className="text-xs text-[#71717A]">Add a title or attach slides for your presentation run-through.</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#18181B] block mb-1">Session Title</label>
            <input
              type="text"
              value={speechTitle}
              onChange={(e) => setSpeechTitle(e.target.value)}
              placeholder="e.g. Q3 Investor Pitch"
              className="w-full p-3 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-xs text-[#18181B] font-medium focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#18181B] block mb-1">Attach Slide Deck (.pdf, .pptx, .key)</label>

            <div className="relative border border-dashed border-[#D4D4D8] hover:border-[#2563EB] rounded-lg p-5 text-center transition-colors bg-[#FAFAFA] group">
              <input
                type="file"
                accept=".pdf,.pptx,.key"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center gap-1.5">
                <Upload className="w-5 h-5 text-[#71717A] group-hover:text-[#2563EB] transition" />
                <span className="text-xs font-semibold text-[#18181B]">
                  {isUploading ? 'Parsing Slides...' : 'Click to Upload Slide Deck'}
                </span>
              </div>
            </div>

            {uploadedSlides.length > 0 && (
              <div className="mt-2 p-2.5 rounded bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-between text-xs text-[#18181B] font-medium">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2563EB]" /> {uploadedSlides.length} Slides Uploaded
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LAUNCH BUTTON */}
      <div>
        <button
          onClick={handleLaunch}
          className="w-full py-4 rounded-lg btn-blue text-sm font-semibold flex items-center justify-center gap-2"
        >
          <span>Start Practice Session</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
