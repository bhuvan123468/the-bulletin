import React, { useState, useEffect } from "react";
import summarizationService from "../services/summarizationService";
import sentimentService from "../services/sentimentService";
import bookmarkService from "../services/bookmarkService";
import SummaryModal from "./SummaryModal";
import { FaShareAlt } from "react-icons/fa"; // Import share icon

const NewsCard = ({ article }) => {
  const [summary, setSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sentiment, setSentiment] = useState("");
  const [loadingSentiment, setLoadingSentiment] = useState(false);
  const [showSentiment, setShowSentiment] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [showShareOptions, setShowShareOptions] = useState(false);

  // Check if article is bookmarked on component mount
  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (!localStorage.getItem('token')) return;
      
      try {
        const status = await bookmarkService.checkBookmarkStatus(article.url);
        setIsBookmarked(status);
      } catch (error) {
        console.error("Error checking bookmark status:", error);
      }
    };
    
    checkBookmarkStatus();
  }, [article.url]);

  const handleSummarize = async () => {
    setLoadingSummary(true);
    const textToSummarize = article.fullContent || article.description || "No content available";
    try {
      console.log("Sending text to summarize:", textToSummarize.substring(0, 100) + "...");
      const summaryText = await summarizationService.summarizeArticle(textToSummarize);
      console.log("Received summary:", summaryText);
      setSummary(summaryText);
    } catch (error) {
      console.error("Error summarizing article:", error);
      setSummary("Failed to generate summary.");
    }
    setLoadingSummary(false);
    setIsModalOpen(true);
    // Close share options dropdown if open when modal opens
    if (showShareOptions) {
      setShowShareOptions(false);
    }
  };

  const handleAnalyzeSentiment = async () => {
    setLoadingSentiment(true);
    const textToAnalyze = article.fullContent || article.description || "No content available";
    try {
      console.log("Sending text for sentiment analysis:", textToAnalyze.substring(0, 100) + "...");
      const sentimentResult = await sentimentService.analyzeSentiment(textToAnalyze);
      console.log("Received sentiment result:", sentimentResult);
      setSentiment(sentimentResult);
      setShowSentiment(true);
    } catch (error) {
      console.error("Error analyzing sentiment:", error);
      setSentiment("Analysis failed.");
    }
    setLoadingSentiment(false);
  };

  const handleBookmark = async () => {
    if (!localStorage.getItem('token')) {
      alert("Please login to bookmark articles");
      return;
    }
    
    setBookmarkLoading(true);
    try {
      if (isBookmarked) {
        await bookmarkService.removeBookmarkByUrl(article.url);
        setIsBookmarked(false);
      } else {
        await bookmarkService.addBookmark(article);
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error("Error updating bookmark:", error);
      alert("Failed to update bookmark. Please try again.");
    }
    setBookmarkLoading(false);
  };

  // Share functionality
  const handleShare = () => {
    setShowShareOptions(!showShareOptions);
  };

  const shareVia = async (platform) => {
    const shareText = `Check out this article: ${article.title}`;
    const shareUrl = article.url;
    
    switch(platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(article.title)}&body=${encodeURIComponent(`I thought you might be interested in this article: ${shareUrl}`)}`, '_blank');
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(shareUrl);
          alert('Link copied to clipboard!');
        } catch (err) {
          console.error('Failed to copy link: ', err);
          // Fallback method
          const textArea = document.createElement("textarea");
          textArea.value = shareUrl;
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          alert('Link copied to clipboard!');
        }
        break;
      default:
        break;
    }
    
    setShowShareOptions(false);
  };

  return (
    <div className="relative bg-white/30 border border-gray-300/40 shadow-xl backdrop-blur-md p-6 rounded-2xl transition-transform transform hover:-translate-y-2 hover:shadow-2xl">
      {/* API Status Indicator (only shown during development) */}
      {process.env.NODE_ENV === 'development' && apiStatus && (
        <div className={`absolute top-3 left-3 z-10 px-2 py-1 text-xs rounded-md ${apiStatus.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          API: {apiStatus.success ? '✓' : '✗'}
        </div>
      )}

      {/* Top action buttons - hidden when modal is open */}
      {!isModalOpen && (
        <div className="absolute top-3 right-3 z-10 flex items-center space-x-2">
          {/* Share Button */}
          <div className="relative">
            <button
              onClick={handleShare}
              className="w-8 h-8 flex items-center justify-center bg-white/80 rounded-full shadow-md hover:shadow-lg transition-all"
              title="Share this article"
            >
              <FaShareAlt className="text-gray-600 hover:text-blue-500" />
            </button>
            
            {/* Share Options Dropdown */}
            {showShareOptions && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg overflow-hidden z-20">
                <div className="py-1">
                  <button onClick={() => shareVia('twitter')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Share on Twitter</button>
                  <button onClick={() => shareVia('facebook')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Share on Facebook</button>
                  <button onClick={() => shareVia('linkedin')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Share on LinkedIn</button>
                  <button onClick={() => shareVia('email')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Share via Email</button>
                  <button onClick={() => shareVia('copy')} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Copy Link</button>
                </div>
              </div>
            )}
          </div>
          
          {/* Bookmark Button */}
          <button
            onClick={handleBookmark}
            disabled={bookmarkLoading}
            className="w-8 h-8 flex items-center justify-center bg-white/80 rounded-full shadow-md hover:shadow-lg transition-all"
            title={isBookmarked ? "Remove from bookmarks" : "Add to bookmarks"}
          >
            {bookmarkLoading ? (
              <span className="animate-pulse">⋯</span>
            ) : isBookmarked ? (
              <span className="text-red-500">★</span>
            ) : (
              <span className="text-gray-400 hover:text-red-500">☆</span>
            )}
          </button>
        </div>
      )}

      {/* Article Image */}
      <div className="w-full h-64 overflow-hidden rounded-xl shadow-lg bg-gray-200 flex justify-center items-center">
        <img
          className="w-full h-full object-cover transition-transform transform hover:scale-105"
          src={article.urlToImage || "default-image.jpg"}
          alt={article.title}
        />
      </div>

      {/* Article Title */}
      <h3 className="text-lg text-gray-800 font-bold mt-3 transition hover:text-red-600">
        {article.title}
      </h3>

      {/* Button Container */}
      <div className="flex flex-wrap justify-between items-center gap-3 mt-4">
        {/* Summarize Button */}
        <button
          onClick={handleSummarize}
          disabled={loadingSummary}
          className="flex-1 px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-500 transition-all duration-300 shadow-md disabled:bg-red-400"
        >
          {loadingSummary ? "Summarizing..." : "Quick Summary"}
        </button>

        {/* Sentiment Analysis Button */}
        <button
          onClick={handleAnalyzeSentiment}
          disabled={loadingSentiment}
          className="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-500 transition-all duration-300 shadow-md disabled:bg-blue-400"
        >
          {loadingSentiment ? "Analyzing Mood..." : "Analyze Mood"}
        </button>
      </div>

      {/* Read More Button */}
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block mt-4 text-center px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-700 transition-all duration-300 shadow-md font-semibold"
      >
        Read Full Story →
      </a>

      {/* Sentiment Result - Expandable Section */}
      {showSentiment && (
        <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded-lg shadow-sm">
          <p className="font-semibold">
            🧠 This article feels: <span className="text-blue-600">{sentiment}</span>
          </p>
          <button
            onClick={() => setShowSentiment(false)}
            className="mt-2 px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-all duration-300"
          >
            Close
          </button>
        </div>
      )}

      {/* Summary Modal */}
      {isModalOpen && (
        <SummaryModal 
          summary={summary} 
          onClose={() => setIsModalOpen(false)} 
          article={article}
          isBookmarked={isBookmarked}
          onBookmark={handleBookmark}
          bookmarkLoading={bookmarkLoading}
          onShare={handleShare}
        />
      )}
    </div>
  );
};

export default NewsCard;