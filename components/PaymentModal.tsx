import React, { useState, useEffect } from 'react';
import { X, Check, Loader2, DollarSign } from 'lucide-react';
import '../shojo.css';

interface PaymentModalProps {
    onConfirm: () => void;
    onClose: () => void;
    amount?: string;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ onConfirm, onClose, amount = "9.90" }) => {
    const [isChecking, setIsChecking] = useState(false);

    const handlePaidClick = () => {
        setIsChecking(true);
        // Simulate checking payment status with backend
        setTimeout(() => {
            setIsChecking(false);
            onConfirm();
        }, 2000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border-4 border-[var(--shojo-pink)] transform transition-all scale-100">
                
                {/* Header */}
                <div className="bg-[var(--shojo-pink)] p-4 text-center relative">
                    <h3 className="text-white font-bold text-lg">✨ 解锁专属贴纸 ✨</h3>
                    <button 
                        onClick={onClose}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col items-center">
                    <div className="text-[var(--shojo-text)] font-bold text-3xl mb-1">
                        ¥ {amount}
                    </div>
                    <div className="text-gray-400 text-xs mb-6">限时优惠中</div>

                    {/* QR Code Placeholder */}
                    <div className="w-48 h-48 bg-gray-100 rounded-xl border-2 border-dashed border-[var(--shojo-border)] flex items-center justify-center mb-6 relative overflow-hidden group">
                        {/* Real QR Code Image */}
                        <img 
                            src="/payment_qr.jpg" 
                            alt="请扫码支付" 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                // Fallback if image not found
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement!.innerText = "请放入收款码图片 (public/payment_qr.jpg)";
                            }}
                        />
                        
                        {/* Scan Tip Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs py-1 text-center backdrop-blur-sm">
                            请使用微信/支付宝扫码
                        </div>
                    </div>

                    {/* Actions */}
                    <button 
                        onClick={handlePaidClick}
                        disabled={isChecking}
                        className="notranslate w-full py-3 rounded-full bg-[#07C160] text-white font-bold text-lg shadow-lg hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 mb-3"
                    >
                        {isChecking ? (
                            <>
                                <Loader2 size={20} className="animate-spin" />
                                正在确认...
                            </>
                        ) : (
                            <>
                                <Check size={20} />
                                我已支付
                            </>
                        )}
                    </button>
                    
                    <button 
                        onClick={onClose}
                        className="text-gray-400 text-sm hover:text-gray-600 underline"
                    >
                        暂不购买
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
