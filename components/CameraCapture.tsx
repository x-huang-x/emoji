import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw, Check } from 'lucide-react';
import '../shojo.css';

interface CameraCaptureProps {
    onCapture: (file: File) => void;
    onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [error, setError] = useState<string>('');

    // Start Camera on mount
    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, []);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera Error:", err);
            setError("无法访问摄像头，请检查权限设置。");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const handleCaptureClick = () => {
        setCountdown(3);
    };

    // Handle Countdown
    useEffect(() => {
        if (countdown === null) return;

        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            // Countdown finished, snap!
            takePhoto();
            setCountdown(null);
        }
    }, [countdown]);

    const takePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        // Match canvas size to video size
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Flip horizontally for mirror effect if using front camera (optional, usually expected)
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0);
            
            // Convert to data URL
            const dataUrl = canvas.toDataURL('image/png');
            setCapturedImage(dataUrl);
        }
    };

    const handleConfirm = () => {
        if (capturedImage) {
            // Convert base64 to File object
            fetch(capturedImage)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], "camera_capture.png", { type: "image/png" });
                    onCapture(file);
                });
        }
    };

    const handleRetake = () => {
        setCapturedImage(null);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-2xl border-4 border-[var(--shojo-pink)]">
                
                {/* Header */}
                <div className="bg-[var(--shojo-pink)] p-4 flex justify-between items-center text-white">
                    <div className="font-bold text-lg flex items-center gap-2">
                        <Camera size={24} /> 拍摄照片
                    </div>
                    <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Main Viewport */}
                <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                    {error ? (
                        <div className="text-white text-center p-6">
                            <p>{error}</p>
                            <button onClick={onClose} className="mt-4 px-4 py-2 bg-white text-black rounded-full font-bold">关闭</button>
                        </div>
                    ) : capturedImage ? (
                        <img src={capturedImage} alt="Captured" className="w-full h-full object-contain" />
                    ) : (
                        <video 
                            ref={videoRef} 
                            autoPlay 
                            playsInline 
                            className="w-full h-full object-cover transform -scale-x-100" // Mirror effect
                        />
                    )}

                    {/* Countdown Overlay */}
                    {countdown !== null && countdown > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
                            <div className="text-white text-9xl font-bold animate-bounce drop-shadow-lg">
                                {countdown}
                            </div>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="p-6 bg-[var(--shojo-white)] flex justify-center items-center gap-6">
                    {capturedImage ? (
                        <>
                            <button 
                                onClick={handleRetake}
                                className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-[var(--shojo-text)] text-[var(--shojo-text)] font-bold hover:bg-gray-100 transition-colors"
                            >
                                <RefreshCw size={20} /> 重拍
                            </button>
                            <button 
                                onClick={handleConfirm}
                                className="flex items-center gap-2 px-8 py-3 rounded-full bg-[var(--shojo-pink)] text-white font-bold hover:brightness-110 shadow-lg transform active:scale-95 transition-all"
                            >
                                <Check size={24} /> 确认使用
                            </button>
                        </>
                    ) : (
                        <button 
                            onClick={handleCaptureClick}
                            disabled={!!countdown}
                            className="w-20 h-20 rounded-full border-4 border-[var(--shojo-pink)] p-1 flex items-center justify-center hover:scale-105 transition-transform"
                        >
                            <div className="w-full h-full bg-[var(--shojo-pink)] rounded-full border-4 border-white"></div>
                        </button>
                    )}
                </div>

                {/* Hidden Canvas for processing */}
                <canvas ref={canvasRef} className="hidden" />
            </div>
        </div>
    );
};

export default CameraCapture;
