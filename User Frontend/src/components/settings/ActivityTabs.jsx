import React from 'react';

/**
 * ActivityTabs — Tab controls for the Activity History section.
 *
 * Props:
 *   activeTab – string, selected tab id
 *   onChange  – function, handles tab switches
 */
export default function ActivityTabs({ activeTab, onChange }) {
  const tabs = [
    { id: 'likes', label: 'Likes' },
    { id: 'comments', label: 'Comments' },
    { id: 'tags', label: 'Tags' },
    { id: 'posts', label: 'Posts' }
  ];

  return (
    <div className="flex border border-gray-100 bg-gray-50/50 p-1.5 rounded-2xl relative w-full mb-6">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 text-center py-2.5 text-xs font-bold rounded-xl relative transition-all duration-200 cursor-pointer select-none ${
              isActive
                ? 'text-cyan-700 bg-white shadow-sm border border-gray-100'
                : 'text-gray-500 hover:text-gray-800 hover:bg-white/40'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
