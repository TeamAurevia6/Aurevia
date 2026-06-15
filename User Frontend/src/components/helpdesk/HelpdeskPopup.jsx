import { useRef, useEffect, useState } from 'react';
import HelpdeskHeader from './HelpdeskHeader';
import HelpdeskMessage from './HelpdeskMessage';
import HelpdeskQuestions from './HelpdeskQuestions';
import { useHelpdesk } from '@/context/HelpdeskContext';

export default function HelpdeskPopup() {
    const { isOpen, conversation, widgetPos, setWidgetPos } = useHelpdesk();
    const scrollRef = useRef(null);
    const popupRef = useRef(null);
    const [screenSize, setScreenSize] = useState({
        width: typeof window !== 'undefined' ? window.innerWidth : 1024,
        height: typeof window !== 'undefined' ? window.innerHeight : 768
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => {
            setScreenSize({
                width: window.innerWidth,
                height: window.innerHeight
            });
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        // Keep widget position in bounds on resize
        const handleResizeClamp = () => {
            setWidgetPos(prev => ({
                right: Math.max(10, Math.min(window.innerWidth - 60, prev.right)),
                bottom: Math.max(10, Math.min(window.innerHeight - 60, prev.bottom))
            }));
        };
        window.addEventListener('resize', handleResizeClamp);
        return () => window.removeEventListener('resize', handleResizeClamp);
    }, [setWidgetPos]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [conversation, isOpen]);

    const isMobile = screenSize.width <= 640;
    const isTablet = screenSize.width > 640 && screenSize.width <= 1024;

    // Define dynamic size
    let w = 360;
    let h = 480;
    if (isMobile) {
        w = screenSize.width * 0.9;
        h = screenSize.height * 0.8;
    } else if (isTablet) {
        w = 320;
        h = 450;
    }

    // Dynamic placement calculations
    const spaceAbove = screenSize.height - widgetPos.bottom - 56;
    const spaceBelow = widgetPos.bottom;
    const gap = 0; // attached directly

    let popupBottom = 56; // Default: above widget (56px)
    if (spaceAbove < h + 22 && spaceBelow >= h + 22) {
        // Not enough space above, but enough below
        popupBottom = -h - gap;
    } else if (spaceAbove < h + 22) {
        // Clamp to screen bounds
        popupBottom = Math.max(10 - widgetPos.bottom, Math.min(screenSize.height - widgetPos.bottom - h - 10, 56));
    }

    const spaceLeft = screenSize.width - widgetPos.right;
    const spaceRight = widgetPos.right + 56;

    let popupRight = 0; // Default: extending left
    if (spaceLeft < w + 10 && spaceRight >= w + 10) {
        // Not enough space to the left, but enough to the right (align left edges)
        popupRight = 56 - w;
    } else if (spaceLeft < w + 10) {
        // Clamp to screen bounds
        popupRight = Math.max(10 - widgetPos.right, Math.min(screenSize.width - widgetPos.right - w - 10, 0));
    }

    // Helper to clamp position while dragging
    const clampWidgetPosForPopup = (newRight, newBottom, popupW, popupH) => {
        const testSpaceAbove = screenSize.height - newBottom - 56;
        const testSpaceBelow = newBottom;

        let testPBottom = 56;
        if (testSpaceAbove < popupH + 22 && testSpaceBelow >= popupH + 22) {
            testPBottom = -popupH - gap;
        } else if (testSpaceAbove < popupH + 22) {
            testPBottom = Math.max(10 - newBottom, Math.min(screenSize.height - newBottom - popupH - 10, 56));
        }

        const testSpaceLeft = screenSize.width - newRight;
        const testSpaceRight = newRight + 56;

        let testPRight = 0;
        if (testSpaceLeft < popupW + 10 && testSpaceRight >= popupW + 10) {
            testPRight = 56 - popupW;
        } else if (testSpaceLeft < popupW + 10) {
            testPRight = Math.max(10 - newRight, Math.min(screenSize.width - newRight - popupW - 10, 0));
        }

        const minBottom = 10 - testPBottom;
        const maxBottom = screenSize.height - popupH - 10 - testPBottom;
        const clampedBottom = Math.max(minBottom, Math.min(maxBottom, newBottom));

        const minRight = 10 - testPRight;
        const maxRight = screenSize.width - popupW - 10 - testPRight;
        const clampedRight = Math.max(minRight, Math.min(maxRight, newRight));

        return {
            right: Math.max(10, Math.min(screenSize.width - 60, clampedRight)),
            bottom: Math.max(10, Math.min(screenSize.height - 60, clampedBottom))
        };
    };

    // Draggable Logic (Mouse)
    const handleMouseDown = (e) => {
        if (!e.target.closest('.handle')) return;

        const startX = e.clientX;
        const startY = e.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;

        const onMouseMove = (moveEvent) => {
            const deltaX = startX - moveEvent.clientX;
            const deltaY = startY - moveEvent.clientY;

            const proposedRight = startRight + deltaX;
            const proposedBottom = startBottom + deltaY;

            const clamped = clampWidgetPosForPopup(proposedRight, proposedBottom, w, h);
            setWidgetPos(clamped);
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    // Draggable Logic (Touch)
    const handleTouchStart = (e) => {
        if (!e.target.closest('.handle')) return;
        const touch = e.touches[0];
        const startX = touch.clientX;
        const startY = touch.clientY;
        const startRight = widgetPos.right;
        const startBottom = widgetPos.bottom;

        const onTouchMove = (moveEvent) => {
            if (moveEvent.cancelable) {
                moveEvent.preventDefault();
            }
            const touchMove = moveEvent.touches[0];
            const deltaX = startX - touchMove.clientX;
            const deltaY = startY - touchMove.clientY;

            const proposedRight = startRight + deltaX;
            const proposedBottom = startBottom + deltaY;

            const clamped = clampWidgetPosForPopup(proposedRight, proposedBottom, w, h);
            setWidgetPos(clamped);
        };

        const onTouchEnd = () => {
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
        };

        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);
    };

    if (!isOpen) return null;

    return (
        <div
            ref={popupRef}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            style={{
                width: isMobile ? undefined : `${w}px`,
                height: isMobile ? undefined : `${h}px`,
                bottom: isMobile ? undefined : `${popupBottom}px`,
                right: isMobile ? undefined : `${popupRight}px`
            }}
            className="absolute z-40 hidden sm:flex flex-col bg-blue-100 rounded-4xl border border-gray-200 shadow-2xl shadow-blue-900 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-300 helpdesk-popup-container"
        >
            <HelpdeskHeader />

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 bg-gray-50/30 scroll-smooth">
                {/* Initial Greeting */}
                <div className="mb-6">
                    <HelpdeskMessage message={{
                        type: 'bot',
                        text: "Hello 👋 I'm JUNO. Your Friendly Guide. How may I help you today?",
                        className: "text-sm"
                    }} />
                    <HelpdeskMessage message={{
                        type: 'bot',
                        text: "Choose a question below to get instant assistance."
                    }} />
                </div>

                {conversation.map((msg) => (
                    <HelpdeskMessage key={msg.id} message={msg} />
                ))}
            </div>

            <HelpdeskQuestions />

            {/* Mobile Overlay Fallback */}
            <style>{`
        @media (max-width: 640px) {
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