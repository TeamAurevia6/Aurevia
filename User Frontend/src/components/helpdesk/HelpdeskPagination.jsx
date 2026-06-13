"use client";

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useHelpdesk } from '@/context/HelpdeskContext';

export default function HelpdeskPagination({ totalPages }) {
    const { currentPage, setPage } = useHelpdesk();

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-center gap-3 py-3 border-t border-gray-100 bg-gray-50">
            <button
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="p-1.5 rounded-lg border border-gray-200 bg-white text-blue-400 hover:text-blue-900 disabled:opacity-30 transition-all"
            >
                <ChevronLeft size={16} strokeWidth={2.5} />
            </button>

            <span className="font-body text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                Page {currentPage} of {totalPages}
            </span>

            <button
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="p-1.5 rounded-lg border border-gray-200 bg-white text-blue-400 hover:text-blue-900 disabled:opacity-30 transition-all"
            >
                <ChevronRight size={16} strokeWidth={2.5} />
            </button>
        </div>
    );
}