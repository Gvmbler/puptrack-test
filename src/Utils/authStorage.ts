import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'auth_token';
const USER_EMAIL_KEY = 'user_email';

export const AuthStorage = {
  // Store authentication token
  async setToken(token: string): Promise<void> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        console.warn('AsyncStorage is not available');
        return;
      }
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error storing token:', error);
      throw error;
    }
  },

  // Get authentication token
  async getToken(): Promise<string | null> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        console.warn('AsyncStorage is not available');
        return null;
      }
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Error retrieving token:', error);
      return null;
    }
  },

  // Store user email
  async setUserEmail(email: string): Promise<void> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        console.warn('AsyncStorage is not available');
        return;
      }
      await AsyncStorage.setItem(USER_EMAIL_KEY, email);
    } catch (error) {
      console.error('Error storing user email:', error);
      throw error;
    }
  },

  // Get user email
  async getUserEmail(): Promise<string | null> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        console.warn('AsyncStorage is not available');
        return null;
      }
      return await AsyncStorage.getItem(USER_EMAIL_KEY);
    } catch (error) {
      console.error('Error retrieving user email:', error);
      return null;
    }
  },

  // Clear all authentication data
  async clearAuth(): Promise<void> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        console.warn('AsyncStorage is not available');
        return;
      }
      await AsyncStorage.multiRemove([TOKEN_KEY, USER_EMAIL_KEY]);
    } catch (error) {
      console.error('Error clearing auth data:', error);
      throw error;
    }
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      if (typeof AsyncStorage === 'undefined') {
        return false;
      }
      const token = await this.getToken();
      return token !== null;
    } catch (error) {
      return false;
    }
  }
};