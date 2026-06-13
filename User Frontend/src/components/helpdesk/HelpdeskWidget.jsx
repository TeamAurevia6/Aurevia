"use client";

import React from 'react';
import { Headset, HelpCircle } from 'lucide-react';
import { useHelpdesk } from '@/context/HelpdeskContext';

import HelpdeskPopup from './HelpdeskPopup';

export default function HelpdeskWidget() {
    const { isOpen, toggleOpen, widgetPos, setWidgetPos } = useHelpdesk();

    const handleMouseDown = (e) => {
        const startX = e.clientX;
        const startY = e.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;

        const onMouseMove = (moveEvent) => {
            const deltaX = startX - moveEvent.clientX;
            const deltaY = startY - moveEvent.clientY;

            setWidgetPos({
                right: Math.max(10, Math.min(window.innerWidth - 60, startRight + deltaX)),
                bottom: Math.max(10, Math.min(window.innerHeight - 60, startBottom + deltaY))
            });
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    return (
        <div
            style={{ right: `${widgetPos.right}px`, bottom: `${widgetPos.bottom}px` }}
            className="fixed z-10000 size-14"
        >
            <HelpdeskPopup />
            <button
                onMouseDown={handleMouseDown}
                onClick={(e) => {
                    // Prevent toggle if dragged
                    if (e.defaultPrevented) return;
                    toggleOpen();
                }}
                className={`w-full h-full rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 cursor-move ${isOpen ? 'bg-blue-900 ' : 'bg-blue-500 text-gray-900 hover:bg-blue-600'
                    }`}
            >
                {isOpen ? <HelpCircle size={28} strokeWidth={2.5} /> : <Headset size={28} strokeWidth={2.5} />}
            </button>
        </div>
    );
}