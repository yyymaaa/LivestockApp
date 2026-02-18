import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import FarmerListingCard from '../../../components/FarmerListingCard';
import Api from '../../../Api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

export default function FarmerHome() {
  const [listings, setListings] = useState([]);
  const router = useRouter();

  useEffect(() => {
    Api.get('/farmer/services')
      .then((res) => {
        console.log('Fetched data:', res.data);
        setListings(res.data);
      })
      .catch((err) => {
        console.error('Failed to fetch listings:', err.message);
      });
  }, []);

  // 🔹 START EXTRA BUTTONS
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('token');
      Alert.alert('Logout', 'You have been logged out.');
      router.replace('/login'); // Change to your actual login route
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleReset = async () => {
    try {
      await AsyncStorage.clear();
      Alert.alert('Reset', 'Local data cleared.');
      router.replace('/login'); // Change to your actual login route
    } catch (err) {
      console.error('Reset error:', err);
    }
  };
  // END EXTRA BUTTONS

  return (
    <View style={styles.container}>
      {/* START EXTRA BUTTONS */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={handleReset}>
          <Text style={styles.buttonText}>Reset App</Text>
        </TouchableOpacity>
      </View>
      {/* END EXTRA BUTTONS */}

      <ScrollView contentContainerStyle={styles.scroll}>
        {listings.length > 0 ? (
          listings.map((item, index) => (
            <FarmerListingCard key={index} listing={item} />
          ))
        ) : (
          <Text style={styles.noData}>No active listings available.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#fff',
  },
  scroll: {
    padding: 10,
  },
  noData: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: 'gray',
  },
  // START EXTRA BUTTONS
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  button: {
    backgroundColor: '#2e7d32',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  // END EXTRA BUTTONS
});
