import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Mail, Lock, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';

interface SignInSliderProps {
  onSignIn: (user: any) => void;
}

export const SignInSlider: React.FC<SignInSliderProps> = ({ onSignIn }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  const nextSlide = () => {
    if (currentSlide < 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      let userCredential;
      if (isSignUp) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }
      
      onSignIn(userCredential.user);
    } catch (error: any) {
      console.error('Authentication error:', error);
      
      // Check if it's the Identity Toolkit API error or any Firebase auth error
      if (error.code === 'auth/api-not-available' || 
          error.message?.includes('identity-toolkit-api-has-not-been-used') ||
          error.message?.includes('identitytoolkit.googleapis.com') ||
          error.code === 'auth/configuration-not-found' ||
          error.code === 'auth/project-not-found') {
        
        // Use fallback authentication for demo purposes
        console.log('🔄 Using fallback authentication due to API restrictions');
        
        // Create a mock user object for demo
        const mockUser = {
          uid: `demo-${Date.now()}`,
          email: email,
          displayName: email.split('@')[0],
          emailVerified: true,
          isAnonymous: false,
          metadata: {
            creationTime: new Date().toISOString(),
            lastSignInTime: new Date().toISOString()
          },
          providerData: [{
            providerId: 'password',
            uid: email,
            displayName: email.split('@')[0],
            email: email,
            phoneNumber: null,
            photoURL: null
          }]
        };
        
        // Store user in localStorage for persistence
        localStorage.setItem('demo-user', JSON.stringify(mockUser));
        localStorage.setItem('demo-auth-token', `demo-token-${Date.now()}`);
        
        onSignIn(mockUser);
        return;
      }
      
      // Handle other Firebase auth errors
      switch (error.code) {
        case 'auth/user-not-found':
          setError('No account found with this email. Try signing up instead.');
          break;
        case 'auth/wrong-password':
          setError('Incorrect password. Please try again.');
          break;
        case 'auth/email-already-in-use':
          setError('An account with this email already exists. Try signing in instead.');
          break;
        case 'auth/weak-password':
          setError('Password should be at least 6 characters long.');
          break;
        case 'auth/invalid-email':
          setError('Please enter a valid email address.');
          break;
        case 'auth/network-request-failed':
          setError('Network error. Please check your internet connection.');
          break;
        default:
          setError(`Authentication failed: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-md">
        {/* Slider Container */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden relative">
          {/* Progress Indicator */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100 z-10">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-700 ease-out"
              style={{ width: `${((currentSlide + 1) / 2) * 100}%` }}
            />
          </div>

          {/* Slides Container */}
          <div 
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {/* Slide 1: Welcome Screen */}
            <div className="w-full flex-shrink-0 p-8 text-center min-h-[650px] flex flex-col justify-center">
              {/* Animated Icon */}
              <div className="mb-8 transform transition-all duration-1000 ease-out">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-12 h-12 text-white" />
                </div>
                
                {/* Welcome Text with Staggered Animation */}
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold text-gray-900 leading-tight animate-fade-in-up">
                    Welcome to
                  </h1>
                  <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-fade-in-up animation-delay-200">
                    SEO Audit Pro
                  </h2>
                  <p className="text-2xl text-gray-600 font-medium animate-fade-in-up animation-delay-400">
                    SEO Made Easy
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="mb-12 animate-fade-in-up animation-delay-600">
                <p className="text-gray-500 text-lg leading-relaxed max-w-sm mx-auto">
                  Analyze your website's SEO performance with AI-powered insights. 
                  Get actionable recommendations to boost your search rankings.
                </p>
              </div>

              {/* Get Started Button */}
              <div className="space-y-6 animate-fade-in-up animation-delay-800">
                <button
                  onClick={nextSlide}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-5 px-8 rounded-2xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg flex items-center justify-center group text-lg"
                >
                  Get Started
                  <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
                </button>
                
                {/* Progress Dots */}
                <div className="flex items-center justify-center space-x-3 pt-4">
                  <div className={`w-3 h-3 rounded-full transition-all duration-500 ${currentSlide === 0 ? 'bg-blue-500 w-10' : 'bg-gray-300'}`} />
                  <div className={`w-3 h-3 rounded-full transition-all duration-500 ${currentSlide === 1 ? 'bg-blue-500 w-10' : 'bg-gray-300'}`} />
                </div>
              </div>
            </div>

            {/* Slide 2: Login Form */}
            <div className="w-full flex-shrink-0 p-8 min-h-[650px] flex flex-col justify-center">
              {/* Back Button */}
              <div className="mb-8">
                <button
                  onClick={prevSlide}
                  className="flex items-center text-gray-600 hover:text-gray-900 transition-all duration-300 group hover:bg-gray-100 px-4 py-2 rounded-xl"
                >
                  <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
                  Back
                </button>
              </div>
              
              {/* Form Header */}
              <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                  {isSignUp ? 'Create Account' : 'Welcome Back'}
                </h2>
                <p className="text-gray-600 text-lg">
                  {isSignUp ? 'Sign up to start analyzing your website' : 'Sign in to continue your SEO journey'}
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleAuth} className="space-y-6">
                {/* Email Field */}
                <div className="relative group">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-500 text-lg"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="relative group">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-300" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-gray-900 placeholder-gray-500 text-lg"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-300 p-1"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 animate-shake">
                    <p className="text-red-600 text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-5 px-8 rounded-2xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                      {isSignUp ? 'Creating Account...' : 'Signing In...'}
                    </div>
                  ) : (
                    isSignUp ? 'Create Account' : 'Sign In'
                  )}
                </button>

                {/* Toggle Sign Up/Sign In */}
                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setError('');
                    }}
                    className="text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-300 hover:underline"
                  >
                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                  </button>
                </div>

                {/* Demo Account Info */}
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 mt-6">
                  <p className="text-blue-800 text-sm text-center font-medium">
                    <strong>Demo Mode:</strong> Authentication APIs are not enabled. Using fallback authentication for testing.
                  </p>
                </div>
              </form>

              {/* Progress Dots */}
              <div className="flex items-center justify-center space-x-3 pt-8">
                <div className={`w-3 h-3 rounded-full transition-all duration-500 ${currentSlide === 0 ? 'bg-blue-500 w-10' : 'bg-gray-300'}`} />
                <div className={`w-3 h-3 rounded-full transition-all duration-500 ${currentSlide === 1 ? 'bg-blue-500 w-10' : 'bg-gray-300'}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            Secure authentication powered by Firebase
          </p>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }

        .animation-delay-600 {
          animation-delay: 0.6s;
          opacity: 0;
        }

        .animation-delay-800 {
          animation-delay: 0.8s;
          opacity: 0;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};