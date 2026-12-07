import React from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ClipboardList, CalendarDays, Compass, User } from 'lucide-react-native';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { CreateTaskScreen } from '../screens/CreateTaskScreen';
import { UserDetailScreen } from '../screens/UserDetailScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIconPill({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tabPill,
        focused && { backgroundColor: colors.tabActivePill },
      ]}
    >
      {children}
    </View>
  );
}

function MainTabs() {
  const { colors, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#818CF8' : '#4F46E5',
        tabBarInactiveTintColor: isDark ? '#64748B' : '#94A3B8',
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 86 : 68,
          paddingBottom: Platform.OS === 'ios' ? 22 : 8,
          paddingTop: 6,
          elevation: 8,
          shadowColor: '#0F172A',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: isDark ? 0.3 : 0.05,
          shadowRadius: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Tugas"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Tugas',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <ClipboardList color={color} size={20} strokeWidth={focused ? 2.3 : 1.9} />
            </TabIconPill>
          ),
        }}
      />
      <Tab.Screen
        name="Kalender"
        component={CalendarScreen}
        options={{
          tabBarLabel: 'Kalender',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <CalendarDays color={color} size={20} strokeWidth={focused ? 2.3 : 1.9} />
            </TabIconPill>
          ),
        }}
      />
      <Tab.Screen
        name="Jelajahi"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Jelajahi',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <Compass color={color} size={20} strokeWidth={focused ? 2.3 : 1.9} />
            </TabIconPill>
          ),
        }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill focused={focused}>
              <User color={color} size={20} strokeWidth={focused ? 2.3 : 1.9} />
            </TabIconPill>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export const AppNavigator = () => {
  const { isLoggedIn, isLoading } = useAuth();
  const { colors } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="CreateTask"
              component={CreateTaskScreen}
              options={{
                presentation: 'modal',
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="UserDetail"
              component={UserDetailScreen}
              options={{
                animation: 'slide_from_right',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
