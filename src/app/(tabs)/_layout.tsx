import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme';

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      // The floating bar positions itself above the home indicator.
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.textFaint,
        // A floating glass pill over the content (screens pad their bottom by
        // TAB_BAR_CLEARANCE). Its height is fixed, so the label never clips on
        // web, and it sits above the home indicator instead of reserving it.
        // Otherwise Android lifts the floating bar above the keyboard, over text fields.
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          position: 'absolute',
          marginHorizontal: 16,
          bottom: Math.max(insets.bottom, 12),
          height: 66,
          paddingTop: 8,
          paddingBottom: 8,
          borderRadius: 33,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: t.border,
          borderTopColor: t.highlight,
          // Solid dark bar, Liftoff style.
          backgroundColor: t.isDark ? '#0B0D11' : '#FFFFFF',
          elevation: 0,
          ...(Platform.OS === 'web'
            ? ({ backdropFilter: 'blur(24px) saturate(140%)', WebkitBackdropFilter: 'blur(24px) saturate(140%)' } as object)
            : { shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } }),
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', flexShrink: 0 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <Ionicons name="today" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan',
          tabBarIcon: ({ color, size }) => <Ionicons name="camera" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Add',
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Gym',
          tabBarIcon: ({ color, size }) => <Ionicons name="barbell" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="trends"
        options={{
          title: 'Trends',
          tabBarIcon: ({ color, size }) => <Ionicons name="stats-chart" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
