import { Tabs } from 'expo-router';
import { useSegments } from 'expo-router';
import NavBar from '../components/NavBar';

export default function TabLayout() {
  const segment = useSegments();
  const page = segment[segment.length - 1];
  const pagesToHide = ['scan'];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          display: pagesToHide.includes(page) ? 'none' : 'flex'
        }
      }}
      tabBar={props => <NavBar {...props} />}
    >
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="map" />
      <Tabs.Screen name="homepage" />
      <Tabs.Screen name="walks" />
      <Tabs.Screen name="user" />
    </Tabs>
  );
}