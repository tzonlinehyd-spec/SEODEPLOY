import { FirebaseService } from '../../services/firebaseService';

export async function testFirebaseConnection() {
  console.log('🔄 Testing Firebase connection...');
  
  try {
    // Test environment variables
    const requiredVars = [
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_STORAGE_BUCKET',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
      'VITE_FIREBASE_APP_ID'
    ];
    
    const missingVars = requiredVars.filter(varName => !import.meta.env[varName]);
    
    if (missingVars.length > 0) {
      console.error('❌ Missing Firebase environment variables:', missingVars);
      console.error('Please check your .env file and add the missing variables:');
      missingVars.forEach(varName => {
        console.error(`  ${varName}=your_value_here`);
      });
      return false;
    }
    
    console.log('✅ All Firebase environment variables are present');
    
    // Test Firebase service connection
    const isConnected = await FirebaseService.testConnection();
    
    if (isConnected) {
      console.log('✅ Firebase connection successful - ready to go!');
      return true;
    } else {
      console.error('❌ Firebase connection failed');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Firebase connection test error:', error);
    return false;
  }
}

// Auto-run test in development
if (import.meta.env.DEV) {
  testFirebaseConnection();
}