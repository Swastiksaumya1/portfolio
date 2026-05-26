import React from 'react';
 
const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
            <span className="text-2xl font-black tracking-tighter">
              SWASTIK
            </span>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8 text-sm font-medium">
              <a href="#home" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Home</a>
              <a href="#experience" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Experience</a>
              <a href="#skills" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Skills</a>
              <a href="#projects" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">Projects</a>
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="ml-4 minimal-button text-xs uppercase tracking-widest">
                Resume
              </a>
            </div>
          </div>
          <div className="md:hidden flex items-center">
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="mr-4 minimal-button-outline text-xs uppercase tracking-widest py-2 px-4">
              Resume
            </a>
            <button className="text-zinc-900 dark:text-zinc-100 focus:outline-none">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
