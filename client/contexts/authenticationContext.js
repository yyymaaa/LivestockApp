// contexts/authenticationContext.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { createContext, useState, useEffect } from 'react';
import { BASE_URL } from '../config';

export const AuthenticationContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const router = useRouter();

// contexts/authenticationContext.js
const register = async (email, password, role) => {
  setIsLoading(true);
  try {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, role }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Save token and basic user info
    setUserToken(data.token);
    const userData = { 
      id: data.user.id,
      email: data.user.email,
      role: data.user.role,
      username: null, // Will be set later
      latitude: null, // Will be set later
      longitude: null // Will be set later
    };
    setUserInfo(userData);
    await AsyncStorage.setItem('userToken', data.token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));

    return true;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  } finally {
    setIsLoading(false);
  }
};

  const checkUsernameAvailability = async (username) => {
    try {
      const response = await fetch(`${BASE_URL}/user/check-username/${username}`);
      const data = await response.json();
      return data.available;
    } catch (error) {
      console.error('Username check error:', error);
      return false;
    }
  };

  const saveUsername = async (username) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/save-username`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ username }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save username');
      }

      // Update user info with username
      const updatedUser = { ...userInfo, username };
      setUserInfo(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

      // Navigate to location screen
      router.push('/register/LocationPermissionScreen');
      
      return true;
    } catch (error) {
      console.error('Save username error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const saveLocation = async (latitude, longitude) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/save-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({ latitude, longitude }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save location');
      }

      // Update user info with location
      const updatedUser = { ...userInfo, latitude, longitude };
      setUserInfo(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

      // Navigate to appropriate dashboard based on role
      switch (userInfo.role) {
        case 'Farmer':
          router.replace('/(tabs)/farmer');
          break;
        case 'Livestock Service Provider':
          router.replace('/(tabs)/serviceprovider');
          break;
        case 'Livestock Product Buyer':
          router.replace('/(tabs)/productbuyer');
          break;
        default:
          router.replace('/');
      }
      
      return true;
    } catch (error) {
      console.error('Save location error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save token and user info
      setUserToken(data.token);
      setUserInfo(data.user);
      await AsyncStorage.setItem('userToken', data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));

      // Check registration completion status
      if (!data.user.username) {
        router.replace('/register/UsernameScreen');
      } else if (!data.user.latitude || !data.user.longitude) {
        router.replace('/register/LocationPermissionScreen');
      } else {
        // Navigate to appropriate dashboard
        switch (data.user.role) {
          case 'Farmer':
            router.replace('/(tabs)/farmer');
            break;
          case 'Livestock Service Provider':
            router.replace('/(tabs)/serviceprovider');
            break;
          case 'Livestock Product Buyer':
            router.replace('/(tabs)/productbuyer');
            break;
          default:
            router.replace('/');
        }
      }
      
      return data.user;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setUserToken(null);
    setUserInfo(null);
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('user');
    router.replace('/register/UserRoleSelectionScreen');
    setIsLoading(false);
  };

  const checkAuthState = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const user = await AsyncStorage.getItem('user');

      if (token && user) {
        setUserToken(token);
        setUserInfo(JSON.parse(user));

        // Check if user needs to complete any registration steps
        const parsedUser = JSON.parse(user);
        if (!parsedUser.username) {
          router.replace('/register/UsernameScreen');
        } else if (!parsedUser.latitude || !parsedUser.longitude) {
          router.replace('/register/LocationPermissionScreen');
        } else {
          // User is fully registered - go to appropriate dashboard
          switch (parsedUser.role) {
            case 'Farmer':
              router.replace('/(tabs)/farmer');
              break;
            case 'Livestock Service Provider':
              router.replace('/(tabs)/serviceprovider');
              break;
            case 'Livestock Product Buyer':
              router.replace('/(tabs)/productbuyer');
              break;
            default:
              router.replace('/');
          }
        }
      } else {
        // No token or user - go to role selection
        router.replace('/register/UserRoleSelectionScreen');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      router.replace('/register/UserRoleSelectionScreen');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuthState();
  }, []);

  return (
    <AuthenticationContext.Provider
      value={{
        isLoading,
        userToken,
        userInfo,
        register,
        login,
        logout,
        checkUsernameAvailability,
        saveUsername,
        saveLocation,
      }}
    >
      {children}
    </AuthenticationContext.Provider>
  );
};