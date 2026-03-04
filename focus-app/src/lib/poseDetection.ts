import { Pose, type Results, type Options } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';

export type PostureState = 'STUDYING' | 'DISTRACTED' | 'NO_PERSON';

export interface PoseDetectorConfig {
    videoElement: HTMLVideoElement;
    canvasElement: HTMLCanvasElement;
    onPostureChange: (state: PostureState) => void;
}

export class PostureTracker {
    private pose: Pose;
    private camera: Camera | null = null;
    private canvasCtx: CanvasRenderingContext2D | null = null;
    private currentState: PostureState = 'NO_PERSON';
    private config: PoseDetectorConfig;

    constructor(config: PoseDetectorConfig) {
        this.config = config;
        this.canvasCtx = config.canvasElement.getContext('2d');

        this.pose = new Pose({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
            }
        });

        const options: Options = {
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            smoothSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        };

        this.pose.setOptions(options);
        this.pose.onResults(this.onResults.bind(this));
    }

    public async start() {
        this.camera = new Camera(this.config.videoElement, {
            onFrame: async () => {
                await this.pose.send({ image: this.config.videoElement });
            },
            width: 640,
            height: 480
        });

        await this.camera.start();
    }

    public stop() {
        if (this.camera) {
            this.camera.stop();
        }
    }

    private onResults(results: Results) {
        if (!this.canvasCtx) return;

        const cw = this.config.canvasElement.width;
        const ch = this.config.canvasElement.height;

        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, cw, ch);

        if (results.poseLandmarks) {
            this.drawLandmarks(results.poseLandmarks, cw, ch);
            this.analyzePosture(results.poseLandmarks);
        } else {
            this.updateState('NO_PERSON');
        }
        this.canvasCtx.restore();
    }

    private drawLandmarks(landmarks: any[], cw: number, ch: number) {
        if (!this.canvasCtx) return;

        const ctx = this.canvasCtx;

        // Helper to draw a line between two landmarks
        const drawLine = (p1: any, p2: any) => {
            if (!p1 || !p2 || p1.visibility < 0.5 || p2.visibility < 0.5) return;
            ctx.beginPath();
            ctx.moveTo(p1.x * cw, p1.y * ch);
            ctx.lineTo(p2.x * cw, p2.y * ch);
            ctx.stroke();
        };

        // Set style for stick figure body
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];

        // Draw Torso (from mid-shoulder to mid-hip)
        if (leftShoulder && rightShoulder && leftHip && rightHip) {
            const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
            const midShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
            const midHipX = (leftHip.x + rightHip.x) / 2;
            const midHipY = (leftHip.y + rightHip.y) / 2;

            if (leftShoulder.visibility > 0.5 && leftHip.visibility > 0.5) {
                ctx.beginPath();
                ctx.moveTo(midShoulderX * cw, midShoulderY * ch);
                ctx.lineTo(midHipX * cw, midHipY * ch);
                ctx.stroke();
            }
        }

        // Shoulders & Hips
        drawLine(landmarks[11], landmarks[12]);
        drawLine(landmarks[23], landmarks[24]);

        // Arms (Shoulder to Elbow, Elbow to Wrist)
        drawLine(landmarks[11], landmarks[13]); // L Arm
        drawLine(landmarks[13], landmarks[15]);
        drawLine(landmarks[12], landmarks[14]); // R Arm
        drawLine(landmarks[14], landmarks[16]);

        // Legs (Hip to Knee, Knee to Ankle)
        drawLine(landmarks[23], landmarks[25]); // L Leg
        drawLine(landmarks[25], landmarks[27]);
        drawLine(landmarks[24], landmarks[26]); // R Leg
        drawLine(landmarks[26], landmarks[28]);

        // Draw Character Head with Tracking (Simple outline)
        const nose = landmarks[0];
        const leftEar = landmarks[7];
        const rightEar = landmarks[8];

        if (nose && nose.visibility > 0.5 && leftShoulder && rightShoulder) {
            const shoulderDist = Math.abs(leftShoulder.x - rightShoulder.x) * cw;
            const headSize = Math.max(30, shoulderDist * 0.6); // Scale head with shoulder width

            // Default center of head
            let headCx = nose.x * cw;
            let headCy = nose.y * ch;

            // Head Rotation (Roll)
            let rollAngle = 0;
            if (leftEar && rightEar && leftEar.visibility > 0.5 && rightEar.visibility > 0.5) {
                const dy = rightEar.y - leftEar.y;
                let dx = rightEar.x - leftEar.x;

                // Fix for camera mirroring causing upside down head.
                // Normally dx should be positive (right ear is to the right of left ear in image coords).
                // If it's mirrored, we must compensate so atan2 doesn't output > 90deg / < -90deg incorrectly.
                if (dx < 0) {
                    dx = -dx;
                    rollAngle = Math.atan2(-dy, dx); // flip dy too to keep tilt direction standard
                } else {
                    rollAngle = Math.atan2(dy, dx);
                }
            }

            // Head Direction (Yaw & Pitch offsets)
            let eyeOffsetX = 0;
            let eyeOffsetY = 0;

            if (leftEar && rightEar) {
                const earMidX = (leftEar.x + rightEar.x) / 2;
                const earMidY = (leftEar.y + rightEar.y) / 2;

                eyeOffsetX = (nose.x - earMidX) * cw * 1.5;
                eyeOffsetY = (nose.y - earMidY) * ch * 1.5;

                const maxOffset = headSize * 0.4;
                eyeOffsetX = Math.max(-maxOffset, Math.min(maxOffset, eyeOffsetX));
                eyeOffsetY = Math.max(-maxOffset, Math.min(maxOffset, eyeOffsetY));

                headCx = earMidX * cw + eyeOffsetX * 0.5;
                headCy = earMidY * ch + eyeOffsetY * 0.5;
            }

            ctx.save();
            ctx.translate(headCx, headCy);
            ctx.rotate(rollAngle);

            // Face base (Circle)
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#000000'; // Define head with black border
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, headSize, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();

            // Simple Eyes (Hollow with pupils)
            const eyeSpacing = headSize * 0.35;
            const baseEyeYOffset = -headSize * 0.15;
            const eyeRadius = headSize * 0.2;

            ctx.strokeStyle = '#000000';
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(-eyeSpacing + eyeOffsetX, baseEyeYOffset + eyeOffsetY, eyeRadius, 0, 2 * Math.PI); // L Eye
            ctx.arc(eyeSpacing + eyeOffsetX, baseEyeYOffset + eyeOffsetY, eyeRadius, 0, 2 * Math.PI); // R Eye
            ctx.fill();
            ctx.stroke();

            // Pupils (Black)
            ctx.fillStyle = '#000000';
            const pupilRadius = headSize * 0.08;
            const pupilOffsetX = eyeOffsetX * 1.2;
            const pupilOffsetY = eyeOffsetY * 1.2;

            ctx.beginPath();
            ctx.arc(-eyeSpacing + pupilOffsetX, baseEyeYOffset + pupilOffsetY, pupilRadius, 0, 2 * Math.PI);
            ctx.arc(eyeSpacing + pupilOffsetX, baseEyeYOffset + pupilOffsetY, pupilRadius, 0, 2 * Math.PI);
            ctx.fill();

            // Simple Nose
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const noseX = eyeOffsetX * 0.9;
            const noseY = headSize * 0.1 + eyeOffsetY * 0.9;
            ctx.moveTo(noseX, noseY);
            ctx.lineTo(noseX - headSize * 0.05, noseY + headSize * 0.1);
            ctx.lineTo(noseX + headSize * 0.05, noseY + headSize * 0.1);
            ctx.stroke();

            // Simple Mouth
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3;
            const mouthX = eyeOffsetX * 0.8;
            const mouthY = headSize * 0.45 + eyeOffsetY * 0.8;

            ctx.beginPath();
            if (eyeOffsetY > headSize * 0.2) {
                // Surprised 'o' shape
                ctx.arc(mouthX, mouthY, headSize * 0.1, 0, 2 * Math.PI);
            } else {
                // Simple smile curve
                ctx.arc(mouthX, mouthY, headSize * 0.25, 0.1 * Math.PI, 0.9 * Math.PI);
            }
            ctx.stroke();

            ctx.restore();
        }
    }

    private analyzePosture(landmarks: any[]) {
        // MediaPipe uses normalized coordinates [0.0, 1.0]
        // 0: nose, 11: left shoulder, 12: right shoulder (viewer's left/right)

        const nose = landmarks[0];
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];

        if (!nose || !leftShoulder || !rightShoulder || nose.visibility < 0.5) {
            this.updateState('NO_PERSON');
            return;
        }

        // Midpoint between shoulders
        const midShoulderX = (leftShoulder.x + rightShoulder.x) / 2;
        const midShoulderY = (leftShoulder.y + rightShoulder.y) / 2;

        // Calculate angle of the head relative to the shoulders using atan2
        // dy is from nose to shoulders (upward should be negative in screen coords)
        const dy = nose.y - midShoulderY;
        const dx = nose.x - midShoulderX;

        const angleRad = Math.atan2(dy, dx);
        const angleDeg = (angleRad * 180) / Math.PI;

        // In a seated posture looking at the screen, the nose should be roughly above the shoulders.
        // atan2(dy, dx) -> if nose is exactly above, x diff is 0, y diff is negative -> -90 degrees.
        // If angle is wildly off -90 (e.g., beyond -45 or <-135), the user is looking away or slouched heavily.
        // Also consider shoulder distance to determine if they are turned sideways.
        const shoulderDistance = Math.abs(leftShoulder.x - rightShoulder.x);

        let isDistracted = false;

        // Head tilt threshold (looking too far down or sideways)
        if (angleDeg > -45 || angleDeg < -135) {
            isDistracted = true;
        }

        // Body turned significantly (shoulder distance is close to 0 in 2D projection)
        if (shoulderDistance < 0.1) {
            isDistracted = true;
        }

        if (isDistracted) {
            this.updateState('DISTRACTED');
        } else {
            this.updateState('STUDYING');
        }
    }

    private updateState(newState: PostureState) {
        if (this.currentState !== newState) {
            this.currentState = newState;
            this.config.onPostureChange(newState);
        }
    }
}
