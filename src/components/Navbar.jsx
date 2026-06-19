import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './ProtectedRoute';
import MagnetEffect from './MagnetEffect';

const Navbar = () => {
  const { user, resumeUrl, resumeLoading } = useAuth();
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="shrink-0">
            <MagnetEffect>
              <Link to="/" className="text-2xl font-black tracking-tighter text-zinc-900 dark:text-white hover:opacity-85 transition-opacity">
                SWASTIK
              </Link>
            </MagnetEffect>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8 text-sm font-medium">
              <MagnetEffect>
                <a href="#home" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Home</a>
              </MagnetEffect>
              <MagnetEffect>
                <a href="#experience" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Experience</a>
              </MagnetEffect>
              <MagnetEffect>
                <a href="#skills" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Skills</a>
              </MagnetEffect>
              <MagnetEffect>
                <a href="#projects" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Projects</a>
              </MagnetEffect>
              <MagnetEffect>
                <a href="#blog" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Blog</a>
              </MagnetEffect>
              
              <MagnetEffect>
                {/* 7. IN THE UI layout: Make the "Download Resume" button's href point directly to that state URL. */}
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="ml-4 minimal-button text-xs uppercase tracking-widest flex items-center gap-2">
                  {resumeLoading && (
                    <span className="w-2.5 h-2.5 border-t-2 border-white/60 border-solid rounded-full animate-spin"></span>
                  )}
                  Resume
                </a>
              </MagnetEffect>
 
              {/* Theme Toggle Button */}
              <MagnetEffect>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all cursor-pointer flex items-center justify-center"
                  title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                  {darkMode ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 6.343A9 9 0 115.636 5.636 9 9 0 0118.364 12z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  )}
                </button>
              </MagnetEffect>
 
              {/* Secure Quick Access for Admin */}
              <MagnetEffect>
                {user ? (
                  <Link 
                    to="/admin" 
                    className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 rounded-md text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link 
                    to="/login" 
                    className="text-zinc-400 hover:text-indigo-500 transition-colors"
                    title="Admin Lock"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </Link>
                )}
              </MagnetEffect>
            </div>
          </div>

          <div className="md:hidden flex items-center gap-3">
            {/* 7. IN THE UI layout: Make the "Download Resume" button's href point directly to that state URL. */}
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="minimal-button-outline text-xs uppercase tracking-widest py-2 px-4 flex items-center gap-2">
              {resumeLoading && (
                <span className="w-2.5 h-2.5 border-t-2 border-zinc-500 border-solid rounded-full animate-spin"></span>
              )}
              Resume
            </a>

            {/* Mobile Theme Toggle Button */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-500 dark:text-zinc-400 hover:text-indigo-500"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707m12.728 6.343A9 9 0 115.636 5.636 9 9 0 0118.364 12z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {user && (
              <Link 
                to="/admin" 
                className="px-3 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all"
              >
                Ctrl
              </Link>
            )}

            {!user && (
              <Link 
                to="/login" 
                className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-400 hover:text-indigo-500"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
