"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUser } from '@/services/authService';
import { HELPDESK_QUESTIONS } from '@/lib/helpdeskData';

const HelpdeskContext = createContext();

export const HelpdeskProvider = ({ children }) => {
    const user = getUser();
    const userId = user?.id || null;
    const role = user?.role?.toLowerCase() || 'student';
    const storageKey = userId ? `ac_helpdesk_state_${userId}` : 'ac_helpdesk_state_guest';

    const [state, setState] = useState(() => {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                return {
                    ...parsed,
                    widgetPos: { right: 24, bottom: 24 },
                    popupPos: { right: 24, bottom: 90 }
                };
            } catch (e) {
                console.error("Error parsing helpdesk state", e);
            }
        }
        return {
            isOpen: false,
            currentPage: 1,
            usedQuestionIds: [],
            conversation: [],
            widgetPos: { right: 24, bottom: 24 },
            popupPos: { right: 24, bottom: 90 },
            showQuestions: true
        };
    });

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify(state));
    }, [state, storageKey]);

    const toggleOpen = () => setState(prev => ({ ...prev, isOpen: !prev.isOpen }));

    const setWidgetPos = (pos) => setState(prev => ({ ...prev, widgetPos: pos }));
    const setPopupPos = (pos) => setState(prev => ({ ...prev, popupPos: pos }));
    const setPage = (page) => setState(prev => ({ ...prev, currentPage: page }));
    const setShowQuestions = (val) => setState(prev => ({ ...prev, showQuestions: val }));

    const askQuestion = (questionObj) => {
        const userMsg = { id: `u_${Date.now()}`, type: 'user', text: questionObj.question };
        const botMsg = { id: `a_${Date.now()}`, type: 'bot', text: questionObj.answer };

        setState(prev => ({
            ...prev,
            usedQuestionIds: [...prev.usedQuestionIds, questionObj.id],
            conversation: [...prev.conversation, userMsg, botMsg],
            showQuestions: false // Hide questions after selection
        }));
    };

    const clearChat = () => {
        setState(prev => ({
            ...prev,
            usedQuestionIds: [],
            conversation: [],
            currentPage: 1,
            showQuestions: true
        }));
    };

    const availableQuestions = HELPDESK_QUESTIONS.filter(q =>
        (q.role === 'common' || q.role === role) &&
        !state.usedQuestionIds.includes(q.id)
    );

    return (
        <HelpdeskContext.Provider value={{
            ...state,
            toggleOpen,
            setWidgetPos,
            setPopupPos,
            setPage,
            setShowQuestions,
            askQuestion,
            clearChat,
            availableQuestions,
            role
        }}>
            {children}
        </HelpdeskContext.Provider>
    );
};

export const useHelpdesk = () => useContext(HelpdeskContext);