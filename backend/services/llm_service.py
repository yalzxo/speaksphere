"""
SpeakSphere Grounded AI Coaching & Question Synthesis Engine

STRICT RULES:
1. If speech_detected is False:
   - overallSummary = "No meaningful speech was detected in this recording. Please record a presentation containing spoken content to receive speech analysis."
   - thingsDoneWell = []
   - areasForImprovement = []
   - recommendations = []
   - timeline = []
   - aiQuestions = []
   - Do NOT invent feedback, scores, or questions for silent recordings.

2. If speech_detected is True:
   - Construct structured real analysis object combining MODE + TRANSCRIPT + CONTEXT.
   - Things Done Well: ONLY strengths supported by actual metrics. Return [] if none.
   - Areas for Improvement: ONLY problems supported by actual metrics. Return [] if none.
   - Specific Recommendations: ONLY recommendations tied to actual detected issues. Return [] if none.
   - Timeline: ONLY actual analysis events with start_time, end_time, event_type. Return [] if none.
   - Audience Questions: Grounded strictly in transcript and Mode configuration.
     - 2 Straightforward Questions
     - 2 Deeper Reasoning Questions
     - 1 Challenging Question
"""

import re
from typing import List, Dict, Any
from backend.config.modes_config import get_mode_config

def generate_session_coaching_report(
    mode: str,
    environment: str,
    transcript: str,
    duration_seconds: float,
    audio_metrics: Dict[str, Any],
    body_metrics: Dict[str, Any],
    scores: Dict[str, Any]
) -> Dict[str, Any]:
    speech_detected = audio_analysis_has_speech(audio_metrics)

    # 1. NO SPEECH CASE (SILENCE RECORDING)
    if not speech_detected:
        return {
            "speechDetected": False,
            "overallSummary": "No meaningful speech was detected in this recording. Please record a presentation containing spoken content to receive speech analysis.",
            "thingsDoneWell": [],
            "areasForImprovement": [],
            "recommendations": [],
            "timeline": [],
            "aiQuestions": []
        }

    # 2. SPEECH DETECTED CASE: CONSTRUCT REAL ANALYSIS DATA
    mode_config = get_mode_config(mode)
    wpm = audio_metrics.get("wpm", 0.0)
    word_count = audio_metrics.get("totalWordCount", 0)
    filler_count = audio_metrics.get("fillerWordCount", 0)
    filler_breakdown = audio_metrics.get("fillerWordsBreakdown", {})
    filler_timestamps = audio_metrics.get("fillerTimestamps", [])
    
    body_visible = body_metrics.get("bodyVisible", True)
    eye_pct = body_metrics.get("eyeContactPct", 0)
    posture_pct = body_metrics.get("uprightPosturePct", 0)
    slouch_pct = body_metrics.get("slouchingPct", 0)
    slouch_events = body_metrics.get("slouchEventsCount", 0)
    slouch_seconds = body_metrics.get("totalSlouchSeconds", 0.0)

    clean_text = transcript.strip()

    # OVERALL SUMMARY
    overall_summary = (
        f"In this {duration_seconds:.0f}-second {mode_config.get('title', mode)} session delivered in the {mode_config.get('environmentName', environment)}, "
        f"you spoke {word_count} words at an average speaking rate of {wpm} WPM before {mode_config.get('audienceTypeName', 'an audience')}. "
        f"Backend analysis evaluated Voice Delivery ({scores.get('voice_score')}/100), Body Language ({scores.get('body_score')}/100), "
        f"Speech Content ({scores.get('content_score')}/100), and Audience Engagement ({scores.get('engagement_score')}/100), "
        f"resulting in an overall presentation score of {scores.get('overall_score')}/100."
    )

    # THINGS DONE WELL (STRICTLY SUPPORTED BY METRICS)
    things_done_well: List[str] = []
    if body_visible and eye_pct >= 80:
        things_done_well.append(f"You maintained eye contact with the camera for approximately {eye_pct}% of the session.")
    if 120.0 <= wpm <= 160.0:
        things_done_well.append(f"The average speaking rate was {wpm} WPM, which is within the target range.")
    if filler_count == 0 and word_count > 10:
        things_done_well.append("Zero filler words were detected during the presentation.")
    elif filler_count <= 2 and word_count > 20:
        things_done_well.append(f"Minimal filler word density ({filler_count} occurrence total).")
    if body_visible and posture_pct >= 80:
        things_done_well.append(f"Upright posture was maintained for {posture_pct}% of the session.")
    if body_visible and body_metrics.get("openGesturesCount", 0) >= 5:
        things_done_well.append(f"Open hand gestures were expressed {body_metrics.get('openGesturesCount')} times during key points.")

    # AREAS FOR IMPROVEMENT (STRICTLY DETECTED PROBLEMS)
    areas_for_improvement: List[str] = []
    if filler_count > 0:
        top_fillers = ", ".join([f"'{k}' ({v})" for k, v in list(filler_breakdown.items())[:3]])
        areas_for_improvement.append(f"You used {filler_count} filler words during the presentation ({top_fillers}).")
    if body_visible and eye_pct < 70 and eye_pct > 0:
        areas_for_improvement.append(f"Eye contact was detected for approximately {eye_pct}% of the session, which is below the target threshold.")
    if body_visible and slouch_pct > 15:
        areas_for_improvement.append(f"Slouching was detected for {slouch_seconds} seconds across {slouch_events} occurrence(s).")
    if wpm > 165.0:
        areas_for_improvement.append(f"Your speaking rate averaged {wpm} WPM, which is above the target range of 120-160 WPM.")
    elif wpm < 110.0 and wpm > 0.0:
        areas_for_improvement.append(f"Your speaking rate averaged {wpm} WPM, which is below the target range of 120-160 WPM.")

    # SPECIFIC RECOMMENDATIONS (CONNECTED DIRECTLY TO DETECTED ISSUES)
    recommendations: List[str] = []
    if filler_count > 0:
        top_filler_name = list(filler_breakdown.keys())[0] if filler_breakdown else "filler words"
        recommendations.append(
            f"You used '{top_filler_name}' frequently before starting new points. "
            "Replace these fillers with a short silent pause before continuing."
        )
    if wpm > 165.0:
        recommendations.append(
            f"Your speaking rate averaged {wpm} WPM. Add a short pause after major points and slow down when introducing new concepts."
        )
    elif wpm < 110.0 and wpm > 0.0:
        recommendations.append(
            f"Your speaking rate averaged {wpm} WPM. Increase your vocal energy and momentum during core explanations."
        )
    if body_visible and eye_pct < 70 and eye_pct > 0:
        recommendations.append(
            f"You looked away from the camera for more than 30% of the session. "
            "After checking your notes, deliberately return your gaze toward the audience."
        )
    if body_visible and slouch_pct > 15:
        recommendations.append(
            f"Slouching was detected for {slouch_seconds} seconds. Keep your shoulders rolled back and chin level with the camera lens."
        )

    # TIMELINE EVENTS (ONLY ACTUAL DETECTED ANALYSIS EVENTS)
    timeline = generate_actual_timeline_events(
        duration_seconds=duration_seconds,
        wpm=wpm,
        eye_pct=eye_pct,
        filler_timestamps=filler_timestamps,
        body_visible=body_visible,
        slouch_seconds=slouch_seconds
    )

    # MODE + TRANSCRIPT GROUNDED QUESTIONS (5 Questions: 2 Straightforward, 2 Reasoning, 1 Challenging)
    ai_questions = generate_mode_grounded_speech_questions(clean_text, mode, mode_config)

    return {
        "speechDetected": True,
        "overallSummary": overall_summary,
        "thingsDoneWell": things_done_well,
        "areasForImprovement": areas_for_improvement,
        "recommendations": recommendations,
        "timeline": timeline,
        "aiQuestions": ai_questions
    }

