import { createContext, useContext, useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authService, dbService, checkAppwriteConfig } from '../lib/appwrite';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // 1. I need a place to store the live download URL when it arrives from the cloud.
  const [resumeUrl, setResumeUrl] = useState('/resume.pdf');
  
  // 2. I need a loading state to show a spinner while the file link is generating.
  const [resumeLoading, setResumeLoading] = useState(false);

  // 4. INSIDE THE TRIGGER: Call the Appwrite storage/database service to resolve the active resume URL.
  const fetchActiveResume = async () => {
    setResumeLoading(true);
    try {
      const url = await dbService.getActiveResume();
      if (url) {
        // 5. IF SUCCESSFUL: Save that generated URL into my state and turn off the loading spinner.
        setResumeUrl(url);
      }
    } catch (err) {
      // 6. IF IT CRASHES: Catch the error, log it, and leave the state pointing to my local backup PDF.
      console.warn("Using fallback resume due to fetch error:", err);
      setResumeUrl('/resume.pdf');
    } finally {
      setResumeLoading(false);
    }
  };

  const checkUserStatus = async () => {
    try {
      if (checkAppwriteConfig()) {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // 3. The moment this page component mounts on the screen, I need to trigger a backend request.
  useEffect(() => {
    const timer = setTimeout(() => {
      checkUserStatus();
      fetchActiveResume();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      await authService.login(email, password);
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkUserStatus, resumeUrl, resumeLoading, refreshResume: fetchActiveResume }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Route protection component
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-t-2 border-indigo-500 border-solid rounded-full animate-spin"></div>
          <p className="text-zinc-400 text-sm font-semibold tracking-wider uppercase animate-pulse">
            Verifying Credentials...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect them to the /login page, but save the current location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};
