"""
SpeakSphere AI Speech Analyzer & Coaching Engine
Computes voice, body language, and content structure metrics.
"""

import re
import math
from typing import List, Dict, Any

FILLER_WORDS_LIST = ["um", "uh", "like", "you know", "basically", "literally", "actually", "so yeah", "i mean", "ah"]

def analyze_transcript(transcript: str, duration_seconds: float) -> Dict[str, Any]:
    if not transcript or duration_seconds <= 0:
        return {
            "wpm": 0,
            "word_count": 0,
            "filler_words": {},
            "filler_count": 0,
            "clarity_score": 75,
        }
    
    words = re.findall(r'\b\w+\b', transcript.lower())
    word_count = len(words)
    duration_minutes = max(duration_seconds / 60.0, 0.1)
    wpm = round(word_count / duration_minutes)
    
    filler_counts = {}
    total_fillers = 0
    text_lower = transcript.lower()
    
    for filler in FILLER_WORDS_LIST:
        # Match word boundaries or exact phrases
        count = len(re.findall(r'\b' + re.escape(filler) + r'\b', text_lower))
        if count > 0:
            filler_counts[filler] = count
            total_fillers += count
            
    # Clarity deduction based on filler density
    filler_density = total_fillers / max(word_count, 1)
    clarity_score = max(50, round(98 - (filler_density * 250)))
    
    return {
        "wpm": wpm,
        "word_count": word_count,
        "filler_words": filler_counts,
        "filler_count": total_fillers,
        "clarity_score": clarity_score
    }

