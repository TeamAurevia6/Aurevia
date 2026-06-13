"use client";

import React from 'react';
import { HelpCircle, ArrowRight, MessageSquarePlus } from 'lucide-react';
import { useHelpdesk } from '@/context/HelpdeskContext';
import HelpdeskPagination from './HelpdeskPagination';

const ITEMS_PER_PAGE = 3;

export default function HelpdeskQuestions() {
    const { availableQuestions, currentPage, askQuestion, showQuestions, setShowQuestions } = useHelpdesk();

    const totalPages = Math.ceil(availableQuestions.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const visibleQuestions = availableQuestions.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    if (!showQuestions) {
        return (
            <div className="border-t border-gray-100 bg-white p-4">
                <button
                    onClick={() => setShowQuestions(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-900 text-white font-body text-sm font-bold shadow-lg shadow-blue-900/10 hover:bg-blue-800 transition-all active:scale-[0.98]"
                >
                    <MessageSquarePlus size={18} />
                    Show More Topics
                </button>
            </div>
        );
    }

    return (
        <div className="border-t border-gray-100 bg-white animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-4 space-y-2">
                <div className="flex items-center justify-between mb-3">
                    <p className="px-1 font-body text-[10px] font-bold text-blue-300 uppercase tracking-[0.2em]">
                        Suggested Topics
                    </p>
                    <button
                        onClick={() => setShowQuestions(false)}
                        className="font-body text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:text-blue-700"
                    >
                        Hide
                    </button>
                </div>

                {availableQuestions.length === 0 ? (
                    <div className="py-6 text-center">
                        <p className="font-body text-sm text-blue-400 italic">
                            You have viewed all available help topics.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {visibleQuestions.map((q) => (
                            <button
                                key={q.id}
                                onClick={() => askQuestion(q)}
                                className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border border-gray-100 bg-gray-50/30 text-left hover:border-blue-400 hover:bg-blue-50/30 transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center group-hover:border-blue-200 ">
                                        <HelpCircle size={16} className=" group-hover:text-blue-500 transition-colors" />
                                    </div>
                                    <span className="font-body text-sm font-semibold group-hover:text-blue-900">
                                        {q.question}
                                    </span>
                                </div>
                                <ArrowRight size={14} className=" group-hover:text-blue-500 transition-colors" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <HelpdeskPagination totalPages={totalPages} />
        </div>
    );
}