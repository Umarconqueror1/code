import React, { ReactNode } from 'react';

interface AuthLayoutProps {
    children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans font-['Inter'] relative overflow-hidden">

            {/* Soft Organic SaaS Wave Background */}
            <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
                {/* Top Left Blob */}
                <div className="absolute -top-[15%] -left-[10%] w-[50%] h-[50%] bg-[#DAF1DE] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] opacity-60 blur-[80px] mix-blend-multiply"></div>

                {/* Top Right Subtle Flow */}
                <div className="absolute -top-[10%] right-[10%] w-[40%] h-[40%] bg-[#8EB69B] rounded-[60%_40%_30%_70%/50%_60%_40%_50%] opacity-30 blur-[100px] mix-blend-multiply"></div>

                {/* Bottom Right Wave */}
                <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-[#DAF1DE] rounded-[30%_70%_50%_50%/50%_40%_60%_50%] opacity-70 blur-[90px] mix-blend-multiply"></div>

                {/* Bottom Left Subtle Flow */}
                <div className="absolute -bottom-[10%] left-[20%] w-[45%] h-[45%] bg-[#8EB69B] rounded-[70%_30%_50%_50%/40%_60%_50%_60%] opacity-40 blur-[100px] mix-blend-multiply"></div>
            </div>

            {/* Centered White Auth Card Wrapper */}
            <div className="w-full max-w-[440px] relative z-10 mx-auto">
                <div className="bg-white py-10 px-8 sm:px-10 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl relative border border-[#235347]/5">
                    {children}
                </div>
            </div>

        </div>
    );
}