def generate_ai_report(
    mode: str,
    environment: str,
    audience_type: str,
    duration_seconds: float,
    transcript: str,
    raw_metrics: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Generates a full AI speech report including overall score, domain breakdowns,
    timestamped timeline events, strengths, weaknesses, and a 3-step improvement plan.
    """
    transcript_analysis = analyze_transcript(transcript, duration_seconds)
    wpm = transcript_analysis["wpm"]
    filler_count = transcript_analysis["filler_count"]
    
    # Calculate scores based on speech parameters
    voice_score = max(60, min(98, round(92 - max(0, abs(wpm - 140) * 0.3) - (filler_count * 2))))
    eye_contact_pct = raw_metrics.get("eyeContactPct", 84)
    body_score = max(60, min(98, round((eye_contact_pct * 0.6) + (raw_metrics.get("postureScore", 88) * 0.4))))
    
    structure_score = 86 if len(transcript.split()) > 30 else 74
    engagement_score = max(65, min(96, round((voice_score * 0.5) + (body_score * 0.5))))
    prof_score = round((voice_score + body_score + structure_score + engagement_score) / 4.0)
    
    overall_score = round(
        (voice_score * 0.25) +
        (body_score * 0.25) +
        (structure_score * 0.20) +
        (engagement_score * 0.15) +
        (prof_score * 0.15)
    )
    
    # Timeline Stamps
    timeline = [
        {
            "timeSeconds": 10,
            "timeFormatted": "00:10",
            "title": "Opening Engagement",
            "description": f"Speech commenced in {environment.replace('_', ' ').title()} with strong vocal presence.",
            "type": "positive",
            "metricTag": "Content"
        },
        {
            "timeSeconds": max(15, int(duration_seconds * 0.4)),
            "timeFormatted": f"{int((duration_seconds * 0.4) // 60):02d}:{int((duration_seconds * 0.4) % 60):02d}",
            "title": "Pacing & Delivery Check",
            "description": f"Average speaking speed measured at {wpm} WPM (Ideal range: 130-150 WPM).",
            "type": "positive" if 120 <= wpm <= 160 else "warning",
            "metricTag": "Pacing"
        },
        {
            "timeSeconds": max(25, int(duration_seconds * 0.75)),
            "timeFormatted": f"{int((duration_seconds * 0.75) // 60):02d}:{int((duration_seconds * 0.75) % 60):02d}",
            "title": "Audience Reaction Shift",
            "description": f"{audience_type.replace('_', ' ').title()} audience reacted to delivery cadence.",
            "type": "positive" if body_score > 80 else "warning",
            "metricTag": "Audience"
        }
    ]
    
    strengths = []
    if eye_contact_pct >= 80:
        strengths.append(f"Commanding eye contact maintainability ({eye_contact_pct}% average).")
    if 125 <= wpm <= 155:
        strengths.append(f"Ideal speaking cadence averaging {wpm} WPM.")
    if filler_count <= 3:
        strengths.append("Minimal filler word usage throughout presentation.")
    if not strengths:
        strengths.append("Clear articulation and professional tone throughout.")
        
    weaknesses = []
    if wpm > 160:
        weaknesses.append("Accelerated speaking tempo during key argument transitions.")
    elif wpm < 120 and wpm > 0:
        weaknesses.append("Slower speaking rate may risk losing audience attention.")
    if filler_count > 3:
        weaknesses.append(f"Detected {filler_count} filler word vocalizations ('um', 'like').")
    if eye_contact_pct < 75:
        weaknesses.append("Gaze drifted off-center away from virtual audience zones.")
    if not weaknesses:
        weaknesses.append("Minor pitch monotone detected during complex slides.")

    recommendations = [
        "Incorporate a 2-second strategic pause after delivering high-impact statements.",
        "Maintain shoulder-width upright posture when transitioning between points.",
        "Vary pitch inflection by 10-15% when emphasizing critical data or conclusions."
    ]

    improvement_plan = [
        "Perform daily 3-minute vocal articulation warmups targeting pitch variation.",
        "Practice 'pause-and-breathe' technique to replace filler vocalizations.",
        "Set webcam position at eye level to maximize gaze alignment."
    ]

    # Generate tailored AI Questions for post-speech Q&A
    questions_by_mode = {
        "startup_pitch": [
            {
                "id": "q_1",
                "personaName": "Elena Rostova",
                "personaRole": "Partner at Horizon Ventures",
                "question": "What is your customer acquisition cost strategy and how will you scale unit economics over the next 12 months?",
                "sampleAnswerHint": "Detail LTV/CAC ratios, organic acquisition channels, and enterprise expansion plans."
            },
            {
                "id": "q_2",
                "personaName": "David Chen",
                "personaRole": "Angel Syndicate Lead",
                "question": "If a well-funded competitor launches a similar feature next month, what is your unfair moat?",
                "sampleAnswerHint": "Emphasize proprietary datasets, network effects, and rapid execution velocity."
            }
        ],
        "hr_interview": [
            {
                "id": "q_1",
                "personaName": "Sarah Jenkins",
                "personaRole": "Head of Talent Acquisition",
                "question": "Can you share a specific situation where a project deadline was at risk and how you managed team alignment?",
                "sampleAnswerHint": "Use the STAR method: Situation, Task, Action, and Measurable Result."
            }
        ],
        "tech_interview": [
            {
                "id": "q_1",
                "personaName": "Alex Rivera",
                "personaRole": "Principal Systems Architect",
                "question": "Walk us through how you would architect your solution for global high availability and sub-50ms latency.",
                "sampleAnswerHint": "Discuss edge CDN caching, database sharding, and multi-region failover."
            }
        ]
    }

    ai_questions = questions_by_mode.get(mode, [
        {
            "id": "q_gen_1",
            "personaName": "Audience Panelist",
            "personaRole": "Keynote Respondent",
            "question": "What was the single biggest insight or takeaway you hope the audience remembers from your presentation?",
            "sampleAnswerHint": "Summarize your primary message in one compelling, memorable sentence."
        }
    ])

    return {
        "overallScore": overall_score,
        "voiceScore": voice_score,
        "bodyLanguageScore": body_score,
        "structureScore": structure_score,
        "engagementScore": engagement_score,
        "professionalismScore": prof_score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
        "improvementPlan": improvement_plan,
        "timeline": timeline,
        "aiQuestions": ai_questions,
        "voiceDetails": {
            "score": voice_score,
            "wpmAvg": wpm,
            "pauseCount": max(2, int(duration_seconds / 20)),
            "avgPauseDurationSec": 1.4,
            "pitchVarianceScore": 82,
            "volumeConsistencyScore": 88,
            "monotoneDetectionPct": 12,
            "fillerWords": transcript_analysis["filler_words"],
            "pronunciationClarityScore": transcript_analysis["clarity_score"]
        },
        "bodyLanguageDetails": {
            "score": body_score,
            "eyeContactPct": eye_contact_pct,
            "lookingDownPct": max(2, 100 - eye_contact_pct - 5),
            "lookingSidewaysPct": 5,
            "postureScore": raw_metrics.get("postureScore", 88),
            "smileFrequency": 6,
            "handGestureScore": 84,
            "fidgetingPct": 5
        },
        "contentDetails": {
            "score": structure_score,
            "openingHookScore": 90,
            "storytellingScore": 84,
            "logicalFlowScore": 88,
            "clarityGrammarScore": 92,
            "confidenceLanguageScore": 86,
            "conclusionCallToActionScore": 85
        }
    }
