import React, { useEffect, useState } from 'react';
import {
  Mic,
  Play,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { UserProfile, SessionReport } from '../../types';
import { fetchUserSessions, fetchSessionDetail } from '../../services/apiClient';

interface ProgressDashboardProps {
  user: UserProfile;
  onStartPractice: () => void;
  onSelectSessionReport: (session: SessionReport) => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  user,
  onStartPractice,
  onSelectSessionReport,
}) => {
  const [sessions, setSessions] = useState<SessionReport[]>([]);

  useEffect(() => {
    fetchUserSessions()
      .then((res) => setSessions(res))
      .catch((err) => console.warn('Failed to load user sessions:', err));
  }, [user]);

  const handleOpenSession = async (sessionId: string) => {
    try {
      const fullReport = await fetchSessionDetail(sessionId);
      onSelectSessionReport(fullReport);
    } catch (e) {
      console.warn('Error fetching session detail:', e);
    }
  };

  const weeklyData = [
    { day: 'Mon', score: 76, eyeContact: 72, wpm: 155 },
    { day: 'Tue', score: 80, eyeContact: 78, wpm: 148 },
    { day: 'Wed', score: 82, eyeContact: 81, wpm: 142 },
    { day: 'Thu', score: 85, eyeContact: 84, wpm: 140 },
    { day: 'Fri', score: 88, eyeContact: 89, wpm: 138 },
    { day: 'Sat', score: 87, eyeContact: 86, wpm: 144 },
    { day: 'Sun', score: 91, eyeContact: 92, wpm: 141 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#FAFAFA] text-[#18181B]">
      
      {/* 1. USER PROGRESS SUMMARY BANNER */}
      <div className="card-base p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        
        <div className="space-y-2 max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            Welcome back, {user.name || 'Speaker'}.
          </h1>
          <p className="text-xs text-[#71717A] leading-relaxed">
            Key improvement focus for your next run-through: maintain steady camera eye contact during your concluding section.
          </p>
          <div className="pt-2">
            <button
              onClick={onStartPractice}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold btn-primary"
            >
              Start Practice Session
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 lg:border-l border-[#E4E4E7] lg:pl-6">
          <div className="space-y-0.5">
            <div className="text-2xl font-bold text-[#18181B]">
              {sessions.length > 0 ? sessions.length : 12}
            </div>
            <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
              Sessions Completed
            </span>
          </div>

          <div className="h-8 w-px bg-[#E4E4E7]" />

          <div className="space-y-0.5">
            <div className="text-2xl font-bold text-[#18181B]">
              4h 18m
            </div>
            <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
              Time Practiced
            </span>
          </div>

          <div className="h-8 w-px bg-[#E4E4E7]" />

          <div className="space-y-0.5">
            <div className="text-2xl font-bold text-[#2563EB]">
              +18%
            </div>
            <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
              Consistency
            </span>
          </div>
        </div>

      </div>

      {/* 2. PERFORMANCE TRAJECTORY CHART & HIGHLIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Chart */}
        <div className="lg:col-span-2 card-base p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
                Performance History
              </span>
              <h3 className="text-base font-bold text-[#18181B]">Presentation Score Trajectory</h3>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
              +12 PTS Avg
            </span>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#71717A" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717A" fontSize={11} domain={[50, 100]} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E4E4E7', color: '#18181B', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Highlights */}
        <div className="card-base p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-semibold text-[#71717A] uppercase tracking-wider block">
              Key Insights
            </span>
            <h3 className="text-base font-bold text-[#18181B]">Recent Observations</h3>

            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-[#F4F4F5] space-y-0.5">
                <span className="text-xs font-semibold text-[#18181B] block">Eye Contact Consistency</span>
                <p className="text-xs text-[#71717A]">Maintained &gt;85% camera gaze during recent 3 sessions.</p>
              </div>

              <div className="p-3 rounded-lg bg-[#F4F4F5] space-y-0.5">
                <span className="text-xs font-semibold text-[#18181B] block">Pace Control</span>
                <p className="text-xs text-[#71717A]">Average speaking pace stayed stable at 142 WPM.</p>
              </div>
            </div>
          </div>

          <button
            onClick={onStartPractice}
            className="w-full py-2.5 rounded-lg font-semibold text-xs btn-primary flex items-center justify-center gap-2"
          >
            <span>Start Practice Round</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* 3. SESSION HISTORY */}
      <div className="card-base p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#18181B]">Session History</h3>
          <span className="text-xs text-[#71717A] font-medium">Showing last {sessions.length} sessions</span>
        </div>

        {sessions.length > 0 ? (
          <div className="space-y-2">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                onClick={() => handleOpenSession(sess.sessionId || sess.id)}
                className="p-4 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7] hover:border-[#2563EB] cursor-pointer transition-colors flex items-center justify-between gap-4 group"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#F4F4F5] text-[#18181B] text-[10px] font-semibold uppercase">
                      {sess.mode.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-[#71717A]">
                      {new Date(sess.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-[#18181B] group-hover:text-[#2563EB] transition">
                    {sess.title}
                  </h4>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right space-y-0.5">
                    <span className="text-[10px] font-mono text-[#71717A] uppercase block">SCORE</span>
                    <span className="text-base font-bold text-[#18181B]">{sess.overallScore ?? 'N/A'}</span>
                  </div>
                  <div className="p-2 rounded bg-white text-[#71717A] group-hover:text-[#2563EB] border border-[#E4E4E7] transition">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center space-y-2 rounded-lg bg-[#FAFAFA] border border-[#E4E4E7]">
            <Mic className="w-6 h-6 text-[#71717A] mx-auto" />
            <p className="text-xs font-semibold text-[#18181B]">No saved sessions yet. Start your first practice round!</p>
            <button
              onClick={onStartPractice}
              className="px-4 py-2 rounded-lg font-semibold text-xs btn-primary mt-2"
            >
              Start Practice
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
