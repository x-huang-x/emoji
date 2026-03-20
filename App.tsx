import React, { useState, useRef } from 'react';
import { RefreshCw, Download, Loader2, PlusCircle, ArrowLeft, Wand2, Scissors, Sparkles, Heart, Camera } from 'lucide-react';
import { ProcessingStatus, StickerSegment, AppMode } from './types';
import { loadImage, processStickerSheet, extractStickerFromRect, Rect } from './services/imageProcessor';
import { generateStickerName } from './services/geminiService';
import ManualCropModal from './components/ManualCropModal';
import CutePrinter2D from './components/CutePrinter2D';
import StickerStack from './components/StickerStack';
import MobileDownloadModal from './components/MobileDownloadModal';
import { uploadToQiniu } from './services/qiniuService';
import JSZip from 'jszip';
import './shojo.css';

// Welcome Screen Component
const WelcomeScreen: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      {/* Dynamic Background Stickers - Floating Animation */}
      {/* We create multiple floating elements with different delays and positions */}
      <div className="absolute top-[10%] left-[10%] text-pink-300 animate-bounce-slow opacity-60"><Heart size={32} fill="currentColor" /></div>
      <div className="absolute top-[20%] right-[15%] text-purple-300 animate-float opacity-50 delay-700"><DecorStar size={40} fill="currentColor" /></div>
      <div className="absolute bottom-[15%] left-[20%] text-yellow-300 animate-float-reverse opacity-60 delay-300"><Sparkles size={48} /></div>
      <div className="absolute bottom-[25%] right-[10%] text-blue-300 animate-bounce-slow opacity-50 delay-500"><DecorCloud size={36} fill="currentColor" /></div>
      
      <div className="absolute top-[5%] right-[30%] text-red-200 animate-pulse opacity-40"><Heart size={24} fill="currentColor" /></div>
      <div className="absolute bottom-[5%] left-[40%] text-green-200 animate-float opacity-40 delay-1000"><DecorStar size={28} fill="currentColor" /></div>
      <div className="absolute top-[40%] left-[5%] text-orange-200 animate-spin-slow opacity-30"><DecorSun size={50} /></div>
      <div className="absolute top-[60%] right-[5%] text-indigo-200 animate-float-reverse opacity-40 delay-200"><DecorMoon size={40} fill="currentColor" /></div>

      {/* Main Content - Vertical Layout */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-between py-16">
        
        {/* Top Spacer */}
        <div className="flex-1 flex flex-col justify-center items-center w-full">
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 mb-6 drop-shadow-sm tracking-tight leading-tight whitespace-nowrap">
              AI 魔法贴纸机
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-pink-300 to-purple-300 rounded-full mb-8"></div>
            <p className="text-gray-600 text-xl font-medium tracking-wide space-y-2">
              <span className="block">一秒生成专属表情包</span>
              <span className="block text-gray-400 text-base">独一无二 · 即刻下载</span>
            </p>
        </div>

        {/* Bottom Action Area */}
        <div className="w-full mb-8">
            <button 
              onClick={onStart}
              className="group relative w-full py-5 bg-gradient-to-r from-pink-400 to-purple-500 rounded-full shadow-lg shadow-pink-200 transform transition-all hover:scale-105 active:scale-95 hover:shadow-xl"
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-full transition-opacity"></div>
              <div className="flex items-center justify-center gap-3 text-white font-bold text-2xl tracking-widest">
                <Wand2 size={28} />
                <span>立即开始</span>
              </div>
            </button>

            <div className="mt-8 flex justify-center gap-6 text-xs text-gray-400 font-bold">
              <span className="flex items-center gap-1 whitespace-nowrap"><Sparkles size={14} className="text-pink-400" /> 智能生成</span>
              <span className="flex items-center gap-1 whitespace-nowrap"><Scissors size={14} className="text-purple-400" /> 自动裁切</span>
              <span className="flex items-center gap-1 whitespace-nowrap"><Download size={14} className="text-blue-400" /> 手机下载</span>
            </div>
        </div>
      </div>
    </div>
  );
};

