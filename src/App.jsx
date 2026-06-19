import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Services from './components/Services';
import Projects from './components/Projects';
import Blog from './components/Blog';
import Contact from './components/Contact';
import CustomCursor from './components/CustomCursor';
import { AuthProvider, ProtectedRoute } from './components/ProtectedRoute';
import Lenis from 'lenis';

// Lazy loading route components for bundle optimization
const Login = lazy(() => import('./components/Login'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

// Shimmering Spinner loader for routing suspense fallback
const ShimmerFallback = () => (
  <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
      <p className="text-zinc-400 text-sm font-semibold tracking-wider uppercase animate-pulse">
        Loading System Module...
      </p>
    </div>
  </div>
);

// Home Component wrapping the landing page elements
const Home = () => {
  useEffect(() => {
    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-[#0a0a0a] dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-white dark:selection:text-black">
      <Navbar />
      <main>
        <Hero />
        <Experience />
        <Skills />
        <Services />
        <Projects />
        <Blog />
      </main>
      <Contact />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CustomCursor />
      <Router>
        <Suspense fallback={<ShimmerFallback />}>
          <Routes>
            {/* Main Portfolio landing page */}
            <Route path="/" element={<Home />} />
            
            {/* Admin Login Route */}
            <Route path="/login" element={<Login />} />
            
            {/* Protected Admin Control Panel */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;