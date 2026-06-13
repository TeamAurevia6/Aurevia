"use client";

import React, { useRef, useEffect } from 'react';
import HelpdeskHeader from './HelpdeskHeader';
import HelpdeskMessage from './HelpdeskMessage';
import HelpdeskQuestions from './HelpdeskQuestions';
import { useHelpdesk } from '@/context/HelpdeskContext';

export default function HelpdeskPopup() {
    const { isOpen, conversation, widgetPos, setWidgetPos } = useHelpdesk();
    const scrollRef = useRef(null);
    const popupRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [conversation, isOpen]);

    // Draggable Logic
    const handleMouseDown = (e) => {
        if (!e.target.closest('.handle')) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;

        const onMouseMove = (moveEvent) => {
            const deltaX = startX - moveEvent.clientX;
            const deltaY = startY - moveEvent.clientY;

            setWidgetPos({
                right: Math.max(10, Math.min(window.innerWidth - 420, startRight + deltaX)),
                bottom: Math.max(10, Math.min(window.innerHeight - 610, startBottom + deltaY))
            });
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    if (!isOpen) return null;

    return (
        <div
            ref={popupRef}
            onMouseDown={handleMouseDown}
            style={{
                width: '420px',
                height: '550px'
            }}
            className="absolute bottom-16.5 right-0 z-9999 hidden md:flex flex-col bg-blue-100 rounded-4xl border border-gray-200 shadow-2xl shadow-blue-900 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-300 helpdesk-popup-container"
        >
            <HelpdeskHeader />

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 bg-gray-50/30 scroll-smooth">
                {/* Initial Greeting */}
                <div className="mb-6">
                    <HelpdeskMessage message={{
                        type: 'bot',
                        text: "Hello 👋 Welcome to the Alumni-Student Connect Platform Helpdesk.\n\nChoose a question below to get instant assistance."
                    }} />
                </div>

                {conversation.map((msg) => (
                    <HelpdeskMessage key={msg.id} message={msg} />
                ))}
            </div>

            <HelpdeskQuestions />

            {/* Mobile Overlay Fallback */}
            <style>{`
        @media (max-width: 768px) {
          .helpdesk-popup-container {
            width: 90vw !important;
            height: 80vh !important;
            right: 5vw !important;
            bottom: 10vh !important;
            display: flex !important;
            position: fixed !important;
          }
        }
      `}</style>
        </div>
    );
}