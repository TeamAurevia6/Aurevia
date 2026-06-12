import React from 'react';

/**
 * SettingsCard — Glassmorphic container card.
 *
 * Props:
 *   title       – string, section title
 *   description – string, optional subtitle/description
 *   actionLabel – string, optional button text
 *   onAction    – function, optional button click handler
 *   children    – custom content rendered inside the card
 */
export default function SettingsCard({
  title,
  description,
  actionLabel,
  onAction,
  children
}) {
  return (
    <div className="bg-white/65 backdrop-blur-xl border border-white/50 rounded-2xl p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_40px_rgba(6,182,212,0.08)] hover:-translate-y-0.5 hover:bg-white/75 transition-all duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-gray-900 tracking-tight">
            {title}
          </h3>
          {description && (
            <p className="text-xs text-gray-500 mt-1 font-medium leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="self-start sm:self-center px-5 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-105 text-white text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer shadow-[0_4px_12px_rgba(6,182,212,0.15)] hover:shadow-[0_6px_16px_rgba(6,182,212,0.25)] hover:scale-[1.02] active:scale-95"
          >
            {actionLabel}
          </button>
        )}
      </div>

      {children && (
        <div className="mt-6 border-t border-gray-100/60 pt-6">
          {children}
        </div>
      )}
    </div>
  );
}
