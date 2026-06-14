import React from 'react';
import { useHelpdesk } from '@/context/HelpdeskContext';

import HelpdeskPopup from './HelpdeskPopup';

export default function HelpdeskWidget() {
    const { isOpen, toggleOpen, widgetPos, setWidgetPos } = useHelpdesk();
    const dragRef = React.useRef({ isDragging: false });

    // Dynamic dimensions for the chat popup
    const getPopupDimensions = () => {
        const isMobile = window.innerWidth <= 640;
        const isTablet = window.innerWidth > 640 && window.innerWidth <= 1024;
        let w = 360;
        let h = 480;
        if (isMobile) {
            w = window.innerWidth * 0.9;
            h = window.innerHeight * 0.8;
        } else if (isTablet) {
            w = 320;
            h = 450;
        }
        return { w, h };
    };

    // Helper to clamp widget position while dragging to keep the popup inside the screen
    const clampWidgetPosForPopup = (newRight, newBottom, popupW, popupH) => {
        const testSpaceAbove = window.innerHeight - newBottom - 56;
        const testSpaceBelow = newBottom;
        const gap = 0; // attached directly

        let testPBottom = 56;
        if (testSpaceAbove < popupH + 22 && testSpaceBelow >= popupH + 22) {
            testPBottom = -popupH - gap;
        } else if (testSpaceAbove < popupH + 22) {
            testPBottom = Math.max(10 - newBottom, Math.min(window.innerHeight - newBottom - popupH - 10, 56));
        }

        const testSpaceLeft = window.innerWidth - newRight;
        const testSpaceRight = newRight + 56;

        let testPRight = 0;
        if (testSpaceLeft < popupW + 10 && testSpaceRight >= popupW + 10) {
            testPRight = 56 - popupW;
        } else if (testSpaceLeft < popupW + 10) {
            testPRight = Math.max(10 - newRight, Math.min(window.innerWidth - newRight - popupW - 10, 0));
        }

        const minBottom = 10 - testPBottom;
        const maxBottom = window.innerHeight - popupH - 10 - testPBottom;
        const clampedBottom = Math.max(minBottom, Math.min(maxBottom, newBottom));

        const minRight = 10 - testPRight;
        const maxRight = window.innerWidth - popupW - 10 - testPRight;
        const clampedRight = Math.max(minRight, Math.min(maxRight, newRight));

        return {
            right: Math.max(10, Math.min(window.innerWidth - 60, clampedRight)),
            bottom: Math.max(10, Math.min(window.innerHeight - 60, clampedBottom))
        };
    };

    const handleMouseDown = (e) => {
        const startX = e.clientX;
        const startY = e.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;
        dragRef.current.isDragging = false;

        const onMouseMove = (moveEvent) => {
            const deltaX = startX - moveEvent.clientX;
            const deltaY = startY - moveEvent.clientY;

            if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
                dragRef.current.isDragging = true;
            }

            const proposedRight = startRight + deltaX;
            const proposedBottom = startBottom + deltaY;

            let clamped;
            if (isOpen) {
                const { w, h } = getPopupDimensions();
                clamped = clampWidgetPosForPopup(proposedRight, proposedBottom, w, h);
            } else {
                clamped = {
                    right: Math.max(10, Math.min(window.innerWidth - 60, proposedRight)),
                    bottom: Math.max(10, Math.min(window.innerHeight - 60, proposedBottom))
                };
            }
            setWidgetPos(clamped);
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    const handleTouchStart = (e) => {
        const touch = e.touches[0];
        const startX = touch.clientX;
        const startY = touch.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;
        dragRef.current.isDragging = false;

        const onTouchMove = (moveEvent) => {
            if (moveEvent.cancelable) {
                moveEvent.preventDefault();
            }
            const touchMove = moveEvent.touches[0];
            const deltaX = startX - touchMove.clientX;
            const deltaY = startY - touchMove.clientY;

            if (Math.abs(deltaX) > 3 || Math.abs(deltaY) > 3) {
                dragRef.current.isDragging = true;
            }

            const proposedRight = startRight + deltaX;
            const proposedBottom = startBottom + deltaY;

            let clamped;
            if (isOpen) {
                const { w, h } = getPopupDimensions();
                clamped = clampWidgetPosForPopup(proposedRight, proposedBottom, w, h);
            } else {
                clamped = {
                    right: Math.max(10, Math.min(window.innerWidth - 60, proposedRight)),
                    bottom: Math.max(10, Math.min(window.innerHeight - 60, proposedBottom))
                };
            }
            setWidgetPos(clamped);
        };

        const onTouchEnd = () => {
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
        };

        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);
    };

    return (
        <div
            style={{ right: `${widgetPos.right}px`, bottom: `${widgetPos.bottom}px` }}
            className="fixed z-10000 size-14"
        >
            <HelpdeskPopup />
            <button
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onClick={(e) => {
                    if (dragRef.current.isDragging) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }
                    toggleOpen();
                }}
                className={`w-full h-full rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 cursor-move touch-none relative z-50 ${isOpen ? 'bg-blue-900 text-white hover:bg-blue-800' : 'bg-blue-500 text-gray-900 hover:bg-blue-600'
                    }`}
            >
                {isOpen ? <img src="/HelpDesk_Logo.gif" alt="Helpdesk Logo" className="w-[57px] h-[57px] object-contain rounded-full select-none pointer-events-none" /> : <img src="/HelpDesk_Logo.gif" alt="Helpdesk Logo" className="rounded-full" draggable="false" />}
            </button>
        </div>
    );
}