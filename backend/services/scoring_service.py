"""
SpeakSphere Pure Mathematical Backend Scoring Engine
Calculates:
- Voice Delivery (30%)
- Body Language (30%)
- Speech Content (30%)
- Audience Engagement (10%)
- Overall Score
The LLM never generates scores.

STRICT RULE:
If speech_detected is False or duration < 3.0s:
Do NOT calculate scores. Return all scores as None.
"""

import re
from typing import Dict, Any

def compute_speech_scores(
    audio_analysis: Dict[str, Any],
    body_analysis: Dict[str, Any],
    word_count: int,
    duration_seconds: float
) -> Dict[str, Any]:
    speech_detected = audio_analysis.get("speechDetected", False) and word_count > 0

    # NO SPEECH / SHORT RECORDING CASE: DO NOT ASSIGN SCORES
    if duration_seconds < 3.0 or not speech_detected:
        return {
            "speechDetected": False,
            "overall_score": None,
            "voice_score": None,
            "body_score": None,
            "content_score": None,
            "engagement_score": None
        }

    # 1. Voice Delivery Score (30%)
    wpm = audio_analysis.get("wpm", 135)
    wpm_score = max(30, min(98, round(98 - max(0, abs(wpm - 140) * 0.5))))
    vol_score = audio_analysis.get("volumeConsistency", 85)
    pitch_score = audio_analysis.get("pitchVariation", 80)
    pause_avg = audio_analysis.get("avgPauseDuration", 1.4)
    pause_score = max(30, min(98, round(95 - max(0, abs(pause_avg - 1.5) * 15))))
    filler_count = audio_analysis.get("fillerWordCount", 0)
    filler_penalty = filler_count * 2.5
    clarity_score = audio_analysis.get("pronunciationClarity", 88)

    voice_score = max(20, min(99, round(
        (wpm_score * 0.25) + 
        (vol_score * 0.20) + 
        (pitch_score * 0.20) + 
        (pause_score * 0.15) + 
        (clarity_score * 0.20) - 
        filler_penalty
    )))

    # 2. Body Language Score (30%)
    body_visible = body_analysis.get("bodyVisible", True)
    if not body_visible:
        body_score = 0
    else:
        eye_score = body_analysis.get("eyeContactPct", 0)
        posture_score = body_analysis.get("postureScore", body_analysis.get("uprightPosturePct", 0))
        gesture_score = body_analysis.get("naturalGestureMovementPct", 0)
        smile_freq = body_analysis.get("smileFrequency", 0)
        engaged_expr = body_analysis.get("engagedExpressionPct", 0)
        facial_score = min(98, round(engaged_expr * 2.5 + smile_freq * 5))
        movement_score = body_analysis.get("stabilityPct", body_analysis.get("naturalMovementPct", 0))

        body_score = max(0, min(99, round(
            (eye_score * 0.35) + 
            (posture_score * 0.25) + 
            (gesture_score * 0.15) + 
            (facial_score * 0.15) + 
            (movement_score * 0.10)
        )))

    # 3. Speech Content Score (30%)
    transcript_text = audio_analysis.get("transcript", "")
    words = re.findall(r'\b\w+\b', transcript_text.lower())
    unique_ratio = (len(set(words)) / max(len(words), 1)) if words else 0.2
    
    word_count_score = max(40, min(98, round(50 + min(word_count / 3.0, 45))))
    vocab_score = max(40, min(98, round(unique_ratio * 120)))
    
    sentences = [s.strip() for s in re.split(r'[.!?]+', transcript_text) if s.strip()]
    structure_score = max(45, min(98, round(60 + min(len(sentences) * 5, 35))))

    content_score = max(20, min(99, round(
        (word_count_score * 0.40) + 
        (vocab_score * 0.30) + 
        (structure_score * 0.30)
    )))

    # 4. Audience Engagement Score (10%)
    engagement_score = max(20, min(99, round(
        ((eye_score if body_visible else 0) * 0.35) + 
        (pitch_score * 0.25) + 
        (wpm_score * 0.20) + 
        (body_score * 0.20)
    )))

    # 5. Dynamic Weighted Overall Score (30% Voice, 30% Body, 30% Content, 10% Engagement)
    overall_score = round(
        (0.30 * voice_score) + 
        (0.30 * body_score) + 
        (0.30 * content_score) + 
        (0.10 * engagement_score)
    )

    return {
        "speechDetected": True,
        "voice_score": voice_score,
        "body_score": body_score,
        "content_score": content_score,
        "engagement_score": engagement_score,
        "overall_score": overall_score
    }
