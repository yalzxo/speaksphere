"""
SpeakSphere Centralized Practice Mode Configurations
Single source of truth for all simulation modes.
Controls environment, audience size, audience type, audience behavior, and question generation strategies.
"""

from typing import Dict, Any, List

MODE_CONFIGURATIONS: Dict[str, Dict[str, Any]] = {
    "presentation": {
        "id": "presentation",
        "title": "Keynote Presentation",
        "subtitle": "Public Speaking & Slide Pitching",
        "description": "Deliver structured slides or keynotes to a large audience. Practice pacing, slide transitions, and audience engagement.",
        "environment": "conference_hall",
        "environmentName": "Conference / Lecture Hall",
        "audience_size": 30,
        "audience_type": "professional",
        "audienceTypeName": "30-Person Professional Audience",
        "audienceBehaviors": [
            "Attentive listening & nodding",
            "Taking notes on slides",
            "Occasional brief distraction",
            "Increasing engagement when speech is strong",
            "Applause at conclusion"
        ],
        "question_style": "presentation_content",
        "questionFocus": ["structure", "key takeaways", "data points", "clarifications"],
        "personas": [
            ("Dr. Aris Thorne", "Senior Keynote Chair"),
            ("Elena Rostova", "Panel Moderator"),
            ("Marcus Vance", "Conference Delegate")
        ]
    },

    "hr_interview": {
        "id": "hr_interview",
        "title": "HR Behavioral Interview",
        "subtitle": "Behavioral & Culture Fit",
        "description": "Simulate a 1-on-1 behavioral interview with a senior HR manager evaluating soft skills and culture fit.",
        "environment": "interview_room",
        "environmentName": "Professional Interview Room",
        "audience_size": 1,
        "audience_type": "hr_interviewer",
        "audienceTypeName": "1 Senior HR Interviewer",
        "audienceBehaviors": [
            "Direct gaze & eye contact",
            "Taking notes on behavioral STAR responses",
            "Occasional nodding",
            "Neutral professional expressions",
            "Evaluating communication & teamwork"
        ],
        "question_style": "behavioral",
        "questionFocus": ["experience", "motivation", "behavioral situations", "communication", "teamwork", "problem solving"],
        "personas": [
            ("Sarah Jenkins", "Senior HR Talent Partner")
        ]
    },

    "technical_interview": {
        "id": "technical_interview",
        "title": "Technical Interview",
        "subtitle": "System Design & Code Defense",
        "description": "Defend software architecture, code decisions, and algorithm trade-offs before a 2-person engineering panel.",
        "environment": "technical_interview_room",
        "environmentName": "Technical Interview Room",
        "audience_size": 2,
        "audience_type": "technical_panel",
        "audienceTypeName": "2-Person Technical Panel",
        "audienceBehaviors": [
            "Attentive analytical expressions",
            "Taking architecture notes",
            "Brief inter-panel consultations",
            "Probing edge cases, system design & scalability"
        ],
        "question_style": "technical_content",
        "questionFocus": ["system design", "algorithms", "architecture decisions", "edge cases", "scalability", "trade-offs"],
        "personas": [
            ("Marcus Vance", "Lead Systems Architect"),
            ("Dr. Aris Thorne", "Principal Software Engineer")
        ]
    },

    "startup_pitch": {
        "id": "startup_pitch",
        "title": "Startup VC Pitch",
        "subtitle": "Venture Capital & Angel Pitch",
        "description": "Pitch your business model, market traction, and vision to a board of 5 venture capital investors.",
        "environment": "investor_boardroom",
        "environmentName": "Investor Boardroom",
        "audience_size": 5,
        "audience_type": "investors",
        "audienceTypeName": "5 VC Investors",
        "audienceBehaviors": [
            "Skeptical evaluation",
            "Leaning forward when interested",
            "Exchanging glances & notes",
            "Focusing on metrics, ARR & moat",
            "Evaluating market size & scalability"
        ],
        "question_style": "investor_content",
        "questionFocus": ["business model", "market size & TAM", "competition & moat", "revenue & traction", "unit economics", "scalability", "risks"],
        "personas": [
            ("Elena Rostova", "Managing Partner, VC"),
            ("Marcus Vance", "Investment Director"),
            ("Sarah Jenkins", "Angel Investor")
        ]
    },

    "viva": {
        "id": "viva",
        "title": "Academic Viva Defense",
        "subtitle": "Thesis & Research Defense",
        "description": "Defend academic thesis, research methodology, and findings before a committee of 3 professors.",
        "environment": "university_viva_room",
        "environmentName": "University Examination Room",
        "audience_size": 3,
        "audience_type": "professors",
        "audienceTypeName": "3 Academic Professors",
        "audienceBehaviors": [
            "Rigorous academic note-taking",
            "Serious inquisitive posture",
            "Evaluating methodology validity",
            "Nodding at precise proofs",
            "Probing theoretical limitations"
        ],
        "question_style": "academic_content",
        "questionFocus": ["methodology", "theoretical concepts", "experimental design", "baseline comparisons", "limitations", "future work"],
        "personas": [
            ("Prof. H. Vance", "Academic Reviewer & Chair"),
            ("Dr. Aris Thorne", "Senior Research Fellow"),
            ("Elena Rostova", "Department Head")
        ]
    },

    "debate": {
        "id": "debate",
        "title": "Competitive Debate",
        "subtitle": "Persuasive Argumentation",
        "description": "Argue a persuasive position before a large debate hall audience of 40 spectators.",
        "environment": "debate_hall",
        "environmentName": "Debate Hall",
        "audience_size": 40,
        "audience_type": "debate_audience",
        "audienceTypeName": "40-Person Debate Audience",
        "audienceBehaviors": [
            "Reacting to strong arguments",
            "Nodding or looking skeptical",
            "Evaluating counterarguments",
            "Audible murmurs & applause at strong points"
        ],
        "question_style": "argument_based",
        "questionFocus": ["claims made", "empirical evidence", "counterarguments", "underlying assumptions", "logical consistency", "weak points in argument"],
        "personas": [
            ("Marcus Vance", "Debate Moderator"),
            ("Sarah Jenkins", "Opposing Lead Speaker"),
            ("Prof. H. Vance", "Jury Chair")
        ]
    }
}

def get_mode_config(mode_id: str) -> Dict[str, Any]:
    norm_id = mode_id.lower().strip()
    return MODE_CONFIGURATIONS.get(norm_id, MODE_CONFIGURATIONS["presentation"])

def get_all_mode_configs() -> Dict[str, Dict[str, Any]]:
    return MODE_CONFIGURATIONS
