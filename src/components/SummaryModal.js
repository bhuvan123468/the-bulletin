import React, { useEffect } from "react";
import { FaVolumeUp, FaTimes } from "react-icons/fa";
import summarizationService from "../services/summarizationService";

const SummaryModal = ({ summary, onClose }) => {
  useEffect(() => {
    // Prevent background scrolling when modal is open
    document.body.style.overflow = "hidden";
    
    // Add custom scrollbar styles to match dark theme
    const style = document.createElement('style');
    style.textContent = `
      .custom-scrollbar::-webkit-scrollbar {
        width: 8px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: #2d3748;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #4a5568;
        border-radius: 4px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #718096;
      }
      
      .light-mode .custom-scrollbar::-webkit-scrollbar-track {
        background: #e2e8f0;
      }
      .light-mode .custom-scrollbar::-webkit-scrollbar-thumb {
        background: #cbd5e0;
      }
      .light-mode .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: #a0aec0;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.body.style.overflow = "auto";
      document.head.removeChild(style);
    };
  }, []);

  const handleReadAloud = () => {
    summarizationService.speakText(summary);
  };

  const handleClose = () => {
    summarizationService.stopSpeech();
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-md transition-opacity duration-300">
      <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white p-6 rounded-xl shadow-xl w-11/12 max-w-3xl border border-gray-300 dark:border-gray-700 transform transition-all">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-extrabold text-red-600 dark:text-red-400">
            Article Summary
          </h2>
          <button onClick={handleClose} className="text-gray-600 dark:text-gray-400 hover:text-red-500 transition">
            <FaTimes size={22} />
          </button>
        </div>

        {/* Summary Text - with custom themed scrollbar */}
        <div className="mt-4 overflow-y-auto max-h-96 pr-2 custom-scrollbar">
          <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
            {summary}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-4">
          {/* Read Aloud Button styled to match the screenshot */}
          <button
            onClick={handleReadAloud}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-md transition shadow-md font-medium"
          >
            <FaVolumeUp size={18} />
            Read Aloud
          </button>
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;