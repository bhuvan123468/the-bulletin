import React, { useEffect, useState } from "react";
import NewsCard from "./NewsCard";
import bookmarkService from "../services/bookmarkService";

const BookmarksPage = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError("Please log in to view your bookmarks");
          setLoading(false);
          return;
        }

        const data = await bookmarkService.getBookmarks();
        setBookmarks(data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch bookmarks:", err);
        setError("Failed to load bookmarks. Please try again later.");
        setLoading(false);
      }
    };

    fetchBookmarks();
    window.addEventListener('bookmarks-updated',fetchBookmarks);
    return ()=>window.removeEventListener('bookmarks-updated',fetchBookmarks);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading your bookmarks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-10">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg inline-block">
          <p className="font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 mx-auto mb-6 text-gray-300">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No bookmarks yet</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Start saving articles that interest you by clicking the bookmark icon on any news article.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-black mb-6">Your Bookmarked Articles</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {bookmarks.map((bookmark) => (
          <NewsCard key={bookmark._id} article={bookmark.article} />
        ))}
      </div>
    </div>
  );
};

export default BookmarksPage;