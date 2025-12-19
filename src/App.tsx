// src/App.tsx
import { useEffect, useState, useCallback, useMemo } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ErrorBoundary from "@/components/ErrorBoundary";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

import { supabase } from "@/integrations/supabase/client";

import Auth from "./pages/Auth";
import MainLayout from "./components/layout/MainLayout";
import Tasks from "./pages/Tasks";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkSession = useCallback(async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        console.error("Session error:", sessionError);
        setError("Failed to verify session");
        setAuthenticated(false);
      } else {
        setAuthenticated(!!session);
        setError(null);
      }
    } catch (err) {
      console.error("Unexpected auth error:", err);
      setError("Authentication service unavailable");
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check existing session on load
    checkSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(!!session);
      setLoading(false);
      setError(null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [checkSession]);

  // Memoize the loading component to prevent unnecessary re-renders
  const loadingComponent = useMemo(() => (
    <div
      className="min-h-screen flex items-center justify-center"
      role="status"
      aria-label="Checking authentication"
    >
      <LoadingSpinner size="lg" label="Verifying your session..." />
    </div>
  ), []);

  // Memoize the error component
  const errorComponent = useMemo(() => (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      role="alert"
      aria-live="assertive"
    >
      <div className="text-center">
        <p className="text-destructive mb-4">{error}</p>
        <button
          onClick={() => {
            setLoading(true);
            setError(null);
            checkSession();
          }}
          className="text-primary underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          Try again
        </button>
      </div>
    </div>
  ), [error, checkSession]);

  if (loading) {
    return loadingComponent;
  }

  if (error) {
    return errorComponent;
  }

  return authenticated ? <>{children}</> : <Navigate to="/auth" replace />;
};

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Auth page */}
            <Route path="/auth" element={<Auth />} />

            {/* Supabase email links currently hit /chat#...
                This route just forwards to the main app */}
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <Navigate to="/" replace />
                </ProtectedRoute>
              }
            />

            {/* Main app (sidebar + chat) */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            />

            {/* Tasks page */}
            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <Tasks />
                </ProtectedRoute>
              }
            />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
