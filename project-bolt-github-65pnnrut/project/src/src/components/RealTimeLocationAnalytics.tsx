import React, { useState, useEffect } from 'react';
import { MapPin, Globe, Users, TrendingUp, RefreshCw, Clock, BarChart3, ExternalLink } from 'lucide-react';
import { GoogleAnalyticsService, GA4Data } from '../utils/googleAnalytics';

interface RealTimeLocationAnalyticsProps {
  propertyId: string;
  isAuthenticated: boolean;
}

export const RealTimeLocationAnalytics: React.FC<RealTimeLocationAnalyticsProps> = ({
  propertyId,
  isAuthenticated
}) => {
  const [analyticsData, setAnalyticsData] = useState<GA4Data | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeTab, setActiveTab] = useState<'locations' | 'sources'>('locations');

  const gaService = new GoogleAnalyticsService({ propertyId });

  useEffect(() => {
    if (isAuthenticated && propertyId) {
      fetchAnalyticsData();
    }
  }, [isAuthenticated, propertyId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoRefresh && isAuthenticated) {
      // Refresh every 10 minutes
      interval = setInterval(() => {
        fetchAnalyticsData(false);
      }, 10 * 60 * 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, isAuthenticated]);

  const fetchAnalyticsData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setError('');

    try {
      const data = await gaService.fetchAnalyticsData('30daysAgo');
      setAnalyticsData(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch analytics data');
      
      // If authentication failed, clear stored tokens
      if (error instanceof Error && error.message.includes('Authentication')) {
        gaService.logout();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualRefresh = () => {
    fetchAnalyticsData(true);
  };

  const getCountryFlag = (country: string) => {
    const countryMap: Record<string, string> = {
      'India': 'in',
      'United States': 'us',
      'United Kingdom': 'gb',
      'Canada': 'ca',
      'Australia': 'au',
      'Germany': 'de',
      'France': 'fr',
      'Japan': 'jp',
      'Singapore': 'sg',
      'United Arab Emirates': 'ae'
    };
    
    const code = countryMap[country] || 'un';
    return `https://flagcdn.com/24x18/${code}.png`;
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  // Group locations by country
  const locationsByCountry = analyticsData?.locations.reduce((acc, location) => {
    if (!acc[location.country]) {
      acc[location.country] = {
        country: location.country,
        totalUsers: 0,
        totalSessions: 0,
        cities: []
      };
    }
    
    acc[location.country].totalUsers += location.users;
    acc[location.country].totalSessions += location.sessions;
    acc[location.country].cities.push({
      city: location.city,
      users: location.users,
      sessions: location.sessions,
      percentage: location.percentage
    });
    
    return acc;
  }, {} as Record<string, any>) || {};

  // Sort countries by users
  const sortedCountries = Object.values(locationsByCountry)
    .sort((a: any, b: any) => b.totalUsers - a.totalUsers)
    .slice(0, 10);

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-50 rounded-xl p-8 text-center">
        <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">Connect Google Analytics</h3>
        <p className="text-gray-500">Authenticate with Google Analytics to see real visitor location data</p>
      </div>
    );
  }

  if (isLoading && !analyticsData) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Fetching Real Analytics Data</h3>
          <p className="text-gray-600">Getting visitor location data from Google Analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-red-100 p-2 rounded-lg">
              <MapPin className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-900">Analytics Error</h3>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
          <button
            onClick={handleManualRefresh}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-gray-50 rounded-xl p-8 text-center">
        <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Data Available</h3>
        <p className="text-gray-500">No analytics data found for this property</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with Real-time Stats */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-white bg-opacity-20 p-3 rounded-xl">
              <Globe className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-3xl font-bold">Real-Time Analytics</h3>
              <p className="text-green-100 text-lg">Live data from Google Analytics 4</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{analyticsData.totalUsers.toLocaleString()}</div>
            <div className="text-green-100">Total Users (30 days)</div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <Users className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{analyticsData.totalUsers.toLocaleString()}</div>
            <div className="text-sm text-green-100">Users</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <BarChart3 className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{analyticsData.sessions.toLocaleString()}</div>
            <div className="text-sm text-green-100">Sessions</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <MapPin className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{sortedCountries.length}</div>
            <div className="text-sm text-green-100">Countries</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
            <TrendingUp className="w-6 h-6 mx-auto mb-2" />
            <div className="text-2xl font-bold">{analyticsData.sources.length}</div>
            <div className="text-sm text-green-100">Traffic Sources</div>
          </div>
        </div>

        {/* Refresh Controls */}
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-white border-opacity-20">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleManualRefresh}
              disabled={isLoading}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <label className="flex items-center space-x-2 text-green-100">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">Auto-refresh (10min)</span>
            </label>
          </div>
          {lastRefresh && (
            <div className="flex items-center text-green-100 text-sm">
              <Clock className="w-4 h-4 mr-1" />
              Updated {formatTimeAgo(lastRefresh)}
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('locations')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'locations'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Locations ({sortedCountries.length})
          </button>
          <button
            onClick={() => setActiveTab('sources')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'sources'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Traffic Sources ({analyticsData.sources.length})
          </button>
        </div>

        {/* Locations Tab */}
        {activeTab === 'locations' && (
          <div className="space-y-4">
            {sortedCountries.map((countryData: any, index) => (
              <div key={countryData.country} className="bg-gray-50 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={getCountryFlag(countryData.country)} 
                      alt={`${countryData.country} flag`}
                      className="w-6 h-4 rounded"
                    />
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{countryData.country}</h4>
                      <p className="text-sm text-gray-600">#{index + 1} traffic source</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {((countryData.totalUsers / analyticsData.totalUsers) * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">{countryData.totalUsers.toLocaleString()} users</div>
                  </div>
                </div>
                
                {/* Top Cities */}
                <div className="grid md:grid-cols-3 gap-4">
                  {countryData.cities.slice(0, 3).map((city: any) => (
                    <div key={city.city} className="bg-white rounded-lg p-4 text-center">
                      <div className="text-lg font-semibold text-gray-900">{city.city}</div>
                      <div className="text-blue-600 font-medium">{city.users.toLocaleString()} users</div>
                      <div className="text-sm text-gray-600">{city.sessions.toLocaleString()} sessions</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Traffic Sources Tab */}
        {activeTab === 'sources' && (
          <div className="space-y-4">
            {analyticsData.sources.slice(0, 10).map((source, index) => (
              <div key={`${source.source}-${source.medium}`} className="bg-gray-50 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{source.source}</h4>
                      <p className="text-sm text-gray-600">{source.medium}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{source.percentage.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">{source.users.toLocaleString()} users</div>
                    <div className="text-xs text-gray-500">{source.sessions.toLocaleString()} sessions</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-8 text-center text-white shadow-2xl">
        <h3 className="text-2xl font-bold mb-4">Real Analytics Data Connected! 📊</h3>
        <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
          Your website analytics are now live and updating automatically every 10 minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://analytics.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white text-blue-600 hover:bg-gray-100 font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center"
          >
            <ExternalLink className="w-5 h-5 mr-2" />
            Open Google Analytics
          </a>
          <button
            onClick={handleManualRefresh}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Refresh Data Now
          </button>
        </div>
      </div>
    </div>
  );
};