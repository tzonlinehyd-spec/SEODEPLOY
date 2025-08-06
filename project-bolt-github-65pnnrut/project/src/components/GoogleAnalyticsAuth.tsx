import React, { useState, useEffect } from 'react';
import { Shield, Key, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { auth } from '../config/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';

  const initiateGoogleAuth = () => {
    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/analytics.readonly');
    
    signInWithPopup(auth, provider)
      .then((result) => {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken;
        
        if (token) {
          localStorage.setItem('ga4_access_token', token);
          setStep('property');
        }
      })
      .catch((error) => {
        setError(`Authentication failed: ${error.message}`);
      })
      .finally(() => {
        setIsAuthenticating(false);
      });
  };

  const handleLogout = () => {
    signOut(auth);
    localStorage.removeItem('ga4_access_token');
    localStorage.removeItem('ga4_refresh_token');
    localStorage.removeItem('ga4_property_id');
  };