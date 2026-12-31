import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Square,
  Clock,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import {
  PracticeSessionSettings,
  AudienceReactionState,
} from '../../types';
import { AudienceCanvas } from '../3d/AudienceCanvas';
import { SpeechTracker } from '../../services/speechRecognition';
import { LiveAudioAnalyzer } from '../../services/audioAnalyzer';

interface SpeechSimulatorStageProps {
  settings: PracticeSessionSettings;
  onFinishSpeech: (
    transcript: string,
    durationSeconds: number,
    rawMetrics: any,
    recordedBlob?: Blob
  ) => void;
  onCancel: () => void;
}

export const SpeechSimulatorStage: React.FC<SpeechSimulatorStageProps> = ({
  settings,
  onFinishSpeech,
  onCancel,
}) => {
  const [isRecording, setIsRecording] = useState(true);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCamEnabled, setIsCamEnabled] = useState(true);
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [reactionState, setReactionState] = useState<AudienceReactionState>('neutral_attentive');

  const videoRef = useRef<HTMLVideoElement>(null);

  // MediaRecorder & Chunk references
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const speechTrackerRef = useRef<SpeechTracker | null>(null);
  const audioAnalyzerRef = useRef<LiveAudioAnalyzer | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');

  // Timer loop
  useEffect(() => {
    let timer: any = null;
    if (isRecording) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  // Webcam & MediaRecorder Setup
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isCamEnabled && navigator.mediaDevices) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((s) => {
          stream = s;
          mediaStreamRef.current = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }

          try {
            recordedChunksRef.current = [];
            const recorder = new MediaRecorder(s, { mimeType: 'video/webm;codecs=vp8,opus' });
            recorder.ondataavailable = (event) => {
              if (event.data && event.data.size > 0) {
                recordedChunksRef.current.push(event.data);
              }
            };
            recorder.start(1000);
            mediaRecorderRef.current = recorder;
          } catch (e) {
            console.warn('MediaRecorder VP8 fallback initialization:', e);
          }
        })
        .catch((err) => {
          console.warn('Camera/mic media stream access warning:', err);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCamEnabled]);

  // Initialize Speech & Audio Analysis Trackers
  useEffect(() => {
    const tracker = new SpeechTracker((res) => {
      setLiveTranscript(res.transcript + ' ' + res.interimTranscript);
    });
    tracker.start();
    speechTrackerRef.current = tracker;

    const audioAnalyzer = new LiveAudioAnalyzer((sample) => {
      const volume = sample.volume;
      const monotoneScore = sample.monotoneScore;
      const isSilent = sample.isSilent;

      if (isSilent && elapsedSeconds > 5) {
        setReactionState('whispering');
      } else if (volume < 12 && volume > 0) {
        setReactionState('leaning_forward');
      } else if (monotoneScore > 82) {
        setReactionState('phone_checking');
      } else if (volume > 45) {
        setReactionState('engaged_nodding');
      } else {
        setReactionState('neutral_attentive');
      }
    });
    audioAnalyzer.start();
    audioAnalyzerRef.current = audioAnalyzer;

    return () => {
      tracker.stop();
      audioAnalyzer.stop();
    };
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndSpeech = () => {
    setIsRecording(false);

    if (speechTrackerRef.current) speechTrackerRef.current.stop();
    if (audioAnalyzerRef.current) audioAnalyzerRef.current.stop();

    let recordedBlob: Blob | undefined = undefined;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
        recordedBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      } catch (e) {
        // Ignore
      }
    }

    const finalTranscript =
      speechTrackerRef.current?.getTranscript() ||
      liveTranscript ||
      '';

    onFinishSpeech(finalTranscript, Math.max(elapsedSeconds, 1), {
      slideCount: settings.slides?.length || 0,
    }, recordedBlob);
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-4rem)] flex flex-col justify-between p-4 bg-[#0F172A] text-white overflow-hidden">
      
      {/* 1. SIMPLE HUD HEADER (Only Recording Status, Timer, Title, and Finish Button) */}
      <div className="z-20 flex items-center justify-between gap-4 px-4 py-3 rounded-lg bg-[#18181B]/90 border border-white/10 shadow-md">
        
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <div className="h-4 w-px bg-white/20" />
          <h3 className="text-xs font-semibold text-white truncate max-w-xs">
            {settings.speechTitle}
          </h3>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>REC</span>
          </div>

          <div className="flex items-center gap-1.5 text-white font-mono text-xs font-bold px-2.5 py-1 rounded bg-black/50">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {formatTime(elapsedSeconds)}
          </div>

          <button
            onClick={handleEndSpeech}
            className="px-4 py-2 rounded-md font-semibold text-xs bg-red-600 hover:bg-red-500 text-white transition flex items-center gap-1.5"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Finish Presentation
          </button>
        </div>

      </div>

      {/* 2. REALISTIC 3D AUDIENCE STAGE & SLIDES */}
      <div className="relative flex-1 my-3 grid grid-cols-1 lg:grid-cols-4 gap-3 items-stretch min-h-[440px]">
        
        <div className={`relative ${settings.slides && settings.slides.length > 0 ? 'lg:col-span-3' : 'lg:col-span-4'} rounded-lg overflow-hidden border border-white/10`}>
          <AudienceCanvas
            environment={settings.environment}
            audienceSize={settings.audienceSize}
            reactionState={reactionState}
            isSpeechActive={isRecording}
          />
        </div>

        {settings.slides && settings.slides.length > 0 && (
          <div className="lg:col-span-1 flex flex-col justify-between bg-[#18181B] p-4 rounded-lg border border-white/10 space-y-4 shadow-md">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-300 font-semibold mb-3">
                <span className="flex items-center gap-1.5"><Layers className="w-4 h-4" /> Slide Deck</span>
                <span className="font-mono text-[11px]">{currentSlideIdx + 1} / {settings.slides.length}</span>
              </div>

              <div className="p-3.5 rounded bg-black/60 border border-white/10 space-y-1.5">
                <h4 className="text-xs font-bold text-white">
                  {settings.slides[currentSlideIdx]?.title}
                </h4>
                <p className="text-[11px] text-slate-300 leading-relaxed font-normal">
                  {settings.slides[currentSlideIdx]?.contentSnippet}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <button
                disabled={currentSlideIdx === 0}
                onClick={() => setCurrentSlideIdx((prev) => Math.max(0, prev - 1))}
                className="flex-1 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white bg-white/5 border border-white/10 disabled:opacity-40 flex items-center justify-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={currentSlideIdx === (settings.slides?.length || 1) - 1}
                onClick={() => setCurrentSlideIdx((prev) => Math.min((settings.slides?.length || 1) - 1, prev + 1))}
                className="flex-1 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white bg-white/5 border border-white/10 disabled:opacity-40 flex items-center justify-center gap-1"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 3. WEBCAM INSET & CONTROLS */}
      <div className="z-20 flex items-center justify-between gap-4 px-4 py-2.5 rounded-lg bg-[#18181B]/90 border border-white/10 shadow-md">
        
        <div className="flex items-center gap-3">
          <div className="relative w-20 h-14 rounded bg-black border border-white/15 overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transform -scale-x-100"
            />
            {!isCamEnabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-black text-slate-500">
                <VideoOff className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          <span className="text-xs font-medium text-slate-300">
            Presenter Camera Preview
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMicMuted(!isMicMuted)}
            className={`p-2 rounded border text-xs transition-colors ${
              isMicMuted
                ? 'bg-red-950/60 border-red-500/50 text-red-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsCamEnabled(!isCamEnabled)}
            className={`p-2 rounded border text-xs transition-colors ${
              !isCamEnabled
                ? 'bg-red-950/60 border-red-500/50 text-red-300'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            {isCamEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>
        </div>

      </div>

    </div>
  );
};
