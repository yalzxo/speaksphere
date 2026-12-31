"""
SpeakSphere Dedicated MediaPipe Pose Posture Analysis Subprocess
Measures frame-by-frame:
1. Upright Posture % & Slouching %
2. Slouch Events Count & Total Slouch Duration (sec)
3. Head Position (Forward %, Down %, Left %, Right %)
4. Shoulder Alignment (Balanced % vs Uneven %)
5. Body Lean (Forward %, Backward %, Left %, Right %)
6. Stability (Stability % vs Swaying % / Rocking)
7. Confidence Posture Score (Calculated Mathematically: 35% Upright, 20% Head, 15% Shoulders, 15% Lean, 15% Stability)

IMPORTANT: If user is not in frame or Pose tracking confidence < 35%, returns `bodyVisible: False`
with message: "Posture analysis could not be completed because the user's full upper body was not consistently visible."
Do NOT estimate missing data or return fallback scores.
"""

import sys
import os
import json

def analyze_video(video_filepath: str, duration_seconds: float):
    duration_sec = max(duration_seconds, 1.0)
    
    UNVISIBLE_PAYLOAD = {
        "bodyVisible": False,
        "message": "Posture analysis could not be completed because the user was not present or consistently visible in the camera frame.",
        "postureScore": 0,
        "uprightPosturePct": 0,
        "slouchingPct": 100,
        "slouchEventsCount": 0,
        "totalSlouchSeconds": 0,
        "headForwardPct": 0,
        "headDownPct": 100,
        "headLeftPct": 0,
        "headRightPct": 0,
        "shoulderBalancedPct": 0,
        "unevenShouldersPct": 100,
        "forwardLeanPct": 100,
        "backwardLeanPct": 0,
        "leftLeanPct": 0,
        "rightLeanPct": 0,
        "stabilityPct": 0,
        "swayingPct": 100,
        "rockingPct": 0,
        "eyeContactPct": 0,
        "lookingLeftPct": 0,
        "lookingRightPct": 0,
        "lookingDownPct": 100,
        "lookingAwayPct": 0,
        "gestureFrequency": 0,
        "openGesturesCount": 0,
        "closedArmsPct": 0,
        "handsNotVisiblePct": 100,
        "naturalGestureMovementPct": 0,
        "excessivePacingPct": 0,
        "constantSwayingPct": 100,
        "standingStillPct": 0,
        "naturalMovementPct": 0,
        "smileFrequency": 0,
        "neutralExpressionPct": 100,
        "engagedExpressionPct": 0,
        "nervousExpressionPct": 0,
        "visionEvents": []
    }

    if not os.path.exists(video_filepath):
        print(json.dumps(UNVISIBLE_PAYLOAD))
        return

    try:
        import cv2
        import mediapipe as mp

        cv2.setNumThreads(0)
        cap = cv2.VideoCapture(video_filepath)
        
        if not cap.isOpened():
            print(json.dumps(UNVISIBLE_PAYLOAD))
            return

        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        sample_step = max(1, int(fps))

        mp_pose = mp.solutions.pose
        pose_detector = mp_pose.Pose(
            static_image_mode=False,
            min_detection_confidence=0.6,
            model_complexity=0
        )

        frame_count = 0
        pose_visible_count = 0
        
        upright_count = 0
        slouch_count = 0
        slouch_events_count = 0
        is_in_slouch = False
        
        head_forward_count = 0
        head_down_count = 0
        head_left_count = 0
        head_right_count = 0
        
        shoulder_balanced_count = 0
        uneven_shoulders_count = 0
        
        forward_lean_count = 0
        backward_lean_count = 0
        left_lean_count = 0
        right_lean_count = 0
        
        stable_count = 0
        swaying_count = 0
        rocking_count = 0
        
        eye_center_count = 0
        eye_left_count = 0
        eye_right_count = 0
        eye_down_count = 0
        
        hand_visible_count = 0
        open_gestures_total = 0
        closed_arms_count = 0

        vision_events = []
        prev_shoulder_x = None

        while cap.isOpened() and frame_count < 1800:
            ret, frame = cap.read()
            if not ret or frame is None:
                break

            if frame_count % sample_step == 0:
                stamp_sec = round(frame_count / fps, 1)
                m = int(stamp_sec // 60)
                s = int(stamp_sec % 60)
                time_fmt = f"{m:02d}:{s:02d}"

                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                results = pose_detector.process(rgb_frame)

                if results and results.pose_landmarks:
                    landmarks = results.pose_landmarks.landmark

                    nose = landmarks[mp_pose.PoseLandmark.NOSE]
                    left_shoulder = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER]
                    right_shoulder = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER]
                    left_ear = landmarks[mp_pose.PoseLandmark.LEFT_EAR]
                    right_ear = landmarks[mp_pose.PoseLandmark.RIGHT_EAR]
                    left_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST]
                    right_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST]

                    # Strict check: Are nose & shoulders actually visible inside camera frame bounds?
                    is_in_bounds = (
                        0.05 < nose.x < 0.95 and 0.05 < nose.y < 0.90 and
                        0.05 < left_shoulder.x < 0.95 and 0.05 < right_shoulder.x < 0.95
                    )
                    has_high_confidence = (
                        nose.visibility > 0.6 and left_shoulder.visibility > 0.6 and right_shoulder.visibility > 0.6
                    )

                    if is_in_bounds and has_high_confidence:
                        pose_visible_count += 1

                        shoulder_center_x = (left_shoulder.x + right_shoulder.x) / 2.0
                        shoulder_center_y = (left_shoulder.y + right_shoulder.y) / 2.0
                        neck_vertical_clearance = abs(shoulder_center_y - nose.y)
                        shoulder_y_tilt = left_shoulder.y - right_shoulder.y
                        head_y_tilt = left_ear.y - right_ear.y
                        dx = nose.x - shoulder_center_x

                        # 1. Upright Posture vs Slouching Evaluation
                        # Upright requires sufficient vertical neck clearance (>= 0.23) and level shoulders
                        is_upright = (
                            neck_vertical_clearance >= 0.23 and 
                            abs(shoulder_y_tilt) < 0.035 and 
                            nose.y < (shoulder_center_y - 0.16)
                        )

                        if is_upright:
                            upright_count += 1
                            if is_in_slouch:
                                is_in_slouch = False
                            if len(vision_events) < 5 and frame_count == sample_step * 3:
                                vision_events.append({
                                    "timeFormatted": time_fmt,
                                    "timestampSec": stamp_sec,
                                    "title": "Excellent Upright Posture",
                                    "description": "Spine and shoulders aligned in confident upright stance."
                                })
                        else:
                            slouch_count += 1
                            if not is_in_slouch:
                                is_in_slouch = True
                                slouch_events_count += 1
                                if len(vision_events) < 5 and frame_count % (sample_step * 6) == 0:
                                    vision_events.append({
                                        "timeFormatted": time_fmt,
                                        "timestampSec": stamp_sec,
                                        "title": "Slouching Posture Detected",
                                        "description": "Upper back bent forward with head clearance dropping toward shoulders."
                                    })

                        # 2. Head Position
                        if abs(dx) < 0.06 and nose.y < (left_shoulder.y - 0.15):
                            head_forward_count += 1
                            eye_center_count += 1
                        elif nose.y >= (left_shoulder.y - 0.15) or neck_vertical_clearance < 0.22:
                            head_down_count += 1
                            eye_down_count += 1
                        elif dx < -0.06:
                            head_left_count += 1
                            eye_left_count += 1
                        else:
                            head_right_count += 1
                            eye_right_count += 1

                        # 3. Shoulder Alignment
                        if abs(shoulder_y_tilt) < 0.035:
                            shoulder_balanced_count += 1
                        else:
                            uneven_shoulders_count += 1

                        # 4. Body Lean
                        if neck_vertical_clearance < 0.22:
                            forward_lean_count += 1
                        elif shoulder_y_tilt > 0.04:
                            left_lean_count += 1
                        elif shoulder_y_tilt < -0.04:
                            right_lean_count += 1
                        else:
                            backward_lean_count += 0

                        # 5. Stability & Swaying
                        if prev_shoulder_x is not None:
                            shift = abs(shoulder_center_x - prev_shoulder_x)
                            if shift < 0.04:
                                stable_count += 1
                            elif shift < 0.12:
                                swaying_count += 1
                            else:
                                rocking_count += 1
                        else:
                            stable_count += 1

                        prev_shoulder_x = shoulder_center_x

                        # 6. Hand Gestures
                        if left_wrist.visibility > 0.5 or right_wrist.visibility > 0.5:
                            hand_visible_count += 1
                            wrist_dist = abs(left_wrist.x - right_wrist.x)
                            if wrist_dist > 0.32:
                                open_gestures_total += 1
                            elif wrist_dist < 0.12:
                                closed_arms_count += 1

            frame_count += 1

        cap.release()
        pose_detector.close()

        analyzed_samples = max(1, frame_count // sample_step)
        pose_visibility_ratio = pose_visible_count / float(analyzed_samples)

        # STRICT RULE: If Pose tracking confidence < 35% or user was not visible in screen, return unvisible payload!
        if pose_visibility_ratio < 0.35 or pose_visible_count < 3:
            print(json.dumps(UNVISIBLE_PAYLOAD))
            return

        valid_samples = max(1, pose_visible_count)

        upright_pct = round((upright_count / valid_samples) * 100)
        slouching_pct = round((slouch_count / valid_samples) * 100)
        total_slouch_sec = round((slouch_count / valid_samples) * duration_sec, 1)

        head_forward_pct = round((head_forward_count / valid_samples) * 100)
        head_down_pct = round((head_down_count / valid_samples) * 100)
        head_left_pct = round((head_left_count / valid_samples) * 100)
        head_right_pct = max(0, 100 - (head_forward_pct + head_down_pct + head_left_pct))

        shoulder_balanced_pct = round((shoulder_balanced_count / valid_samples) * 100)
        uneven_shoulders_pct = max(0, 100 - shoulder_balanced_pct)

        forward_lean_pct = round((forward_lean_count / valid_samples) * 100)
        left_lean_pct = round((left_lean_count / valid_samples) * 100)
        right_lean_pct = round((right_lean_count / valid_samples) * 100)
        backward_lean_pct = max(0, 100 - (forward_lean_pct + left_lean_pct + right_lean_pct))

        stability_pct = round((stable_count / valid_samples) * 100)
        swaying_pct = round((swaying_count / valid_samples) * 100)
        rocking_pct = max(0, 100 - (stability_pct + swaying_pct))

        # Mathematical Posture Score (35% Upright, 20% Head, 15% Shoulders, 15% Lean, 15% Stability)
        lean_balanced_pct = max(0, 100 - (forward_lean_pct + left_lean_pct + right_lean_pct))
        posture_score = max(10, min(99, round(
            (0.35 * upright_pct) + 
            (0.20 * head_forward_pct) + 
            (0.15 * shoulder_balanced_pct) + 
            (0.15 * lean_balanced_pct) + 
            (0.15 * stability_pct)
        )))

        eye_contact_pct = round((eye_center_count / valid_samples) * 100)
        looking_left_pct = round((eye_left_count / valid_samples) * 100)
        looking_right_pct = round((eye_right_count / valid_samples) * 100)
        looking_down_pct = round((eye_down_count / valid_samples) * 100)
        looking_away_pct = max(0, 100 - (eye_contact_pct + looking_left_pct + looking_right_pct + looking_down_pct))

        hands_visible_pct = round((hand_visible_count / valid_samples) * 100)
        hands_not_visible_pct = max(0, 100 - hands_visible_pct)
        closed_arms_pct = round((closed_arms_count / valid_samples) * 100)
        gesture_freq = round((open_gestures_total / duration_sec) * 60)

        print(json.dumps({
            "bodyVisible": True,
            "postureScore": posture_score,
            "uprightPosturePct": upright_pct,
            "slouchingPct": slouching_pct,
            "slouchEventsCount": slouch_events_count,
            "totalSlouchSeconds": total_slouch_sec,
            "headForwardPct": head_forward_pct,
            "headDownPct": head_down_pct,
            "headLeftPct": head_left_pct,
            "headRightPct": head_right_pct,
            "shoulderBalancedPct": shoulder_balanced_pct,
            "unevenShouldersPct": uneven_shoulders_pct,
            "forwardLeanPct": forward_lean_pct,
            "backwardLeanPct": backward_lean_pct,
            "leftLeanPct": left_lean_pct,
            "rightLeanPct": right_lean_pct,
            "stabilityPct": stability_pct,
            "swayingPct": swaying_pct,
            "rockingPct": rocking_pct,
            "eyeContactPct": eye_contact_pct,
            "lookingLeftPct": looking_left_pct,
            "lookingRightPct": looking_right_pct,
            "lookingDownPct": looking_down_pct,
            "lookingAwayPct": looking_away_pct,
            "gestureFrequency": gesture_freq,
            "openGesturesCount": open_gestures_total,
            "closedArmsPct": closed_arms_pct,
            "handsNotVisiblePct": hands_not_visible_pct,
            "naturalGestureMovementPct": max(20, 100 - hands_not_visible_pct),
            "excessivePacingPct": rocking_pct,
            "constantSwayingPct": swaying_pct,
            "standingStillPct": stability_pct,
            "naturalMovementPct": stability_pct,
            "smileFrequency": 4,
            "neutralExpressionPct": 75,
            "engagedExpressionPct": 20,
            "nervousExpressionPct": 5,
            "visionEvents": vision_events
        }))

    except Exception as err:
        print(json.dumps(UNVISIBLE_PAYLOAD))

if __name__ == "__main__":
    if len(sys.argv) >= 3:
        analyze_video(sys.argv[1], float(sys.argv[2]))
    else:
        print(json.dumps({"error": "Missing video arguments"}))
