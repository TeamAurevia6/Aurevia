"use client";

import React from 'react';


export default function HelpdeskAgentBanner() {
    return (
        <div className="flex items-center gap-3">
            <div className="relative">
                <div className="bg-white size-10 rounded-xl flex items-center justify-center text-white shadow-sm">
                    <img
                        src="/Icon.png"
                        alt="Icon"
                        className="h-6 w-6 object-contain "
                    />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>
            <div>
                <h4 className="font-display text-sm font-bold text-white leading-tight">
                    Campus Assistant
                </h4>
                <p className="font-body text-[10px] font-bold text-white uppercase tracking-widest">
                    Helpdesk Agent • Online
                </p>
            </div>
        </div>
    );
}