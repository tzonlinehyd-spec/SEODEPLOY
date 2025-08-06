// Google Analytics 4 API Integration

interface GA4Config {
  propertyId: string;
  credentials?: any;
}

interface GA4Data {
  totalUsers: number;
  sessions: number;
  locations: Array<{
    country: string;
    city: string;
    users: number;
    sessions: number;
    percentage: number;
  }>;
  sources: Array<{
    source: string;
    medium: string;
    users: number;
    sessions: number;
    percentage: number;
  }>;
  lastUpdated: Date;
}

interface GA4Response {
  reports: Array<{
    data: Array<{
      rows: Array<{
        dimensions: Array<{ value: string }>;
        metrics: Array<{ values: Array<{ value: string }> }>;
      }>;
      totals: Array<{
        values: Array<{ value: string }>;
      }>;
    }>;
  }>;
}

class GoogleAnalyticsService {
  private propertyId: string;
  private accessToken: string | null = null;

  constructor(config: GA4Config) {
    this.propertyId = config.propertyId;
  }

  // Initialize OAuth flow for browser
  getAuthUrl(): string {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/callback`;
    const scope = 'https://www.googleapis.com/auth/analytics.readonly';
    
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: scope,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'consent'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  // Exchange authorization code for access token
  async exchangeCodeForToken(code: string): Promise<string> {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
          code: code,
          grant_type: 'authorization_code',
          redirect_uri: `${window.location.origin}/auth/callback`
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error_description || 'Token exchange failed');
      }

      this.accessToken = data.access_token;
      
      // Store tokens in localStorage for persistence
      localStorage.setItem('ga4_access_token', data.access_token);
      if (data.refresh_token) {
        localStorage.setItem('ga4_refresh_token', data.refresh_token);
      }

      return data.access_token;
    } catch (error) {
      console.error('Token exchange failed:', error);
      throw error;
    }
  }

  // Refresh access token using refresh token
  async refreshAccessToken(): Promise<string> {
    const refreshToken = localStorage.getItem('ga4_refresh_token');
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
          refresh_token: refreshToken,
          grant_type: 'refresh_token'
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error_description || 'Token refresh failed');
      }

      this.accessToken = data.access_token;
      localStorage.setItem('ga4_access_token', data.access_token);

      return data.access_token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  }

  // Fetch GA4 data using Data API
  async fetchAnalyticsData(dateRange: string = '30daysAgo'): Promise<GA4Data> {
    if (!this.accessToken) {
      // Try to get token from localStorage
      const storedToken = localStorage.getItem('ga4_access_token');
      if (storedToken) {
        this.accessToken = storedToken;
      } else {
        throw new Error('Not authenticated. Please authenticate first.');
      }
    }

    try {
      // Fetch basic metrics (users, sessions)
      const basicMetrics = await this.fetchBasicMetrics(dateRange);
      
      // Fetch location data
      const locationData = await this.fetchLocationData(dateRange);
      
      // Fetch traffic sources
      const sourceData = await this.fetchSourceData(dateRange);

      return {
        totalUsers: basicMetrics.totalUsers,
        sessions: basicMetrics.sessions,
        locations: locationData,
        sources: sourceData,
        lastUpdated: new Date()
      };
    } catch (error) {
      // Try to refresh token if request fails
      if (error instanceof Error && error.message.includes('401')) {
        try {
          await this.refreshAccessToken();
          return this.fetchAnalyticsData(dateRange);
        } catch (refreshError) {
          console.error('Failed to refresh token:', refreshError);
          throw new Error('Authentication expired. Please re-authenticate.');
        }
      }
      throw error;
    }
  }

  private async fetchBasicMetrics(dateRange: string) {
    const requestBody = {
      property: `properties/${this.propertyId}`,
      dateRanges: [{ startDate: dateRange, endDate: 'today' }],
      metrics: [
        { name: 'totalUsers' },
        { name: 'sessions' }
      ]
    };

    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${this.propertyId}:runReport`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`GA4 API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const totals = data.totals?.[0]?.values || ['0', '0'];

    return {
      totalUsers: parseInt(totals[0]) || 0,
      sessions: parseInt(totals[1]) || 0
    };
  }

  private async fetchLocationData(dateRange: string) {
    const requestBody = {
      property: `properties/${this.propertyId}`,
      dateRanges: [{ startDate: dateRange, endDate: 'today' }],
      dimensions: [
        { name: 'country' },
        { name: 'city' }
      ],
      metrics: [
        { name: 'totalUsers' },
        { name: 'sessions' }
      ],
      orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
      limit: 50
    };

    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${this.propertyId}:runReport`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`GA4 API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const rows = data.rows || [];
    const totalUsers = data.totals?.[0]?.values?.[0] || '1';

    return rows.map((row: any) => ({
      country: row.dimensions[0].value,
      city: row.dimensions[1].value,
      users: parseInt(row.metrics[0].values[0]) || 0,
      sessions: parseInt(row.metrics[0].values[1]) || 0,
      percentage: ((parseInt(row.metrics[0].values[0]) || 0) / parseInt(totalUsers)) * 100
    }));
  }

  private async fetchSourceData(dateRange: string) {
    const requestBody = {
      property: `properties/${this.propertyId}`,
      dateRanges: [{ startDate: dateRange, endDate: 'today' }],
      dimensions: [
        { name: 'source' },
        { name: 'medium' }
      ],
      metrics: [
        { name: 'totalUsers' },
        { name: 'sessions' }
      ],
      orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
      limit: 20
    };

    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${this.propertyId}:runReport`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`GA4 API Error: ${error.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const rows = data.rows || [];
    const totalUsers = data.totals?.[0]?.values?.[0] || '1';

    return rows.map((row: any) => ({
      source: row.dimensions[0].value,
      medium: row.dimensions[1].value,
      users: parseInt(row.metrics[0].values[0]) || 0,
      sessions: parseInt(row.metrics[0].values[1]) || 0,
      percentage: ((parseInt(row.metrics[0].values[0]) || 0) / parseInt(totalUsers)) * 100
    }));
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.accessToken || !!localStorage.getItem('ga4_access_token');
  }

  // Logout and clear tokens
  logout(): void {
    this.accessToken = null;
    localStorage.removeItem('ga4_access_token');
    localStorage.removeItem('ga4_refresh_token');
  }
}

export { GoogleAnalyticsService, type GA4Data, type GA4Config };