import { useEffect, useRef, useState } from 'react';
import { PostureTracker, type PostureState } from '../lib/poseDetection';

export default function FocusDashboard() {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [postureState, setPostureState] = useState<PostureState>('NO_PERSON');
    const [sessionSeconds, setSessionSeconds] = useState(0);
    const [isTracking, setIsTracking] = useState(false);

    useEffect(() => {
        let tracker: PostureTracker | null = null;

        if (videoRef.current && canvasRef.current && isTracking) {
            tracker = new PostureTracker({
                videoElement: videoRef.current,
                canvasElement: canvasRef.current,
                onPostureChange: (state) => setPostureState(state)
            });

            tracker.start();
        }

        return () => {
            if (tracker) tracker.stop();
        };
    }, [isTracking]);

    // Timer Effect
    useEffect(() => {
        let interval: number | undefined;
        if (postureState === 'STUDYING' && isTracking) {
            interval = window.setInterval(() => {
                setSessionSeconds(s => s + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [postureState, isTracking]);

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${hours.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const getStatusColor = () => {
        if (postureState === 'STUDYING') return 'text-[var(--color-accent-green)]';
        if (postureState === 'DISTRACTED') return 'text-orange-400';
        return 'text-gray-400';
    };

    const getStatusText = () => {
        if (postureState === 'STUDYING') return 'Good Posture (Focusing)';
        if (postureState === 'DISTRACTED') return 'Distracted / Slouching';
        return 'Waiting for Camera...';
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">Focus Dashboard</h2>
                    <p className="text-gray-400 mt-2">Track your posture and maintain deep work sessions via Edge AI.</p>
                </div>
                <button
                    onClick={() => setIsTracking(!isTracking)}
                    className={`px-6 py-2 rounded-full font-bold transition-all ${isTracking ? 'bg-red-500/10 text-red-400 border border-red-500/50 hover:bg-red-500/20'
                        : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]'
                        }`}
                >
                    {isTracking ? 'Stop Tracking' : 'Start Focus Session'}
                </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Main camera/pose area */}
                    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden h-[480px] flex items-center justify-center bg-black/40 border border-indigo-500/20 shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]">
                        {!isTracking && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/60 backdrop-blur-sm">
                                <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mb-4">
                                    <span className="text-indigo-400 text-2xl">📷</span>
                                </div>
                                <p className="text-gray-300 font-medium">Click "Start Focus Session" to begin</p>
                                <p className="text-gray-500 text-sm mt-2">Uses Edge AI—video never leaves your device</p>
                            </div>
                        )}
                        <video
                            ref={videoRef}
                            className="absolute inset-0 w-full h-full object-cover opacity-0"
                            playsInline
                            muted
                        />
                        <canvas
                            ref={canvasRef}
                            className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
                            width={640}
                            height={480}
                        />
                    </div>

                    {/* Stats area */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-indigo-500/10 transition-colors" />
                            <h3 className="text-sm text-gray-400 font-medium uppercase tracking-wider">Deep Work Time</h3>
                            <p className="text-4xl font-mono font-bold mt-3">{formatTime(sessionSeconds)}</p>
                        </div>
                        <div className="glass-panel rounded-2xl p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-green-500/10 transition-colors" />
                            <h3 className="text-sm text-center lg:text-left text-gray-400 font-medium uppercase tracking-wider flex items-center justify-between">
                                Posture State
                                {postureState === 'STUDYING' && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>}
                            </h3>
                            <p className={`text-xl lg:text-2xl font-bold mt-4 transition-colors duration-300 ${getStatusColor()}`}>
                                {getStatusText()}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Sidebar Log */}
                    <div className="glass-panel rounded-2xl p-6 h-full border border-gray-800 flex flex-col">
                        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                            <span>🚀</span> Today's Quest
                        </h3>
                        <div className="flex-1 space-y-4">
                            <div className="p-4 rounded-xl bg-[var(--color-dark-bg)] border border-gray-800">
                                <p className="text-sm text-gray-400 mb-1">Goal: 2 Hours Focus</p>
                                <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000" style={{ width: `${Math.min((sessionSeconds / 7200) * 100, 100)}%` }} />
                                </div>
                                <p className="text-xs text-right text-gray-500 mt-2">{Math.round((sessionSeconds / 7200) * 100)}% Complete</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