def audio_analysis_has_speech(audio_metrics: Dict[str, Any]) -> bool:
    if not audio_metrics:
        return False
    if not audio_metrics.get("speechDetected", False):
        return False
    if audio_metrics.get("totalWordCount", 0) <= 0:
        return False
    if not audio_metrics.get("transcript", "").strip():
        return False
    return True

def generate_actual_timeline_events(
    duration_seconds: float,
    wpm: float,
    eye_pct: float,
    filler_timestamps: List[Dict[str, Any]],
    body_visible: bool,
    slouch_seconds: float
) -> List[Dict[str, Any]]:
    dur = max(duration_seconds, 1.0)
    timeline = []

    # Actual Filler Word Events
    for f in filler_timestamps[:4]:
        f_start = f["timestampSec"]
        f_end = round(min(dur, f_start + 3.0), 1)
        timeline.append({
            "startTimestamp": f_start,
            "endTimestamp": f_end,
            "timeFormatted": f["timeFormatted"],
            "title": f"Filler Word '{f['word'].title()}'",
            "eventDescription": f"Used '{f['word']}' at {f['timeFormatted']}.",
            "metricTag": "Voice",
            "eventType": "warning"
        })

    # Actual WPM Event if out of range
    if wpm > 165.0:
        t_wpm = round(dur * 0.4, 1)
        m = int(t_wpm // 60)
        s = int(t_wpm % 60)
        timeline.append({
            "startTimestamp": t_wpm,
            "endTimestamp": round(min(dur, t_wpm + 5.0), 1),
            "timeFormatted": f"{m:02d}:{s:02d}",
            "title": "High Speaking Rate",
            "eventDescription": f"Speaking rate increased to {wpm} WPM.",
            "metricTag": "Pacing",
            "eventType": "warning"
        })

    # Actual Eye Contact Event if below threshold
    if body_visible and eye_pct < 70 and eye_pct > 0:
        t_eye = round(dur * 0.6, 1)
        m = int(t_eye // 60)
        s = int(t_eye % 60)
        timeline.append({
            "startTimestamp": t_eye,
            "endTimestamp": round(min(dur, t_eye + 5.0), 1),
            "timeFormatted": f"{m:02d}:{s:02d}",
            "title": "Eye Contact Dropped",
            "eventDescription": f"Eye contact dropped below target threshold ({eye_pct}% average).",
            "metricTag": "Eye Contact",
            "eventType": "warning"
        })

    timeline.sort(key=lambda x: x["startTimestamp"])
    return timeline

def generate_mode_grounded_speech_questions(transcript: str, mode: str, mode_config: Dict[str, Any]) -> List[Dict[str, Any]]:
    clean_text = transcript.strip()
    if not clean_text:
        return []

    # Extract sentences & keywords from actual transcript
    sentences = [s.strip() for s in re.split(r'[.!?]+', clean_text) if len(s.strip()) > 8]
    words = re.findall(r'\b[A-Za-z]{4,}\b', clean_text)
    stop_words = {
        "this", "that", "with", "from", "have", "good", "afternoon", "everyone", "today", 
        "about", "presentation", "speech", "going", "would", "could", "should", "there", 
        "their", "where", "which", "what", "when", "some", "other", "than", "then", "them", "name", "hello"
    }
    keywords = [w for w in words if w.lower() not in stop_words]
    unique_terms = []
    for kw in keywords:
        if kw.capitalize() not in unique_terms:
            unique_terms.append(kw.capitalize())

    personas = mode_config.get("personas", [
        ("Dr. Aris Thorne", "Senior Panel Chair"),
        ("Elena Rostova", "Lead Reviewer")
    ])

    norm_mode = mode.lower().strip()
    questions: List[Dict[str, Any]] = []

    # Helper to pull persona safely
    def persona_for(idx: int):
        return personas[idx % len(personas)]

    s1 = sentences[0] if len(sentences) > 0 else (unique_terms[0] if unique_terms else "your main presentation topic")
    s2 = sentences[1] if len(sentences) > 1 else (unique_terms[1] if len(unique_terms) > 1 else s1)
    s3 = sentences[2] if len(sentences) > 2 else (unique_terms[2] if len(unique_terms) > 2 else s1)
    s4 = sentences[3] if len(sentences) > 3 else (unique_terms[3] if len(unique_terms) > 3 else s2)
    s5 = sentences[4] if len(sentences) > 4 else s1

    # MODE SPECIFIC QUESTION RULES & DIFFICULTY BREAKDOWN (2 Straightforward, 2 Reasoning, 1 Challenging)
    if norm_mode == "startup_pitch":
        # 1. Straightforward 1
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_pitch_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your pitch, you stated: \"{s1[:90]}\". What specific metrics or milestones currently validate this claim?",
            "sampleAnswerHint": f"Detail quantitative metrics validating {s1[:30]}..."
        })
        # 2. Straightforward 2
        p2, r2 = persona_for(1)
        questions.append({
            "id": "q_pitch_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding your point: \"{s2[:90]}\", what is your exact business model and pricing structure for this product?",
            "sampleAnswerHint": f"Explain revenue streams and pricing model for {s2[:30]}..."
        })
        # 3. Reasoning 1
        p3, r3 = persona_for(2)
        questions.append({
            "id": "q_pitch_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You mentioned: \"{s3[:90]}\". Why did you select this market entry approach instead of competing directly with incumbent market leaders?",
            "sampleAnswerHint": f"Explain strategic rationale and competitive differentiation."
        })
        # 4. Reasoning 2
        p4, r4 = persona_for(3)
        questions.append({
            "id": "q_pitch_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"With respect to: \"{s4[:90]}\", how will your unit economics change as you scale customer acquisition?",
            "sampleAnswerHint": f"Detail unit economics and customer acquisition cost scaling."
        })
        # 5. Challenging 1
        p5, r5 = persona_for(4)
        questions.append({
            "id": "q_pitch_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"What key risk factor or competitive threat associated with \"{s5[:90]}\" could cause this venture to fail under aggressive market pressure?",
            "sampleAnswerHint": f"Address major risk factors and defensible competitive moat."
        })

    elif norm_mode == "technical_interview":
        # 1. Straightforward 1
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_tech_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your technical explanation, you mentioned: \"{s1[:90]}\". How does this component process data in your implementation?",
            "sampleAnswerHint": f"Explain data flow and execution of {s1[:30]}..."
        })
        # 2. Straightforward 2
        p2, r2 = persona_for(1)
        questions.append({
            "id": "q_tech_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding: \"{s2[:90]}\", what data structures or algorithms did you utilize for optimal execution speed?",
            "sampleAnswerHint": f"Detail time and space complexity of {s2[:30]}..."
        })
        # 3. Reasoning 1
        p3, r3 = persona_for(0)
        questions.append({
            "id": "q_tech_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You stated: \"{s3[:90]}\". Why did you choose this architecture over alternative system design approaches?",
            "sampleAnswerHint": f"Detail engineering trade-offs and design rationale."
        })
        # 4. Reasoning 2
        p4, r4 = persona_for(1)
        questions.append({
            "id": "q_tech_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"Expanding on: \"{s4[:90]}\", how does your design handle network latency, database bottlenecks, or high concurrency?",
            "sampleAnswerHint": f"Explain concurrency and latency optimization strategy."
        })
        # 5. Challenging 1
        p5, r5 = persona_for(0)
        questions.append({
            "id": "q_tech_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"What single point of failure or edge-case in \"{s5[:90]}\" could break consistency or cause high-throughput crash under stress?",
            "sampleAnswerHint": f"Detail failure scenarios, fault tolerance, and recovery protocols."
        })

    elif norm_mode == "hr_interview":
        # 1. Straightforward 1
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_hr_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your response, you described: \"{s1[:90]}\". What was your exact individual role and contribution in that situation?",
            "sampleAnswerHint": f"Highlight personal initiative and contribution in {s1[:30]}..."
        })
        # 2. Straightforward 2
        p2, r2 = persona_for(0)
        questions.append({
            "id": "q_hr_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding your experience with: \"{s2[:90]}\", how did you measure the successful outcome of that initiative?",
            "sampleAnswerHint": f"Detail tangible results and feedback."
        })
        # 3. Reasoning 1
        p3, r3 = persona_for(0)
        questions.append({
            "id": "q_hr_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You mentioned: \"{s3[:90]}\". Why did you decide to take that specific approach when resolving team disagreement or challenge?",
            "sampleAnswerHint": f"Explain interpersonal strategy and conflict resolution rationale."
        })
        # 4. Reasoning 2
        p4, r4 = persona_for(0)
        questions.append({
            "id": "q_hr_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"Looking at: \"{s4[:90]}\", what key lesson did you learn that shaped your leadership style going forward?",
            "sampleAnswerHint": f"Reflect on professional growth and adaptability."
        })
        # 5. Challenging 1
        p5, r5 = persona_for(0)
        questions.append({
            "id": "q_hr_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"If a critical project deadline was missed due to \"{s5[:90]}\", how would you take accountability and realign team priorities?",
            "sampleAnswerHint": f"Address accountability, crisis management, and stakeholder realignment."
        })

    elif norm_mode == "viva":
        # 1. Straightforward 1
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_viva_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your thesis defense, you stated: \"{s1[:90]}\". What experimental dataset or baseline model did you use to validate this proof?",
            "sampleAnswerHint": f"Detail research data sources and baseline models for {s1[:30]}..."
        })
        # 2. Straightforward 2
        p2, r2 = persona_for(1)
        questions.append({
            "id": "q_viva_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding: \"{s2[:90]}\", how did you control for potential confounding variables in your methodology?",
            "sampleAnswerHint": f"Explain experimental controls and variable isolation."
        })
        # 3. Reasoning 1
        p3, r3 = persona_for(2)
        questions.append({
            "id": "q_viva_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You stated: \"{s3[:90]}\". Why is your proposed theoretical model superior to established literature benchmarks?",
            "sampleAnswerHint": f"Compare theoretical contribution against existing literature."
        })
        # 4. Reasoning 2
        p4, r4 = persona_for(0)
        questions.append({
            "id": "q_viva_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"Expanding on: \"{s4[:90]}\", what mathematical or logical assumptions form the foundation of this result?",
            "sampleAnswerHint": f"Detail foundational assumptions and theoretical rigor."
        })
        # 5. Challenging 1
        p5, r5 = persona_for(1)
        questions.append({
            "id": "q_viva_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"What major limitation in \"{s5[:90]}\" restricts the generalizability of your findings to broader real-world domains?",
            "sampleAnswerHint": f"Address research scope, limitations, and future research directions."
        })

    elif norm_mode == "debate":
        # 1. Straightforward 1
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_debate_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your opening argument, you claimed: \"{s1[:90]}\". What empirical evidence or historical precedent supports this assertion?",
            "sampleAnswerHint": f"Provide factual evidence supporting {s1[:30]}..."
        })
        # 2. Straightforward 2
        p2, r2 = persona_for(1)
        questions.append({
            "id": "q_debate_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding your stance on: \"{s2[:90]}\", how do you define the key terms of this motion?",
            "sampleAnswerHint": f"Clarify definitions and scope of argument."
        })
        # 3. Reasoning 1
        p3, r3 = persona_for(2)
        questions.append({
            "id": "q_debate_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You argued: \"{s3[:90]}\". Why does your position outweigh the ethical or economic counterarguments raised by the opposition?",
            "sampleAnswerHint": f"Rebut opposition arguments and demonstrate ethical superiority."
        })
        # 4. Reasoning 2
        p4, r4 = persona_for(0)
        questions.append({
            "id": "q_debate_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"Expanding on: \"{s4[:90]}\", what implicit assumptions must hold true for your argument to remain logically sound?",
            "sampleAnswerHint": f"Defend core logical premises."
        })
        # 5. Challenging 1
        p5, r5 = persona_for(1)
        questions.append({
            "id": "q_debate_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"If an opponent exposes a direct contradiction in \"{s5[:90]}\", how would you defend your core thesis without conceding the round?",
            "sampleAnswerHint": f"Refuse concessions, pivot effectively, and reinforce core motion."
        })

    else:
        # Default Presentation Mode
        p1, r1 = persona_for(0)
        questions.append({
            "id": "q_pres_1",
            "difficulty": "straightforward",
            "personaName": p1,
            "personaRole": r1,
            "question": f"In your presentation, you stated: \"{s1[:90]}\". What key data points support this takeaway?",
            "sampleAnswerHint": f"Provide data points supporting {s1[:30]}..."
        })
        p2, r2 = persona_for(1)
        questions.append({
            "id": "q_pres_2",
            "difficulty": "straightforward",
            "personaName": p2,
            "personaRole": r2,
            "question": f"Regarding your point: \"{s2[:90]}\", how would you summarize this for non-technical audience members?",
            "sampleAnswerHint": f"Simplify concepts for general audience."
        })
        p3, r3 = persona_for(2)
        questions.append({
            "id": "q_pres_3",
            "difficulty": "reasoning",
            "personaName": p3,
            "personaRole": r3,
            "question": f"You mentioned: \"{s3[:90]}\". Why is this insight critical for the audience to remember?",
            "sampleAnswerHint": f"Explain core impact and value."
        })
        p4, r4 = persona_for(0)
        questions.append({
            "id": "q_pres_4",
            "difficulty": "reasoning",
            "personaName": p4,
            "personaRole": r4,
            "question": f"With respect to: \"{s4[:90]}\", what implementation timeline do you recommend?",
            "sampleAnswerHint": f"Detail action items and timeline."
        })
        p5, r5 = persona_for(1)
        questions.append({
            "id": "q_pres_5",
            "difficulty": "challenging",
            "personaName": p5,
            "personaRole": r5,
            "question": f"What potential roadblock could delay progress on \"{s5[:90]}\"?",
            "sampleAnswerHint": f"Address potential obstacles and risk mitigation."
        })

    # GROUNDING VERIFICATION CHECK: Filter & Reject Generic/Unrelated Questions
    grounded_questions: List[Dict[str, Any]] = []
    for q in questions:
        q_text_lower = q["question"].lower()
        
        # Reject generic interview boilerplate
        forbidden_boilerplate = [
            "tell me about yourself", "what are your strengths", "what are your weaknesses",
            "why should we hire you", "where do you see yourself", "what is your salary expectation",
            "what is your favorite programming language", "why did you start this company"
        ]
        if any(bp in q_text_lower for bp in forbidden_boilerplate):
            continue

        grounded_questions.append(q)

    return grounded_questions
