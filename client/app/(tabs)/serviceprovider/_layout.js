import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ServiceProviderLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons = {
            mylistings: 'list',
            profile: 'person',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'green',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopColor: '#ccc',
          borderTopWidth: 0.5,
        },
        headerShown: false,
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: null, // This removes it from the navigation system completely
        }}
      />

      <Tabs.Screen name="mylistings" options={{ title: 'My Listings' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
