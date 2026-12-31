import React, { useRef, useState } from 'react';
import { 
  Play, Volume2, Mic, Clock, MessageSquare,
  AlertCircle, RefreshCw, LayoutDashboard, CheckCircle2,
  HelpCircle, Send, Sparkles, AlertTriangle, ShieldAlert, Terminal, ChevronDown, ChevronUp
} from 'lucide-react';
import { SessionReport, AIQuestion } from '../../types';
import { evaluateQAAnswer } from '../../services/apiClient';

interface SessionReportPageProps {
  report: SessionReport;
  onRestartPractice: () => void;
  onViewDashboard: () => void;
}

export function SessionReportPage({
  report,
  onRestartPractice,
  onViewDashboard
}: SessionReportPageProps) {
  const mediaRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, { score: number; feedback: string }>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);

  const voice = report.voiceDetails || {};
  const debug = report.debugInfo || {
    audioReceived: !!report.videoUrl,
    videoReceived: !!report.videoUrl,
    audioDurationSeconds: report.durationSeconds,
    speechDetected: report.speechDetected ?? false,
    transcriptWordCount: voice.totalWordCount ?? 0,
    transcriptPreview: report.transcript ? report.transcript.slice(0, 100) : '',
    whisperCompleted: true,
    voiceAnalysisCompleted: true,
    bodyAnalysisCompleted: true,
    timelineEventsDetected: report.timeline?.length ?? 0,
    llmReceivedTranscript: report.speechDetected ?? false,
    llmReceivedMetrics: true,
  };

  const isSpeechDetected = report.speechDetected !== false && (voice.totalWordCount ?? 0) > 0 && !!report.transcript.trim();

  const handleSeek = (sec: number) => {
    if (mediaRef.current) {
      mediaRef.current.currentTime = sec;
      mediaRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAnswerSubmit = async (qId: string, questionText: string) => {
    const text = userAnswers[qId] || '';
    if (!text.trim()) return;

    setEvaluatingId(qId);
    try {
      const res = await evaluateQAAnswer(qId, questionText, text, report.mode);
      setEvaluations((prev) => ({ ...prev, [qId]: res }));
    } catch (e) {
      console.warn('Q&A eval notice:', e);
    } finally {
      setEvaluatingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 bg-[#FAFAFA] text-[#18181B]">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 card-base p-6">
        <div>
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-0.5 bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold rounded uppercase tracking-wider">
              Speech Analysis Report
            </span>
            <span className="text-xs text-[#71717A] font-medium">
              {new Date(report.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#18181B] mt-1">
            {report.title}
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onRestartPractice}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold btn-secondary"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#71717A]" />
            <span>New Practice</span>
          </button>

          <button
            onClick={onViewDashboard}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold btn-primary"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* NO SPEECH DETECTED NOTICE */}
      {!isSpeechDetected ? (
        <div className="p-6 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 space-y-3">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-amber-700 flex-shrink-0" />
            <h3 className="text-base font-bold text-amber-900">No Speech Detected</h3>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed font-normal">
            We couldn't detect clear spoken content in this recording. Please record a presentation with spoken content to generate detailed feedback.
          </p>
          <div className="pt-1">
            <button
              onClick={onRestartPractice}
              className="px-4 py-2 rounded-lg btn-primary text-xs"
            >
              Record New Presentation
            </button>
          </div>
        </div>
      ) : (
        /* 1. OVERALL PERFORMANCE HERO */
        <div className="card-dark p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Overall Presentation Performance</h3>
            <span className="text-xs text-slate-400 font-mono">Calculated Telemetry</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-1 bg-white/10 p-5 rounded-lg border border-white/10 text-center flex flex-col items-center justify-center space-y-1">
              <span className="text-xs text-slate-300 font-medium uppercase tracking-wider">Overall Score</span>
              <div className="text-4xl font-extrabold text-white">
                {report.overallScore ?? 'N/A'}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">out of 100</span>
            </div>

            <div className="md:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-0.5 text-center">
                <span className="text-xs text-slate-300 block font-medium">Voice Delivery</span>
                <p className="text-xl font-bold text-emerald-400">{report.voiceScore ?? 'N/A'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-0.5 text-center">
                <span className="text-xs text-slate-300 block font-medium">Body Language</span>
                <p className="text-xl font-bold text-blue-400">{report.bodyLanguageScore ?? 'N/A'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-0.5 text-center">
                <span className="text-xs text-slate-300 block font-medium">Speech Content</span>
                <p className="text-xl font-bold text-sky-300">{report.structureScore ?? 'N/A'}</p>
              </div>
              <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-0.5 text-center">
                <span className="text-xs text-slate-300 block font-medium">Engagement</span>
                <p className="text-xl font-bold text-amber-400">{report.engagementScore ?? 'N/A'}</p>
              </div>
            </div>
          </div>

          {report.overallSummary && (
            <div className="p-4 rounded-lg bg-white/5 border border-white/10 text-slate-200 text-xs leading-relaxed font-normal">
              <h4 className="font-semibold text-white mb-1">Coach Summary</h4>
              <p>{report.overallSummary}</p>
            </div>
          )}
        </div>
      )}

      {/* 2. RECORDED VIDEO & AUDIO PLAYBACK */}
      <div className="card-base p-6 space-y-3">
        <h3 className="text-base font-bold text-[#18181B] flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-[#2563EB]" />
          <span>Recorded Session Video & Playback</span>
        </h3>

        {report.videoUrl ? (
          <div className="relative aspect-video max-h-96 rounded-lg overflow-hidden bg-black border border-[#E4E4E7]">
            <video
              ref={mediaRef}
              src={`http://localhost:8000${report.videoUrl}`}
              className="w-full h-full object-cover"
              controls
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
          </div>
        ) : (
          <div className="p-6 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-center space-y-2">
            <Mic className="w-6 h-6 text-[#71717A] mx-auto" />
            <p className="text-xs text-[#71717A] font-medium">Recorded video saved on backend server.</p>
          </div>
        )}
      </div>

      {/* FEEDBACK SECTIONS IN HUMAN COACH TONE */}
      {isSpeechDetected && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* 3. THINGS DONE WELL */}
            <div className="card-base p-5 space-y-3 border-emerald-200">
              <h4 className="text-sm font-bold text-[#18181B] flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>What You Did Well</span>
              </h4>

              {report.thingsDoneWell && report.thingsDoneWell.length > 0 ? (
                <div className="space-y-2">
                  {report.thingsDoneWell.map((strength, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 font-normal">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{strength}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717A] italic p-3 rounded-lg bg-[#F4F4F5]">
                  No specific strengths logged for this session.
                </p>
              )}
            </div>

            {/* 4. AREAS FOR IMPROVEMENT */}
            <div className="card-base p-5 space-y-3 border-amber-200">
              <h4 className="text-sm font-bold text-[#18181B] flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>What Needs Improvement</span>
              </h4>

              {report.areasForImprovement && report.areasForImprovement.length > 0 ? (
                <div className="space-y-2">
                  {report.areasForImprovement.map((area, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 font-normal">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>{area}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717A] italic p-3 rounded-lg bg-[#F4F4F5]">
                  No major issues detected for this session.
                </p>
              )}
            </div>

            {/* 5. SPECIFIC RECOMMENDATIONS */}
            <div className="card-base p-5 space-y-3 border-blue-200">
              <h4 className="text-sm font-bold text-[#18181B] flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                <span>Specific Recommendations</span>
              </h4>

              {report.recommendations && report.recommendations.length > 0 ? (
                <div className="space-y-2">
                  {report.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950 font-normal">
                      <Sparkles className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717A] italic p-3 rounded-lg bg-[#F4F4F5]">
                  No specific recommendations for this session.
                </p>
              )}
            </div>

          </div>

          {/* 6. TIMESTAMPED TIMELINE */}
          <div className="card-base p-6 space-y-3">
            <h3 className="text-base font-bold text-[#18181B] flex items-center space-x-2">
              <Clock className="w-4 h-4 text-[#2563EB]" />
              <span>Presentation Timeline Observations</span>
            </h3>

            {report.timeline && report.timeline.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {report.timeline.map((evt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSeek(evt.startTimestamp)}
                    className="p-3.5 rounded-lg bg-[#FAFAFA] hover:border-[#2563EB] border border-[#E4E4E7] text-left transition space-y-1 group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] font-bold rounded">
                        {evt.timeFormatted}
                      </span>
                      <Play className="w-3 h-3 text-[#71717A] group-hover:text-[#2563EB] transition" />
                    </div>
                    <h5 className="font-bold text-xs text-[#18181B] group-hover:text-[#2563EB] transition">{evt.title}</h5>
                    <p className="text-xs text-[#71717A] leading-normal font-normal">{evt.eventDescription}</p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#71717A] italic p-3 rounded-lg bg-[#F4F4F5]">
                No timeline events logged for this speech.
              </p>
            )}
          </div>

          {/* 7. AUDIENCE QUESTIONS */}
          {report.aiQuestions && report.aiQuestions.length > 0 && (
            <div className="card-base p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#18181B] flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4 text-[#2563EB]" />
                  <span>Audience Panel Questions ({report.aiQuestions.length} Questions)</span>
                </h3>
                <span className="text-xs text-[#71717A]">Content Comprehension Test</span>
              </div>

              <div className="space-y-4">
                {report.aiQuestions.map((q: AIQuestion, idx: number) => {
                  const evalRes = evaluations[q.id];
                  const isEvaluating = evaluatingId === q.id;

                  return (
                    <div key={q.id || idx} className="p-4 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold rounded">
                            Q{idx + 1} • {q.personaName}
                          </span>
                          <span className="text-xs font-medium text-[#71717A]">({q.personaRole})</span>
                        </div>
                      </div>

                      <p className="text-xs font-bold text-[#18181B]">{q.question}</p>
                      
                      {q.sampleAnswerHint && (
                        <p className="text-xs text-[#71717A] italic">Hint: {q.sampleAnswerHint}</p>
                      )}

                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={2}
                          placeholder="Type your response to this question..."
                          value={userAnswers[q.id] || ''}
                          onChange={(e) => setUserAnswers({ ...userAnswers, [q.id]: e.target.value })}
                          className="w-full p-2.5 rounded-md bg-white border border-[#E4E4E7] text-xs text-[#18181B] font-normal focus:outline-none focus:border-[#2563EB] resize-none"
                        />

                        <div className="flex justify-end">
                          <button
                            onClick={() => handleAnswerSubmit(q.id, q.question)}
                            disabled={isEvaluating || !userAnswers[q.id]?.trim()}
                            className="flex items-center space-x-2 px-3 py-1.5 rounded-md btn-blue disabled:opacity-40 text-xs"
                          >
                            {isEvaluating ? (
                              <span>Evaluating...</span>
                            ) : (
                              <>
                                <Send className="w-3 h-3" />
                                <span>Submit Response</span>
                              </>
                            )}
                          </button>
                        </div>

                        {evalRes && (
                          <div className="p-3 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] space-y-1 text-xs mt-2 font-normal">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#2563EB]">Coach Feedback</span>
                              <span className="font-bold text-emerald-700">Score: {evalRes.score}/100</span>
                            </div>
                            <p className="text-[#18181B]">{evalRes.feedback}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8. FULL TRANSCRIPT DISPLAY */}
          <div className="card-base p-6 space-y-3">
            <h3 className="text-base font-bold text-[#18181B] flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-[#2563EB]" />
              <span>Full Speech Transcript</span>
            </h3>

            <div className="p-4 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] text-[#18181B] font-mono text-xs leading-relaxed">
              {report.transcript}
            </div>
          </div>
        </>
      )}

      {/* 9. COLLAPSIBLE EXPANDABLE DEBUG TELEMETRY */}
      <div className="card-base p-5 space-y-3">
        <button
          onClick={() => setShowDebugPanel(!showDebugPanel)}
          className="w-full flex items-center justify-between font-mono text-xs text-[#71717A] hover:text-[#18181B] font-semibold uppercase tracking-wider"
        >
          <div className="flex items-center space-x-2">
            <Terminal className="w-3.5 h-3.5 text-[#71717A]" />
            <span>Developer Debug Telemetry</span>
          </div>
          {showDebugPanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showDebugPanel && (
          <div className="p-4 rounded-lg bg-[#F4F4F5] border border-[#E4E4E7] font-mono text-xs space-y-3 text-[#18181B] animate-fadeIn">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Audio Received</span>
                <span className={`font-bold ${debug.audioReceived ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {debug.audioReceived ? 'YES' : 'NO'}
                </span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Video Received</span>
                <span className={`font-bold ${debug.videoReceived ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {debug.videoReceived ? 'YES' : 'NO'}
                </span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Audio Duration</span>
                <span className="font-bold text-[#18181B]">{debug.audioDurationSeconds}s</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Speech Detected</span>
                <span className={`font-bold ${debug.speechDetected ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {debug.speechDetected ? 'YES' : 'NO'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Transcript Word Count</span>
                <span className="font-bold text-[#18181B]">{debug.transcriptWordCount} words</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Whisper STT</span>
                <span className="font-bold text-emerald-700">{debug.whisperCompleted ? 'YES' : 'NO'}</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Voice Analysis</span>
                <span className="font-bold text-emerald-700">{debug.voiceAnalysisCompleted ? 'YES' : 'NO'}</span>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7]">
                <span className="text-[#71717A] block text-[10px]">Body Vision Analysis</span>
                <span className="font-bold text-emerald-700">{debug.bodyAnalysisCompleted ? 'YES' : 'NO'}</span>
              </div>
            </div>

            {debug.transcriptPreview && (
              <div className="p-2.5 rounded bg-white border border-[#E4E4E7] space-y-1">
                <span className="text-[#71717A] block text-[10px]">Transcript Preview</span>
                <p className="text-[#18181B] font-mono">{debug.transcriptPreview}</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}

export default SessionReportPage;
