export type PracticeMode = 
  | 'free_speech' 
  | 'timed_pitch' 
  | 'qa_prep' 
  | 'interview_simulation'
  | 'presentation'
  | 'startup_pitch'
  | 'hr_interview'
  | 'tech_interview'
  | 'viva'
  | 'debate';

export type PracticeModeId = PracticeMode;

export type EnvironmentType = 
  | 'conference_room' 
  | 'auditorium' 
  | 'virtual_meeting'
  | 'ted_stage'
  | 'lecture_hall'
  | 'conference'
  | 'boardroom'
  | 'classroom'
  | 'interview_room'
  | 'online_meeting';

export type EnvironmentId = EnvironmentType;

export type AudienceType = 
  | 'supportive' 
  | 'critical' 
  | 'distracted' 
  | 'mixed'
  | 'friendly'
  | 'neutral'
  | 'investors'
  | 'college_students'
  | 'professor'
  | 'conference';

export type AudienceTypeId = AudienceType;

export type AudienceSizeCount = number;

export type AudienceReactionState = string;

export interface UploadedSlide {
  id: string;
  name?: string;
  title?: string;
  url?: string;
  pageIndex?: number;
  contentSnippet?: string;
}

export interface PracticeSessionSettings {
  mode: PracticeMode;
  environment: EnvironmentType;
  audienceType: AudienceType;
  audienceSize: number;
  targetDurationMinutes?: number;
  targetDurationSeconds?: number;
  speechTitle: string;
  slides?: UploadedSlide[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface VoiceScoreBreakdown {
  score?: number;
  speechDetected?: boolean;
  wpm?: number;
  wordCount?: number;
  totalWordCount?: number;
  speechDuration?: number;
  isSilent?: boolean;
  pauseCount?: number;
  avgPauseDurationSec?: number;
  avgPauseDuration?: number;
  longestPauseSec?: number;
  longestPause?: number;
  pitchVarianceScore?: number;
  pitchVariation?: number;
  volumeConsistencyScore?: number;
  volumeConsistency?: number;
  monotoneDetectionPct?: number;
  fillerWords?: Record<string, number>;
  fillerCount?: number;
  fillerWordCount?: number;
  fillerWordsPerMinute?: number;
  fillerTimestamps?: Array<{ word: string; timestampSec: number; timeFormatted: string }>;
  speakingRateChanges?: number[];
  pronunciationClarityScore?: number;
  pronunciationClarity?: number;
}

export interface VisionEventItem {
  timeFormatted: string;
  timestampSec: number;
  title: string;
  description: string;
}

export interface BodyLanguageScoreBreakdown {
  score?: number;
  faceDetected?: boolean;
  bodyVisible?: boolean;
  message?: string;

  postureScore?: number;
  uprightPosturePct?: number;
  slouchingPct?: number;
  slouchEventsCount?: number;
  totalSlouchSeconds?: number;

  headForwardPct?: number;
  headDownPct?: number;
  headLeftPct?: number;
  headRightPct?: number;

  shoulderBalancedPct?: number;
  unevenShouldersPct?: number;

  forwardLeanPct?: number;
  backwardLeanPct?: number;
  leftLeanPct?: number;
  rightLeanPct?: number;

  stabilityPct?: number;
  swayingPct?: number;
  rockingPct?: number;

  eyeContactPct?: number;
  lookingLeftPct?: number;
  lookingRightPct?: number;
  lookingDownPct?: number;
  lookingAwayPct?: number;

  gestureFrequency?: number;
  openGesturesCount?: number;
  closedArmsPct?: number;
  handsNotVisiblePct?: number;
  naturalGestureMovementPct?: number;

  excessivePacingPct?: number;
  constantSwayingPct?: number;
  standingStillPct?: number;
  naturalMovementPct?: number;

  smileFrequency?: number;
  neutralExpressionPct?: number;
  engagedExpressionPct?: number;
  nervousExpressionPct?: number;

  fidgetingPct?: number;
  handGestureScore?: number;
  visionEvents?: VisionEventItem[];
}

export interface TimelineEvent {
  id?: string;
  startTimestamp: number;
  endTimestamp: number;
  timeFormatted: string;
  title: string;
  eventDescription: string;
  metricTag: 'Eye Contact' | 'Voice' | 'Posture' | 'Pacing' | 'Content' | 'Audience';
  eventType: 'positive' | 'warning' | 'critical';
}

export interface AIQuestion {
  id: string;
  personaName: string;
  personaRole: string;
  question: string;
  sampleAnswerHint: string;
  userAnswerText?: string;
  answerScore?: number;
  aiFeedback?: string;
}

export interface AnalysisDebugInfo {
  audioReceived: boolean;
  videoReceived: boolean;
  audioDurationSeconds: number;
  speechDetected: boolean;
  transcriptWordCount: number;
  transcriptPreview: string;
  whisperCompleted: boolean;
  voiceAnalysisCompleted: boolean;
  bodyAnalysisCompleted: boolean;
  timelineEventsDetected: number;
  llmReceivedTranscript: boolean;
  llmReceivedMetrics: boolean;
}

export interface SessionReport {
  id: string;
  sessionId: string;
  date: string;
  title: string;
  mode: PracticeMode;
  environment: EnvironmentType;
  audienceType: AudienceType;
  audienceSize: number;
  durationSeconds: number;
  videoUrl?: string;
  audioUrl?: string;
  speechDetected?: boolean;

  overallScore?: number | null;
  voiceScore?: number | null;
  bodyLanguageScore?: number | null;
  structureScore?: number | null;
  engagementScore?: number | null;
  professionalismScore?: number | null;

  overall_score?: number | null;
  voice_score?: number | null;
  body_score?: number | null;
  content_score?: number | null;
  engagement_score?: number | null;

  overallSummary: string;
  thingsDoneWell: string[];
  areasForImprovement: string[];
  recommendations: string[];

  voiceDetails: VoiceScoreBreakdown;
  bodyLanguageDetails: BodyLanguageScoreBreakdown;

  timeline: TimelineEvent[];
  transcript: string;
  aiQuestions: AIQuestion[];
  debugInfo?: AnalysisDebugInfo;
}

export interface PracticeModeConfig {
  id: PracticeMode;
  title: string;
  subtitle?: string;
  description: string;
  icon?: string;
  iconName?: string;
  recommendedDuration?: string;
  suggestedDurationMinutes?: number;
  recommendedAudience?: string;
}

export interface EnvironmentConfig {
  id: EnvironmentType;
  title?: string;
  name?: string;
  description: string;
  capacity?: string;
  bgGradient?: string;
  lightingTheme?: string;
  stageType?: string;
  ambientAudio?: string;
}

export interface AudiencePersonalityConfig {
  id: AudienceType;
  title?: string;
  name?: string;
  description: string;
  traits: string[];
  baseMood?: string;
}
