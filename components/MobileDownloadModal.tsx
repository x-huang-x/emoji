import React, { useEffect, useState } from 'react';
import { X, Download, Smartphone, Check } from 'lucide-react';
import QRCode from 'react-qr-code';
import '../shojo.css';

interface MobileDownloadModalProps {
    url: string;
    onClose: () => void;
}

const MobileDownloadModal: React.FC<MobileDownloadModalProps> = ({ url, onClose }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border-4 border-[var(--shojo-pink)] transform transition-all scale-100">
                
                {/* Header */}
                <div className="bg-[var(--shojo-pink)] p-4 text-center relative">
                    <h3 className="text-white font-bold text-lg flex items-center justify-center gap-2">
                        <Smartphone size={20} /> 手机扫码下载
                    </h3>
                    <button 
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 flex flex-col items-center">
                    <div className="bg-white p-4 rounded-xl shadow-inner border border-gray-100 mb-6">
                        <div style={{ height: "auto", margin: "0 auto", maxWidth: 200, width: "100%" }}>
                            <QRCode
                                size={256}
                                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                value={url}
                                viewBox={`0 0 256 256`}
                                fgColor="#333"
                            />
                        </div>
                    </div>

                    <div className="text-center mb-6">
                        <p className="text-[var(--shojo-text)] font-bold text-lg mb-1">
                            扫描上方二维码
                        </p>
                        <p className="text-gray-400 text-sm mb-3">
                            即可将贴纸包下载到您的手机
                        </p>
                        <div className="text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-lg border border-orange-100">
                            ⚠️ 如遇英文页面，请点击页面中间的<br/>白色 <b>Download</b> 按钮
                        </div>
                    </div>

                    <div className="w-full flex flex-col gap-3">
                        <button 
                            onClick={handleCopy}
                            className="w-full py-3 rounded-full bg-[var(--shojo-blue)] text-[var(--shojo-text)] font-bold hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            {copied ? <Check size={18} /> : <Download size={18} />}
                            {copied ? '已复制链接' : '复制下载链接'}
                        </button>
                        
                        <button 
                            onClick={onClose}
                            className="text-gray-400 text-sm hover:text-gray-600 mt-2"
                        >
                            关闭
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MobileDownloadModal;
