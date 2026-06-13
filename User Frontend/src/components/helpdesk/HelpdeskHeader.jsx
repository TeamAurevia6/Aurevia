"use client";

import React from 'react';
import { X, Trash2 } from 'lucide-react';
import HelpdeskAgentBanner from './HelpdeskAgentBanner';
import { useHelpdesk } from '@/context/HelpdeskContext';

export default function HelpdeskHeader() {
    const { toggleOpen, clearChat, conversation } = useHelpdesk();

    return (
        <div className="flex items-center justify-between border-b border-warm-100 bg-blue-900 px-5 py-4 cursor-move handle">
            <HelpdeskAgentBanner />

            <div className="flex items-center gap-1">
                {conversation.length > 0 && (
                    <button
                        onClick={clearChat}
                        className="flex size-8 items-center justify-center rounded-lg text-blue-300 hover:bg-red-50 hover:text-red-500 transition-all"
                        title="Clear Conversation"
                    >
                        <Trash2 size={18} />
                    </button>
                )}
                <button
                    onClick={toggleOpen}
                    className="flex size-8 items-center justify-center rounded-lg text-blue-300 hover:bg-gray-100 hover:text-blue-600 transition-all"
                >
                    <X size={20} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
}