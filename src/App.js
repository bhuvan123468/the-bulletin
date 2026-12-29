import React, { useEffect, useState, useRef } from "react";
import NewsCard from "./components/NewsCard";
import BookmarksPage from "./components/BookmarksPage";
import newsService from "./services/newsService";
import "./styles/global.css";
import logo from "./assets/logo.png";
import AuthForm from "./components/AuthForm";

const categories = ["all", "technology", "sports", "business", "health", "bookmarks"];
const INITIAL_VISIBLE_COUNT = 4;

// SVG icon components
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

// BookmarkIcon for the navigation
const BookmarkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
  </svg>
);

const App = () => {
  const [news, setNews] = useState({});
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [visibleCounts, setVisibleCounts] = useState({});
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    // Add null check and try-catch to safely parse user data
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage:", error);
      localStorage.removeItem("user"); // Clear invalid data
    }
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        let fetchedNews = {};
        let initialCounts = {};
        for (let cat of categories) {
          if (cat !== "all" && cat !== "bookmarks") { // Skip bookmarks as it's handled separately
            const newsData = await newsService.getNewsByCategory(cat);
            fetchedNews[cat] = newsData;
            initialCounts[cat] = INITIAL_VISIBLE_COUNT;
          }
        }
        setNews(fetchedNews);
        setVisibleCounts(initialCounts);
      } catch (error) {
        console.error("Failed to fetch news:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    try {
      const results = await newsService.getNewsByKeyword(searchTerm);
      setSearchResults(results);
      setCategory("search");
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setShowUserMenu(false);
    
    // Reset to home page if on bookmarks
    if (category === "bookmarks") {
      setCategory("all");
    }
  };

  const handleViewMore = (cat) => {
    setCategory(cat);
    setSearchResults([]);
  };

  // Handle clicking on Bookmarks nav item
  const handleBookmarksClick = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setCategory("bookmarks");
    setSearchResults([]);
  };

  const loadMore = (cat) => {
    setVisibleCounts((prev) => ({
      ...prev,
      [cat]: prev[cat] + INITIAL_VISIBLE_COUNT,
    }));
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-['Inter']">
      {/* Navbar */}
      <header className="fixed top-0 left-0 w-full backdrop-blur-lg bg-white/30 border border-gray-300/30 shadow-lg z-50">
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center cursor-pointer" onClick={() => setCategory("all")}>
            <img src={logo} alt="The Bulletin Logo" className="h-10 w-auto mr-2" />
            <h1 className="text-2xl font-bold text-black">The Bulletin</h1>
          </div>

          <form onSubmit={handleSearch} className="flex items-center bg-gray-100 rounded-lg px-3 py-1">
            <input
              type="text"
              placeholder="Search news..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent focus:outline-none text-gray-800 px-2"
            />
            <button type="submit" className="text-red-500 font-medium hover:underline ml-2">
              Search
            </button>
          </form>

          <div className="flex items-center space-x-6">
            <nav>
              <ul className="flex space-x-6 text-gray-800 font-medium">
                {categories.map((cat) => 
                  cat === "bookmarks" ? (
                    <li
                      key={cat}
                      className={`hover:text-red-500 cursor-pointer transition flex items-center ${
                        category === cat ? "text-red-500 font-semibold" : ""
                      }`}
                      onClick={handleBookmarksClick}
                    >
                      <BookmarkIcon />
                      <span className="ml-1">{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                    </li>
                  ) : (
                    <li
                      key={cat}
                      className={`hover:text-red-500 cursor-pointer transition ${
                        category === cat ? "text-red-500 font-semibold" : ""
                      }`}
                      onClick={() => {
                        setCategory(cat);
                        setSearchResults([]);
                      }}
                    >
                      {cat === "all" ? "Home" : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </li>
                  )
                )}
              </ul>
            </nav>

            {user ? (
              <div ref={userMenuRef} className="relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                </button>
                
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 z-50 border border-gray-100 overflow-hidden transition-all duration-300 ease-in-out transform">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <p className="font-semibold text-gray-800">{user.name || "User"}</p>
                      <p className="text-sm text-gray-500 truncate">{user.email || "user@example.com"}</p>
                    </div>
                    
                    <div className="mt-2">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                      >
                        <LogoutIcon />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center transition-all duration-300 hover:shadow-md"
                aria-label="Login or Signup"
                title="Login / Signup"
              >
                <UserIcon />
              </button>
            )}
          </div>
        </div>
      </header>

      {isAuthModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-96 relative animate-scaleIn">
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <AuthForm
              onAuth={(userData) => {
                setUser(userData);
                localStorage.setItem("user", JSON.stringify(userData));
                setAuthModalOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <section className="relative flex items-center justify-center h-80 bg-gradient-to-r from-red-500 to-red-700 text-white text-center px-6 mt-[60px]">
        <div>
          <h2 className="text-5xl font-extrabold tracking-tight">Stay Informed, Stay Ahead</h2>
          <p className="text-lg mt-3 max-w-2xl mx-auto font-medium opacity-90">
            ⓘ Interactive Demo — Explore fictional news with on-device AI. Live news and cloud AI require API access and credits.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-6 py-12">
        {loading ? (
          <p className="text-center text-lg font-semibold text-gray-500">Loading news...</p>
        ) : category === "search" ? (
          <div>
            <h2 className="text-3xl font-bold text-black mb-4">Search Results for "{searchTerm}"</h2>
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {searchResults.map((article, index) => (
                  <NewsCard 
                    key={article.url + (user?.email || "")} 
                    article={article} 
                    user={user}
                    showAuthModal={() => setAuthModalOpen(true)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No news articles found.</p>
            )}
          </div>
        ) : category === "bookmarks" ? (
          <BookmarksPage user={user} />
        ) : category === "all" ? (
          <div className="space-y-12">
            {categories.slice(1, -1).map((cat) => (
              <div key={cat}>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-black flex items-center">
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}{" "}
                    <span className="text-red-500 text-2xl ml-2">→</span>
                  </h2>
                  <button
                    onClick={() => handleViewMore(cat)}
                    className="text-red-500 font-medium hover:underline"
                  >
                    View More →
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-4">
                  {news[cat]?.slice(0, 4).map((article, index) => (
                    <NewsCard 
                      key={article.url + (user?.email || "")} 
                      article={article} 
                      user={user}
                      showAuthModal={() => setAuthModalOpen(true)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <h2 className="text-3xl font-bold text-black mb-4">
              {category.charAt(0).toUpperCase() + category.slice(1)} News
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {news[category]?.length > 0 ? (
                news[category].slice(0, visibleCounts[category]).map((article, index) => (
                  <NewsCard 
                    key={article.url + (user?.email || "")} 
                    article={article} 
                    user={user}
                    showAuthModal={() => setAuthModalOpen(true)}
                  />
                ))
              ) : (
                <p className="text-gray-600">No news available.</p>
              )}
            </div>
            {news[category]?.length > visibleCounts[category] && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => loadMore(category)}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-md"
                >
                  Load More
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-red-700 text-white py-8">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h2 className="text-2xl font-bold">The Bulletin</h2>
            <p className="mt-2 text-gray-300">Your go-to source for the latest news and updates.</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Contact Us</h3>
            <p className="mt-2 text-gray-300">📍 1234, MG Road, Near Brigade Plaza,Bangalore - 560001,Karnataka, India</p>
            <p>📞 +91 123456789</p>
            <p>📧 contact@thebulletin.com</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <div className="mt-2 flex flex-col space-y-2">
              <a href="#" className="text-gray-300 hover:text-white">About Us</a>
              <a href="#" className="text-gray-300 hover:text-white">Privacy Policy</a>
              <a href="#" className="text-gray-300 hover:text-white">Terms of Service</a>
            </div>
          </div>
        </div>
        <p className="text-center text-gray-300 mt-6">© {new Date().getFullYear()} The Bulletin. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;