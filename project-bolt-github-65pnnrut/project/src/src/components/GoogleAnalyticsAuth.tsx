import React, { useState, useEffect } from 'react';
import { Shield, Key, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface GoogleAnalyticsAuthProps {
  onAuthenticated: (propertyId: string) => void;
  isAuthenticated: boolean;
}

export const GoogleAnalyticsAuth: React.FC<GoogleAnalyticsAuthProps> = ({
  onAuthenticated,
  isAuthenticated
}) => {
  const [propertyId, setPropertyId] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'setup' | 'property' | 'authenticated'>('setup');

  useEffect(() => {
    // Check if we're returning from OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');

    if (error) {
      setError(`Authentication failed: ${error}`);
      setIsAuthenticating(false);
      return;
    }

    if (code && !isAuthenticated) {
      handleAuthCallback(code);
    }

    // Check if already authenticated
    if (localStorage.getItem('ga4_access_token')) {
      setStep('property');
    }
  }, []);

  const handleAuthCallback = async (code: string) => {
    setIsAuthenticating(true);
    try {
      // Exchange code for token (this would typically be done on your backend)
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });

      if (response.ok) {
        setStep('property');
        // Clear URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        throw new Error('Failed to exchange authorization code');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const initiateGoogleAuth = () => {
    setIsAuthenticating(true);
    setError('');

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError('Google Client ID not configured. Please add VITE_GOOGLE_CLIENT_ID to your environment variables.');
      setIsAuthenticating(false);
      return;
    }

    const redirectUri = `${window.location.origin}${window.location.pathname}`;
    const scope = 'https://www.googleapis.com/auth/analytics.readonly';
    
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scope,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent'
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    window.location.href = authUrl;
  };

  const handlePropertySubmit = () => {
    if (!propertyId.trim()) {
      setError('Please enter your GA4 Property ID');
      return;
    }

    // Validate property ID format (should be numeric)
    if (!/^\d+$/.test(propertyId.trim())) {
      setError('Property ID should be numeric (e.g., 123456789)');
      return;
    }

    localStorage.setItem('ga4_property_id', propertyId.trim());
    onAuthenticated(propertyId.trim());
    setStep('authenticated');
  };

  const handleLogout = () => {
    localStorage.removeItem('ga4_access_token');
    localStorage.removeItem('ga4_refresh_token');
    localStorage.removeItem('ga4_property_id');
    setStep('setup');
    setPropertyId('');
    setError('');
  };

  if (step === 'authenticated' || isAuthenticated) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-6 h-6 text-green-500" />
            <div>
              <h3 className="text-lg font-semibold text-green-900">Google Analytics Connected</h3>
              <p className="text-green-700">Property ID: {localStorage.getItem('ga4_property_id')}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Disconnect
          </button>
        </div>
      </div>
    );
  }

  if (step === 'property') {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="text-center mb-6">
          <Key className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Enter GA4 Property ID</h3>
          <p className="text-gray-600">
            Find your Property ID in Google Analytics → Admin → Property Settings
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              GA4 Property ID
            </label>
            <input
              type="text"
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              placeholder="123456789"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Numeric ID only (e.g., 123456789)
            </p>
          </div>

          {error && (
            <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-lg">
              <AlertCircle className="w-4 h-4 mr-2" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <button
            onClick={handlePropertySubmit}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Connect Analytics
          </button>

          <div className="text-center">
            <a
              href="https://support.google.com/analytics/answer/9539598"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 text-sm inline-flex items-center"
            >
              How to find your Property ID
              <ExternalLink className="w-3 h-3 ml-1" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="text-center mb-6">
        <Shield className="w-12 h-12 text-blue-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Connect Google Analytics</h3>
        <p className="text-gray-600">
          Authorize access to your Google Analytics data to get real visitor insights
        </p>
      </div>

      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">What you'll get:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Real visitor location data</li>
            <li>• Traffic sources and referrers</li>
            <li>• User sessions and engagement</li>
            <li>• Auto-refresh every 10 minutes</li>
          </ul>
        </div>

        {error && (
          <div className="flex items-center text-red-600 bg-red-50 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <button
          onClick={initiateGoogleAuth}
          disabled={isAuthenticating}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isAuthenticating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Connecting...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 mr-2" />
              Connect with Google
            </>
          )}
        </button>

        <p className="text-xs text-gray-500 text-center">
          We only request read-only access to your Analytics data
        </p>
      </div>
    </div>
  );
};