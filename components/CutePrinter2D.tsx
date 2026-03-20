import React, { useRef, useState, useEffect } from 'react';
import '../shojo.css';
import { Sparkles, Heart, Star, CloudUpload, Power, Scissors, Wand2, Image as ImageIcon, HelpCircle, X, Loader2, Camera } from 'lucide-react';
import { generateStickerSheet } from '../services/geminiService';
import CameraCapture from './CameraCapture';
import PaymentModal from './PaymentModal';

import { STICKER_PROMPTS } from '../config/prompts';

interface CutePrinterProps {
    status: 'idle' | 'uploading' | 'generating' | 'processing' | 'complete' | 'error';
    progress?: number;
    message?: string;
    onGenerated: (imageDataUrl: string) => void;
    onDirectUpload: (file: File) => void;
    apiKey: string;
    onApiKeyChange: (newKey: string) => void;
}

const CutePrinter2D: React.FC<CutePrinterProps> = ({ status, progress, message, onGenerated, onDirectUpload, apiKey, onApiKeyChange }) => {
    const charInputRef = useRef<HTMLInputElement>(null);
    const sheetInputRef = useRef<HTMLInputElement>(null);
    const [referenceImage, setReferenceImage] = useState<string | null>(null);
    const [customStyle, setCustomStyle] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showInstructions, setShowInstructions] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [showKeySaved, setShowKeySaved] = useState(false);
    const [activeMode, setActiveMode] = useState<'generate' | 'direct'>(apiKey ? 'generate' : 'direct');
    const [showKeyError, setShowKeyError] = useState(false);
    const [hidePrompt, setHidePrompt] = useState(false);
    
    // Camera State
    const [showCamera, setShowCamera] = useState(false);
    
    // Payment State
    const [showPayment, setShowPayment] = useState(false);
    
    // Theme Management
    const [theme, setTheme] = useState<'default' | 'newyear'>('default');

    useEffect(() => {
        if (theme === 'newyear') {
            document.body.classList.add('theme-newyear');
        } else {
            document.body.classList.remove('theme-newyear');
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'default' ? 'newyear' : 'default');
    };

    const copyToClipboard = (text: string) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text)
                .then(() => alert("提示词已复制！"))
                .catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    };

    const fallbackCopy = (text: string) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            alert("提示词已复制！");
        } catch (err) {
            alert("复制失败，请手动选择复制。");
        }
        document.body.removeChild(textArea);
    };


    const handlePanelClick = () => {
        if (status === 'idle' || status === 'complete') {
            if (activeMode === 'generate') {
                charInputRef.current?.click();
            } else {
                sheetInputRef.current?.click();
            }
        }
    };

    const handleCameraCapture = (file: File) => {
        if (activeMode === 'generate') {
            processImageFile(file);
        } else {
            onDirectUpload(file);
        }
        setShowCamera(false);
    };

    const processImageFile = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            setReferenceImage(event.target?.result as string);
            setError(null);
        };
        reader.readAsDataURL(file);
    };

    const handleCharFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processImageFile(e.target.files[0]);
        }
    };

    const handleSheetFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onDirectUpload(e.target.files[0]);
        }
    };

    // --- Drag & Drop Handlers ---
    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = () => {
        setIsDragging(false);
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (activeMode === 'generate') {
                processImageFile(file);
            } else {
                onDirectUpload(file);
            }
        }
    };

    // --- Paste Event Support ---
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            const items = e.clipboardData?.items;
            if (items) {
                for (let i = 0; i < items.length; i++) {
                    if (items[i].type.indexOf('image') !== -1) {
                        const file = items[i].getAsFile();
                        if (file) {
                            if (activeMode === 'generate') {
                                processImageFile(file);
                            } else {
                                onDirectUpload(file);
                            }
                        }
                        break;
                    }
                }
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, []);

    const handleGenerateClick = () => {
        if (!referenceImage) return;
        setShowPayment(true);
    };

    const handlePaymentConfirmed = async () => {
        setShowPayment(false);
        // Check API Key before starting
        if (!apiKey || apiKey.trim() === '') {
            alert("❌ 系统错误：未配置 API Key。\n请在设置中填写 Key 或配置环境变量。");
            setShowInstructions(true); // Open settings
            return;
        }
        await performGeneration();
    };

    const performGeneration = async () => {
        setIsGenerating(true);
        setError(null);

        try {
            const generatedImageUrl = await generateStickerSheet(
                referenceImage!,
                customStyle || undefined,
                apiKey
            );
            onGenerated(generatedImageUrl);
        } catch (err) {
            console.error('Generation failed:', err);
            setError(err instanceof Error ? err.message : '生成失败，请重试');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleReset = () => {
        setReferenceImage(null);
        setCustomStyle('');
        setError(null);
    };

    const currentStatus = isGenerating ? 'generating' : status;

    return (
        <div
            className={`cute-machine cute-machine-expanded ${currentStatus === 'generating' || currentStatus === 'processing' ? 'processing' : ''} ${isDragging ? 'dragging' : ''}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
        >
            {isDragging && (
                <div className="drag-overlay">
                    <CloudUpload size={48} className="animate-bounce" />
                    <span>放开以投喂图片 ✨</span>
                </div>
            )}

            {/* Decorative Floating Icons */}
            <div className="deco deco-star" style={{ top: -20, left: -20 }}><Star fill="currentColor" /></div>
            <div className="deco deco-heart" style={{ top: 20, right: -30 }}><Heart fill="currentColor" /></div>
            <div className="deco deco-star" style={{ bottom: -10, left: -10, fontSize: '18px' }}><Star fill="currentColor" /></div>

            {/* Printer Brand / Header */}
            <div className="w-full flex justify-between items-center px-4 mb-2">
                 <div className="flex items-center gap-2 opacity-80">
                    <div className="w-2 h-2 rounded-full bg-pink-400"></div>
                    <div className="text-pink-400 font-bold tracking-widest text-xs">✨ AI 贴纸工坊 ✨</div>
                    <div className="w-2 h-2 rounded-full bg-pink-400"></div>
                </div>
                
                {/* Theme Toggle */}
                <button 
                    onClick={toggleTheme}
                    className="text-[10px] px-2 py-0.5 rounded-full border font-bold transition-all flex items-center gap-1 shadow-sm whitespace-nowrap"
                    style={{
                        borderColor: theme === 'newyear' ? '#D32F2F' : '#FFC0CB',
                        color: theme === 'newyear' ? '#D32F2F' : '#FF99A4',
                        background: theme === 'newyear' ? '#FFECB3' : '#FFF'
                    }}
                >
                    {theme === 'newyear' ? '🧧 新年模式' : '🌸 默认模式'}
                </button>
            </div>

            {/* Screen Area - Upload or Preview */}
            <div className={`machine-screen machine-screen-tall`} onClick={!referenceImage ? () => setShowCamera(true) : undefined}>
                {!referenceImage ? (
                    <>
                        <Camera size={48} className="text-pink-400 mb-2 opacity-80" />
                        <div className="screen-text text-xl mb-3">
                            点击屏幕拍照<br />
                            <span style={{ fontSize: '0.9rem', opacity: 0.7, fontWeight: 'normal' }}>AI生成专属表情包</span>
                        </div>
                        
                        {/* Moved "Upload from Gallery" button INSIDE the screen for better visibility */}
                        <div 
                            onClick={(e) => { 
                                e.stopPropagation(); // Prevent triggering camera when clicking upload
                                charInputRef.current?.click(); 
                            }}
                            className="flex items-center gap-1 text-[var(--shojo-pink-dark)] text-sm font-bold bg-white/50 px-3 py-1.5 rounded-full border border-pink-200 cursor-pointer hover:bg-white transition-all shadow-sm"
                        >
                            <CloudUpload size={14} />
                            <span>从相册上传图片</span>
                        </div>
                    </>
                ) : (
                    <div className="relative w-full h-full">
                        <img src={referenceImage} alt="Reference" className="w-full h-full object-contain rounded-2xl" />
                        <button
                            onClick={(e) => { e.stopPropagation(); handleReset(); }}
                            className="absolute top-2 right-2 w-6 h-6 bg-red-400 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500"
                        >
                            ✕
                        </button>
                    </div>
                )}
            </div>

            {/* Style Input Section - Now Always Visible */}
            {!isGenerating && currentStatus !== 'processing' && (
                <div className="w-full mt-2 flex-grow flex flex-col items-center justify-center box-border">
                    
                    {/* Style Grid - Forced centering correction */}
                    <div className="style-grid mb-2 gap-2 w-full max-w-full" style={{ marginLeft: '-12px', width: 'calc(100% + 12px)' }}>
                         <button 
                            className={`style-btn ${theme === 'newyear' ? 'selected' : ''}`}
                            onClick={() => {
                                setTheme('newyear');
                                setCustomStyle(STICKER_PROMPTS.new_year);
                                setHidePrompt(true);
                            }}
                            style={theme === 'newyear' ? {borderColor: '#D32F2F', background: '#FFF8E1'} : {}}
                        >
                            <span className="style-name whitespace-nowrap overflow-hidden text-ellipsis text-sm">🧧 2026 马年限定</span>
                            <span className="style-desc whitespace-nowrap overflow-hidden text-ellipsis">红金喜庆风格</span>
                        </button>
                        <button 
                            className={`style-btn ${customStyle === STICKER_PROMPTS.line_style ? 'selected' : ''}`} 
                            onClick={() => {
                                setTheme('default');
                                setCustomStyle(STICKER_PROMPTS.line_style);
                                setHidePrompt(true);
                            }}
                        >
                            <span className="style-name whitespace-nowrap overflow-hidden text-ellipsis text-sm">🌸 可爱 LINE 贴纸</span>
                            <span className="style-desc whitespace-nowrap overflow-hidden text-ellipsis">经典日常聊天风</span>
                        </button>
                        <button 
                            className={`style-btn ${customStyle === STICKER_PROMPTS.chibi_style ? 'selected' : ''}`}
                            onClick={() => {
                                setTheme('default');
                                setCustomStyle(STICKER_PROMPTS.chibi_style);
                                setHidePrompt(true);
                            }}
                        >
                            <span className="style-name whitespace-nowrap overflow-hidden text-ellipsis text-sm">😆 Q版表情包</span>
                            <span className="style-desc whitespace-nowrap overflow-hidden text-ellipsis">夸张搞笑</span>
                        </button>
                        <button 
                            className={`style-btn ${customStyle === STICKER_PROMPTS.pastel_style ? 'selected' : ''}`}
                            onClick={() => {
                                setTheme('default');
                                setCustomStyle(STICKER_PROMPTS.pastel_style);
                                setHidePrompt(true);
                            }}
                        >
                            <span className="style-name whitespace-nowrap overflow-hidden text-ellipsis text-sm">🎀 粉彩少女风</span>
                            <span className="style-desc whitespace-nowrap overflow-hidden text-ellipsis">梦幻水彩质感</span>
                        </button>
                    </div>

                    {/* Style Input */}
                    {!hidePrompt && (
                        <textarea
                            className="printer-style-input"
                            placeholder="输入画面风格，如：赛博朋克、水彩风... (不填默认可爱风)"
                            value={customStyle}
                            onChange={(e) => setCustomStyle(e.target.value)}
                            rows={2}
                        />
                    )}
                    {hidePrompt && (
                        <div className="text-xs text-center opacity-50 mt-1 cursor-pointer hover:opacity-100" onClick={() => setHidePrompt(false)}>
                            已应用预设风格 (点击修改)
                        </div>
                    )}
                </div>
            )}

            {/* Processing State */}
            {(isGenerating || currentStatus === 'processing') && (
                <div className="w-full mt-3 flex flex-col items-center">
                    <Sparkles size={24} className="text-pink-400 animate-spin mb-2" />
                    <div className="screen-text text-sm mb-2">{message || (isGenerating ? 'AI 生成中...' : 'Processing...')}</div>
                    <div className="w-full max-w-[160px] h-3 bg-white rounded-full border-2 border-pink-200 overflow-hidden">
                        <div
                            className="h-full bg-pink-300 transition-all duration-300"
                            style={{ width: `${progress || (isGenerating ? 50 : 0)}%`, backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.5) 5px, rgba(255,255,255,0.5) 10px)' }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="w-full mt-2 px-2">
                    <div className="text-red-400 text-xs text-center bg-red-50 rounded-lg py-2 px-3 break-all whitespace-normal leading-tight">
                        {error}
                    </div>
                </div>
            )}

            {/* Physical Controls */}
            {/* Moved up by reducing top margin and increasing bottom padding */}
            <div className="flex items-center justify-center gap-7 w-full px-2 mt-1 pb-4">
                {/* Power / Status Indicator */}
                <div
                    className="flex flex-col items-center gap-2 cursor-pointer group"
                    onClick={() => {
                        if (!apiKey.trim()) {
                            setError('请先设置 API Key 以使用 AI 设计功能');
                            setShowInstructions(true);
                            setShowKeyError(true);
                            setTimeout(() => setShowKeyError(false), 2000);
                            return;
                        }
                    }}
                >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-b-4 transition-all shadow-sm active:translate-y-0.5 bg-pink-100 border-pink-300 text-pink-500`}>
                        <Heart size={22} fill="currentColor" />
                    </div>
                    <div className={`w-2 h-2 rounded-full ${isGenerating ? 'bg-green-400 animate-pulse' : 'bg-pink-400'}`}></div>
                    <div className="text-[10px] font-bold tracking-tighter uppercase text-pink-400">AI 魔法</div>
                </div>

                {/* Generate Button - Main AI Action */}
                <button
                    className="printer-action-btn flex items-center justify-center gap-2 px-6 h-12 rounded-full bg-pink-400 text-white font-bold border-b-4 border-pink-600 hover:bg-pink-500 transition-all active:translate-y-1 active:border-b-0 disabled:opacity-50 disabled:translate-y-0 disabled:border-b-4"
                    onClick={handleGenerateClick}
                    disabled={!referenceImage || isGenerating || !apiKey.trim()}
                >
                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
                    <span>{isGenerating ? '设计中' : '生成贴纸'}</span>
                </button>
            </div>

            {/* Output Slot - REMOVED per user request */}
            {/* <div className="output-slot-2d"></div> */}

            {/* Hidden Inputs */}
            <input type="file" ref={charInputRef} onChange={handleCharFileChange} className="hidden" accept="image/*" />
            <input type="file" ref={sheetInputRef} onChange={handleSheetFileChange} className="hidden" accept="image/*" />
            
            {/* Camera Overlay */}
            {showCamera && (
                <CameraCapture 
                    onCapture={handleCameraCapture} 
                    onClose={() => setShowCamera(false)} 
                />
            )}

            {/* Payment Overlay */}
            {showPayment && (
                <PaymentModal 
                    onConfirm={handlePaymentConfirmed} 
                    onClose={() => setShowPayment(false)}
                    amount="1.00"
                />
            )}

            {/* Help Button & Deco */}
            <button className="help-btn" onClick={() => setShowInstructions(true)} title="查看使用说明">
                <HelpCircle size={24} />
                <div className="help-deco">新手必看 ✨</div>
            </button>

            {/* Instruction Modal */}
            {showInstructions && (
                <div className="modal-overlay" onClick={() => setShowInstructions(false)}>
                    <div className="instruction-panel" onClick={e => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setShowInstructions(false)}>
                            <X size={18} />
                        </button>

                        <div className="instruction-title">
                            <Sparkles size={24} />
                            <span>使用说明</span>
                            <Sparkles size={24} />
                        </div>

                        <div className="instruction-section">
                            <div className="section-title">⏳ 请耐心等待魔法生效</div>
                            <div className="section-content">
                                AI 绘画需要复杂的计算，通常需要 <b>30 ~ 60 秒</b>。<br/>
                                请不要关闭页面，稍作休息，精美的贴纸马上就好！
                            </div>
                        </div>

                         <div className="instruction-section">
                            <div className="section-title">💡 拍摄小贴士</div>
                            <div className="section-content">
                                • <b>光线充足</b>：清晰的照片能生成更像你的贴纸。<br/>
                                • <b>正脸拍摄</b>：尽量不要遮挡面部，效果更佳。<br/>
                                • <b>关于边缘</b>：贴纸可能会有少许白色留边，下载高清原图后，您可以在手机相册中自由裁剪。
                            </div>
                        </div>

                        <div className="instruction-section">
                            <div className="section-title">💖 售后与支持</div>
                            <div className="section-content">
                                如果生成效果不满意，或者遇到任何问题，欢迎联系我们。<br/>
                                我们可以为您提供人工优化建议或重试服务。
                            </div>
                        </div>

                        <div className="contact-footer">
                            <div className="opacity-20 hover:opacity-100 transition-opacity">
                                <div className="text-[10px] mb-1">管理员设置 (点击输入)</div>
                                <input
                                    type="password"
                                    className="api-key-input"
                                    placeholder="API Key"
                                    value={apiKey}
                                    onChange={(e) => onApiKeyChange(e.target.value)}
                                    style={{ height: '30px', padding: '4px 8px', fontSize: '10px' }}
                                />
                            </div>
                            <div className="mt-4">
                                如有任何建议或问题：<a href="mailto:hsq18037173816@163.com" className="contact-link">hsq18037173816@163.com</a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

};

export default CutePrinter2D;
