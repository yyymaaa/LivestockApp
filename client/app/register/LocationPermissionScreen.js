import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { AuthenticationContext } from '../../contexts/authenticationContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const LocationPermissionScreen = () => {
  const [isRequesting, setIsRequesting] = useState(false);
  const router = useRouter();
  const { saveLocationToBackend } = useContext(AuthenticationContext);

  const handleLocationPermission = async () => {
    setIsRequesting(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location access is required to show nearby services tailored for you.'
        );
        setIsRequesting(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      try {
        await saveLocationToBackend(latitude, longitude);

        const userStr = await AsyncStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          const updatedUser = { ...user, latitude, longitude };
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        }
      } catch (backendError) {
        console.error('Error saving location to backend:', backendError);
        Alert.alert('Warning', 'Location saved locally but not on server.');
      }

      // Navigate to homepage/root
      router.replace('/');
    } catch (err) {
      console.error('Location Error:', err);
      Alert.alert('Error', 'Something went wrong while accessing location.');
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Ionicons name="location-sharp" size={90} color="#29AB87" style={styles.icon} />

      <TouchableOpacity onPress={() => router.back()} style={{ position: 'absolute', top: 50, left: 20, zIndex: 10 }}>
        <Ionicons name="arrow-back" size={28} color="#333" />
      </TouchableOpacity>


      <Text style={styles.title}>Enable Location Access</Text>
      <Text style={styles.subtitle}>
        To help you find the nearest services, farmers, or buyers, we need access to your device's
        location.
      </Text>

      <TouchableOpacity
        style={[styles.button, isRequesting && styles.disabledButton]}
        onPress={handleLocationPermission}
        disabled={isRequesting}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.buttonText}>
            {isRequesting ? 'Please wait...' : 'Allow Location Access'}
          </Text>
          {isRequesting && (
            <ActivityIndicator color="#fff" style={{ marginLeft: 10 }} />
          )}
        </View>
      </TouchableOpacity>

      <Text style={styles.note}>
        You can change this later in your device settings.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  icon: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: '#29AB87',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 10,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
});

export default LocationPermissionScreen;