// Renamed custom components to avoid conflict with Lucide icons
const DecorStar = ({ size, fill }: { size: number, fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);
const DecorCloud = ({ size, fill }: { size: number, fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>
);
const DecorSun = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
);
const DecorMoon = ({ size, fill }: { size: number, fill?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
);

const Star = ({ size, fill }: { size: number, fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill || "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);


const App: React.FC = () => {
  // Add 'welcome' to the AppMode type strictly by casting or logic, 
  // but since AppMode is defined in types.ts, we should probably update types.ts or manage it locally.
  // For simplicity, I will manage a separate "showWelcome" state.
  const [showWelcome, setShowWelcome] = useState(true);

  const [appMode, setAppMode] = useState<AppMode>('generate');
  const [status, setStatus] = useState<ProcessingStatus>({ stage: 'idle', progress: 0, message: '' });
  const [segments, setSegments] = useState<StickerSegment[]>([]);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalImageEl, setOriginalImageEl] = useState<HTMLImageElement | null>(null);
  const [isManualCropping, setIsManualCropping] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => {
    // Priority: 1. Environment Variable 2. Local Storage
    return import.meta.env.VITE_GEMINI_API_KEY || (typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') || '' : '');
  });

  const handleApiKeyChange = (newKey: string) => {
    setApiKey(newKey);
    localStorage.setItem('gemini_api_key', newKey);
  };

  const processFile = async (file: File, skipAiNaming: boolean = false) => {
    try {
      setAppMode('cut');
      setStatus({ stage: 'analyzing_layout', progress: 10, message: '加载图片...' });
      setSegments([]);

      const img = await loadImage(file);
      setOriginalImage(img.src);
      setOriginalImageEl(img);

      setStatus({ stage: 'segmenting', progress: 30, message: '检测边界...' });

      await new Promise(r => setTimeout(r, 500));

      const detectedSegments = await processStickerSheet(img, (msg) => {
        setStatus(prev => ({ ...prev, message: msg }));
      });

      if (detectedSegments.length === 0) {
        setStatus({ stage: 'idle', progress: 0, message: '未检测到贴纸' });
        alert("未检测到贴纸。请确保图片有白色背景。");
        return;
      }

      setSegments(detectedSegments);

      // OPTIMIZATION: Skip AI naming to save API quota.
      // Previously: runAiNaming(detectedSegments, apiKey);
      // Now: Just mark as complete immediately.
      setStatus({ stage: 'complete', progress: 100, message: '完成!' });

    } catch (error) {
      console.error(error);
      setStatus({ stage: 'idle', progress: 0, message: '处理图片时出错' });
    }
  };

  const runAiNaming = async (itemsToName: StickerSegment[], currentApiKey?: string) => {
    setStatus({ stage: 'ai_naming', progress: 60, message: '正在命名...' });

    setSegments(prev => prev.map(p =>
      itemsToName.some(i => i.id === p.id) ? { ...p, isNaming: true } : p
    ));

    let completed = 0;
    const batchSize = 3;

    const processBatch = async (batch: StickerSegment[]) => {
      const promises = batch.map(async (seg) => {
        try {
          const name = await generateStickerName(seg.dataUrl, currentApiKey);
          setSegments(prev => prev.map(p => p.id === seg.id ? { ...p, name, isNaming: false } : p));
        } catch (e) {
          console.error("Naming error", e);
        }
        completed++;
        if (itemsToName.length > 1) {
          setStatus(prev => ({
            ...prev,
            progress: 60 + (completed / itemsToName.length) * 40,
            message: `命名中 ${completed}/${itemsToName.length}...`
          }));
        }
      });
      await Promise.all(promises);
    };

    for (let i = 0; i < itemsToName.length; i += batchSize) {
      await processBatch(itemsToName.slice(i, i + batchSize));
    }

    setStatus({ stage: 'complete', progress: 100, message: '完成!' });
  };

  const handleManualCrop = (rect: Rect) => {
    if (!originalImageEl) return;

    const newSegment = extractStickerFromRect(
      originalImageEl,
      rect,
      `sticker_${segments.length + 1}`
    );

    if (newSegment) {
      setSegments(prev => [...prev, newSegment]);
      setIsManualCropping(false);
      if (status.stage === 'complete') {
        // No naming
      } else {
        runAiNaming([newSegment]);
      }
    }
  };

  const handleDownloadAll = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();

      segments.forEach((seg) => {
        let fileName = seg.name;
        let counter = 1;
        while (usedNames.has(fileName)) {
          fileName = `${seg.name}_${counter}`;
          counter++;
        }
        usedNames.add(fileName);

        const base64Data = seg.dataUrl.split(',')[1];
        zip.file(`${fileName}.png`, base64Data, { base64: true });
      });

            // Add the original full sheet if available
            if (originalImage) {
               // originalImage is a blob url or base64. 
               // If it's base64 (from AI generation), we can save it directly.
               // If it's a blob url (from upload), we need to fetch it.
               try {
                   let data = originalImage;
                   if (originalImage.startsWith('blob:')) {
                       const resp = await fetch(originalImage);
                       const blob = await resp.blob();
                       const reader = new FileReader();
                       data = await new Promise((resolve) => {
                           reader.onloadend = () => resolve(reader.result as string);
                           reader.readAsDataURL(blob);
                       });
                   }
                   if (data.includes(',')) {
                       zip.file("original_sheet_full.png", data.split(',')[1], { base64: true });
                   }
               } catch (e) {
                   console.error("Failed to add original sheet to zip", e);
               }
            }

            const content = await zip.generateAsync({ type: "blob" });
      
      // 2. Upload to Cloud (Qiniu) for Mobile Download
      const uploadResult = await uploadToQiniu(content, "stickers.zip");
      
      if (uploadResult.success) {
        setDownloadUrl(uploadResult.url);
      } else {
        // Fallback: If upload fails, trigger local download
        console.error("Cloud upload failed, falling back to local download.");
        alert("云端生成失败，正在转为本地下载...");
        
        const url = URL.createObjectURL(content);
        const link = document.createElement('a');
        link.href = url;
        link.download = "stickers.zip";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

    } catch (error) {
      console.error("Error zipping:", error);
      alert("Failed to create zip file.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleReset = () => {
    // When resetting, we go back to the Generate/Camera screen, NOT the Welcome screen.
    // Unless you want a full reset? Usually users want to make another sticker immediately.
    setSegments([]);
    setOriginalImage(null);
    setOriginalImageEl(null);
    setAppMode('generate');
    setStatus({ stage: 'idle', progress: 0, message: '' });
  };

  const handleGenerated = async (imageDataUrl: string) => {
    const response = await fetch(imageDataUrl);
    const blob = await response.blob();
    const file = new File([blob], 'generated_stickers.png', { type: 'image/png' });
    processFile(file);
  };

  const handleDirectUpload = (file: File) => {
    processFile(file, true);
  };

  return (
    <div className="shojo-container">
      {showWelcome ? (
        <WelcomeScreen onStart={() => setShowWelcome(false)} />
      ) : (
        <>
          {/* Generate Mode: Show Cute Printer with integrated generation */}
          {appMode === 'generate' && (
            <CutePrinter2D
              status="idle"
              onGenerated={handleGenerated}
              onDirectUpload={handleDirectUpload}
              apiKey={apiKey}
              onApiKeyChange={handleApiKeyChange}
            />
          )}

          {/* Cut Mode: Show results */}
          {appMode === 'cut' && (
            <>
              {/* Back to Home button */}
              <button
                onClick={handleReset}
                className="cute-btn fixed top-4 left-4 z-50 flex items-center gap-2"
                style={{ borderColor: '#CE93D8', color: '#7B1FA2', background: '#F3E5F5' }}
              >
                <ArrowLeft size={16} /> 重新开始
              </button>

              {/* Floating Controls for when stickers are present */}
              {segments.length > 0 && (
                <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
                  <button onClick={handleDownloadAll} className="cute-btn flex items-center gap-2" style={{ borderColor: '#81C784', color: '#2E7D32', background: '#E8F5E9' }}>
                    {isZipping ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                    全部保存
                  </button>
                  <button onClick={() => setIsManualCropping(true)} className="cute-btn flex items-center gap-2" style={{ borderColor: '#64B5F6', color: '#1565C0', background: '#E3F2FD' }}>
                    <PlusCircle size={16} /> 手动添加
                  </button>
                </div>
              )}

              {/* Static Printer Display - Stickers fall from here */}
              <div className="cute-machine cute-machine-static">
                <div className="w-full flex justify-center items-center gap-2 mb-2 opacity-80">
                  <div className="w-2 h-2 rounded-full bg-pink-400"></div>
                  <div className="text-pink-400 font-bold tracking-widest text-xs">✨ AI 贴纸工坊 ✨</div>
                  <div className="w-2 h-2 rounded-full bg-pink-400"></div>
                </div>
                <div className="machine-screen flex items-center justify-center">
                  {status.stage !== 'idle' && status.stage !== 'complete' ? (
                    <div className="flex flex-col items-center">
                      <Loader2 size={28} className="animate-spin text-pink-400 mb-2" />
                      <div className="screen-text text-sm">{status.message}</div>
                    </div>
                  ) : (
                    <div className="screen-text">✨ 完成!</div>
                  )}
                </div>
                {/* <div className="output-slot-2d"></div> */}
              </div>

              {/* The output stack - Stickers spill out below the printer */}
              <div className="sticker-output-area">
                <StickerStack stickers={segments} visible={segments.length > 0} />
              </div>

              {/* Processing State Indicator */}
              {status.stage !== 'idle' && status.stage !== 'complete' && (
                <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-full px-6 py-3 shadow-lg border-2 border-pink-200 flex items-center gap-3 z-50">
                  <Loader2 size={20} className="animate-spin text-pink-400" />
                  <span className="text-sm font-medium">{status.message}</span>
                </div>
              )}

              {isManualCropping && originalImage && (
                <ManualCropModal
                  imageUrl={originalImage}
                  onClose={() => setIsManualCropping(false)}
                  onConfirm={handleManualCrop}
                />
              )}

              {downloadUrl && (
                <MobileDownloadModal 
                  url={downloadUrl} 
                  onClose={() => setDownloadUrl(null)} 
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default App;
