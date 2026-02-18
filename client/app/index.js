import React, { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import UserRoleSelectionScreen from './register/UserRoleSelectionScreen';

export default function AppIndex() {
  const [redirectPath, setRedirectPath] = useState(null);
  const [checkingStorage, setCheckingStorage] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const userData = await AsyncStorage.getItem('user');
        console.log('User from storage:', userData);

        if (!userData) {
          setCheckingStorage(false);
          return;
        }

        const user = JSON.parse(userData);
        console.log('Parsed user object:', user);

        if (!user.username) {
          setRedirectPath('/register/UserNameScreen');
        } else if (!user.latitude || !user.longitude) {
          setRedirectPath('/register/LocationPermissionScreen');
        } else {
          const role = user.role;
          if (role === 'Farmer') {
            setRedirectPath('/(tabs)/farmer');
          } else if (role === 'Livestock Service Provider') {
            setRedirectPath('/(tabs)/serviceprovider');
          } else if (role === 'Livestock Product Buyer' || role === 'productbuyer') {
            setRedirectPath('/(tabs)/productbuyer');
          } else {
            setRedirectPath('/login');
          }
        }
      } catch (error) {
        console.error('Error checking AsyncStorage:', error);
        setRedirectPath('/login');
      }
    };

    checkUser();
  }, []);

  if (redirectPath) return <Redirect href={redirectPath} />;
  if (checkingStorage) return null;

  return <UserRoleSelectionScreen />;
}
