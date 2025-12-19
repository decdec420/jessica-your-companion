// src/pages/Auth.tsx
import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Eye, EyeOff, AlertCircle, Check } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { isValidEmail, validatePassword } from "@/lib/validation";
import { ERROR_MESSAGES, MIN_PASSWORD_LENGTH } from "@/lib/constants";

interface FormErrors {
  email?: string;
  password?: string;
}

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [passwordStrength, setPasswordStrength] = useState<string[]>([]);

  const navigate = useNavigate();
  const { toast } = useToast();

  // Check if already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/", { replace: true });
      }
    };
    checkAuth();
  }, [navigate]);

  // Validate email on blur
  const validateEmailField = useCallback(() => {
    if (!email) {
      setErrors(prev => ({ ...prev, email: "Email is required" }));
      return false;
    }
    if (!isValidEmail(email)) {
      setErrors(prev => ({ ...prev, email: ERROR_MESSAGES.INVALID_EMAIL }));
      return false;
    }
    setErrors(prev => ({ ...prev, email: undefined }));
    return true;
  }, [email]);

  // Validate password and show strength for sign up
  const validatePasswordField = useCallback(() => {
    if (!password) {
      setErrors(prev => ({ ...prev, password: "Password is required" }));
      return false;
    }

    if (isSignUp) {
      const { valid, errors: passwordErrors } = validatePassword(password);
      setPasswordStrength(passwordErrors);
      if (!valid) {
        setErrors(prev => ({ ...prev, password: passwordErrors[0] }));
        return false;
      }
    } else {
      // For sign in, just check it's not empty
      setPasswordStrength([]);
    }

    setErrors(prev => ({ ...prev, password: undefined }));
    return true;
  }, [password, isSignUp]);

  // Update password strength indicator when typing during sign up
  useEffect(() => {
    if (isSignUp && password) {
      const { errors: passwordErrors } = validatePassword(password);
      setPasswordStrength(passwordErrors);
    } else {
      setPasswordStrength([]);
    }
  }, [password, isSignUp]);

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate all fields
    const emailValid = validateEmailField();
    const passwordValid = validatePasswordField();

    if (!emailValid || !passwordValid) {
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/chat`,
          },
        });

        if (error) throw error;

        toast({
          title: "Welcome!",
          description: "Check your email to confirm your account.",
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (error) throw error;

        navigate("/");
      }
    } catch (error: unknown) {
      let errorMessage = ERROR_MESSAGES.GENERIC;

      if (error instanceof Error) {
        // Map common Supabase auth errors to friendly messages
        if (error.message.includes("Invalid login credentials")) {
          errorMessage = "Invalid email or password. Please try again.";
        } else if (error.message.includes("Email not confirmed")) {
          errorMessage = "Please confirm your email before signing in.";
        } else if (error.message.includes("User already registered")) {
          errorMessage = "An account with this email already exists.";
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: "Authentication Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = useCallback(() => {
    setIsSignUp(prev => !prev);
    setErrors({});
    setPasswordStrength([]);
  }, []);

  const hasPasswordErrors = isSignUp && passwordStrength.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/20 via-secondary/20 to-background">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-2xl shadow-xl p-8 space-y-6 backdrop-blur-sm">
          {/* Header */}
          <div className="text-center space-y-2">
            <div
              className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary mb-4"
              aria-hidden="true"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Jessica
            </h1>
            <p className="text-muted-foreground">
              Your AI companion that learns and grows with you
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-4" noValidate>
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="sr-only">
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={validateEmailField}
                required
                autoComplete="email"
                aria-describedby={errors.email ? "email-error" : undefined}
                aria-invalid={!!errors.email}
                className={`h-12 ${errors.email ? "border-destructive focus-visible:ring-destructive" : ""}`}
              />
              {errors.email && (
                <p
                  id="email-error"
                  className="text-sm text-destructive flex items-center gap-1"
                  role="alert"
                >
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="sr-only">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={validatePasswordField}
                  required
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  aria-describedby={
                    errors.password ? "password-error" : isSignUp ? "password-requirements" : undefined
                  }
                  aria-invalid={!!errors.password}
                  className={`h-12 pr-10 ${errors.password ? "border-destructive focus-visible:ring-destructive" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p
                  id="password-error"
                  className="text-sm text-destructive flex items-center gap-1"
                  role="alert"
                >
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  {errors.password}
                </p>
              )}

              {/* Password requirements for sign up */}
              {isSignUp && (
                <div id="password-requirements" className="text-sm space-y-1">
                  <p className="text-muted-foreground">Password must have:</p>
                  <ul className="space-y-1">
                    <li className={`flex items-center gap-1 ${password.length >= MIN_PASSWORD_LENGTH ? "text-green-600" : "text-muted-foreground"}`}>
                      <Check className={`w-3 h-3 ${password.length >= MIN_PASSWORD_LENGTH ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
                      At least {MIN_PASSWORD_LENGTH} characters
                    </li>
                    <li className={`flex items-center gap-1 ${/[A-Z]/.test(password) ? "text-green-600" : "text-muted-foreground"}`}>
                      <Check className={`w-3 h-3 ${/[A-Z]/.test(password) ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
                      One uppercase letter
                    </li>
                    <li className={`flex items-center gap-1 ${/[a-z]/.test(password) ? "text-green-600" : "text-muted-foreground"}`}>
                      <Check className={`w-3 h-3 ${/[a-z]/.test(password) ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
                      One lowercase letter
                    </li>
                    <li className={`flex items-center gap-1 ${/[0-9]/.test(password) ? "text-green-600" : "text-muted-foreground"}`}>
                      <Check className={`w-3 h-3 ${/[0-9]/.test(password) ? "opacity-100" : "opacity-30"}`} aria-hidden="true" />
                      One number
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
              disabled={loading || (isSignUp && hasPasswordErrors)}
              aria-busy={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <LoadingSpinner size="sm" className="text-white" />
                  <span>{isSignUp ? "Creating account..." : "Signing in..."}</span>
                </span>
              ) : (
                isSignUp ? "Sign Up" : "Sign In"
              )}
            </Button>
          </form>

          {/* Toggle Sign In/Sign Up */}
          <div className="text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded px-2 py-1"
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
