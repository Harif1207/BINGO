import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { Home, Trash2, BarChart3, User } from 'lucide-react-native';

/** desainuiuxapp.md BottomNavBar — light surface, forest pill when active */
function TabIcon({
  label,
  focused,
  Icon,
}: {
  label: string;
  focused: boolean;
  Icon: typeof Home;
}) {
  if (focused) {
    return (
      <View style={styles.activePill}>
        <Icon size={20} color="#75a085" />
        <Text style={styles.activeLabel}>{label}</Text>
      </View>
    );
  }
  return (
    <View style={styles.idle}>
      <Icon size={22} color="#414943" strokeWidth={1.75} />
      <Text style={styles.idleLabel}>{label}</Text>
    </View>
  );
}

export default function UserTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#f8f9fa',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: 'rgba(25, 28, 29, 0.1)',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          paddingHorizontal: 12,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Home" focused={focused} Icon={Home} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Bins',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Bins" focused={focused} Icon={Trash2} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Metrics',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Metrics" focused={focused} Icon={BarChart3} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon label="Profile" focused={focused} Icon={User} />
          ),
        }}
      />
      {/* Hide modal route from tab bar if present */}
      <Tabs.Screen
        name="RequestPickupModal"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="complaint"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0a3622',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    minWidth: 88,
    justifyContent: 'center',
  },
  activeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#75a085',
  },
  idle: {
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.7,
    gap: 2,
    minWidth: 56,
  },
  idleLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#414943',
  },
});
