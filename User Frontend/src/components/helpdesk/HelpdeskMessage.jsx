"use client";

import React from 'react';
import { ShieldCheck, User } from 'lucide-react';

export default function HelpdeskMessage({ message }) {
    const isBot = message.type === 'bot';

    return (
        <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div className={`flex gap-2.5 max-w-[85%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`size-8 rounded-lg shrink-0 flex items-center justify-center shadow-sm ${isBot ? ' text-blue-900' : 'bg-blue-800 text-white'
                    }`}>
                    {isBot ? (
                        <img
                            src="/Icon.png"
                            alt="Bot"
                            className="h-6 w-6 object-contain"
                        />
                    ) : (
                        <User size={16} />
                    )}
                </div>

                <div className={`rounded-2xl px-4 py-3 text-sm font-body leading-relaxed shadow-sm ${isBot
                        ? 'bg-white border border-gray-200 rounded-tl-none'
                        : 'bg-blue-800 text-white rounded-tr-none'
                    }`}>
                    <p className="whitespace-pre-line">{message.text}</p>
                </div>
            </div>
        </div>
    );
}