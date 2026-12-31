import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/home/LandingPage';
import { PracticeConfigFlow } from './components/practice/PracticeConfigFlow';
import { SpeechSimulatorStage } from './components/simulator/SpeechSimulatorStage';
import { SessionReportPage } from './components/report/SessionReportPage';
import { ProgressDashboard } from './components/dashboard/ProgressDashboard';
import { AuthModal } from './components/auth/AuthModal';

import { PracticeSessionSettings, SessionReport, UserProfile } from './types';
import { submitSpeechAnalysis, uploadSessionMedia } from './services/apiClient';
import { apiFetchCurrentUser, apiLogout } from './services/auth';

export function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'practice' | 'dashboard'>('home');
  const [viewState, setViewState] = useState<'home' | 'config' | 'simulator' | 'report' | 'dashboard'>('home');

  // User Profile & Auth
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Active Session State
  const [sessionSettings, setSessionSettings] = useState<PracticeSessionSettings | null>(null);
  const [activeReport, setActiveReport] = useState<SessionReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    apiFetchCurrentUser()
      .then((u) => {
        if (u) setUser(u);
      })
      .catch((err) => {
        console.warn('Initial auth verification notice:', err);
      });
  }, []);

  const handleTabChange = (tab: 'home' | 'practice' | 'dashboard') => {
    setActiveTab(tab);
    if (tab === 'home') setViewState('home');
    else if (tab === 'practice') setViewState('config');
    else if (tab === 'dashboard') setViewState('dashboard');
  };

  const handleStartPractice = () => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setActiveTab('practice');
    setViewState('config');
  };

  const handleStartSession = (settings: PracticeSessionSettings) => {
    setSessionSettings(settings);
    setViewState('simulator');
    setAnalysisError(null);
  };

  // Speech Finished -> Upload Recording & Execute Analysis Pipeline
  const handleFinishSpeech = async (
    transcript: string,
    durationSeconds: number,
    rawMetrics: any,
    recordedBlob?: Blob
  ) => {
    if (!sessionSettings) return;

    setIsAnalyzing(true);
    setAnalysisError(null);
    const sessionId = "sess_" + Math.random().toString(36).substring(2, 12);
    let uploadedMediaUrl: string | undefined = undefined;

    if (recordedBlob && recordedBlob.size > 0) {
      try {
        uploadedMediaUrl = await uploadSessionMedia(sessionId, recordedBlob);
      } catch (e: any) {
        console.warn('Media upload notice:', e);
      }
    }

    try {
      const report = await submitSpeechAnalysis({
        sessionId,
        mode: sessionSettings.mode,
        environment: sessionSettings.environment,
        audienceType: sessionSettings.audienceType,
        audienceSize: sessionSettings.audienceSize,
        durationSeconds,
        transcript,
        speechTitle: sessionSettings.speechTitle,
        rawVisionMetrics: rawMetrics,
        videoUrl: uploadedMediaUrl,
      });

      setIsAnalyzing(false);
      setActiveReport(report);
      setViewState('report');
    } catch (err: any) {
      console.error('Speech analysis error:', err);
      setIsAnalyzing(false);
      setAnalysisError(err.message || 'Speech analysis processing failed. Please check network connection.');
    }
  };

  const handleLogout = async () => {
    await apiLogout();
    setUser(null);
    setActiveTab('home');
    setViewState('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {viewState !== 'simulator' && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          onOpenAuth={() => setIsAuthOpen(true)}
          user={user}
          onLogout={handleLogout}
          onStartPractice={handleStartPractice}
        />
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          
          {viewState === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <LandingPage
                onStartPractice={handleStartPractice}
                onOpenAuth={() => setIsAuthOpen(true)}
              />
            </motion.div>
          )}

          {viewState === 'config' && (
            <motion.div
              key="config"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <PracticeConfigFlow onStartSession={handleStartSession} />
            </motion.div>
          )}

          {viewState === 'simulator' && sessionSettings && (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
            >
              <SpeechSimulatorStage
                settings={sessionSettings}
                onFinishSpeech={handleFinishSpeech}
                onCancel={() => setViewState('config')}
              />
            </motion.div>
          )}

          {viewState === 'report' && activeReport && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <SessionReportPage
                report={activeReport}
                onRestartPractice={() => setViewState('config')}
                onViewDashboard={() => {
                  setActiveTab('dashboard');
                  setViewState('dashboard');
                }}
              />
            </motion.div>
          )}

          {viewState === 'dashboard' && user && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <ProgressDashboard
                user={user}
                onStartPractice={handleStartPractice}
                onSelectSessionReport={(rep) => {
                  setActiveReport(rep);
                  setViewState('report');
                }}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Analysis Error Alert */}
      {analysisError && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-rose-950/90 text-rose-200 border border-rose-500/50 p-4 rounded-2xl shadow-2xl backdrop-blur-md">
          <h5 className="font-bold text-rose-100 flex items-center justify-between">
            <span>Analysis Stage Error</span>
            <button onClick={() => setAnalysisError(null)} className="text-rose-400 hover:text-white text-xs">Dismiss</button>
          </h5>
          <p className="text-xs mt-1 text-rose-300">{analysisError}</p>
        </div>
      )}

      {/* Analyzing Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="glass-panel p-8 rounded-3xl border border-indigo-500/30 glow-indigo text-center space-y-4 max-w-sm">
            <div className="relative flex items-center justify-center w-16 h-16 mx-auto">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75"></span>
              <div className="relative rounded-full h-12 w-12 bg-indigo-600 flex items-center justify-center text-white">
                <span className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent" />
              </div>
            </div>
            <div>
              <h4 className="text-lg font-bold text-white">Processing Recording Telemetry</h4>
              <p className="text-xs text-slate-300 mt-1">
                Executing Whisper audio transcription & MediaPipe frame analysis...
              </p>
            </div>
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(u) => setUser(u)}
      />

      {viewState !== 'simulator' && <Footer />}

    </div>
  );
}

export default App;
