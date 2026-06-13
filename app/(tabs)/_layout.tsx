import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '../../hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: '#94a3b8',
        headerShown: false,
        tabBarLabelStyle: {
          fontWeight: '800',
          fontSize: 10,
          marginBottom: 6,
        },
        tabBarStyle: {
          height: 75,
          paddingBottom: 15,
          paddingTop: 10,
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          backgroundColor: colorScheme === 'dark' ? '#0f172a' : '#ffffff',
          position: 'absolute',
          borderTopWidth: 0,
          elevation: 24,
          shadowColor: '#4f46e5',
          shadowOpacity: 0.08,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: -5 },
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="entreprises"
        options={{
          title: 'Entreprises',
          tabBarIcon: ({ color }) => <Ionicons name="business" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="candidature"
        options={{
          title: 'Candidatures',
          tabBarIcon: ({ color }) => <Ionicons name="document-text-outline" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications_etudiant"
        options={{
          title: 'Alertes',
          tabBarIcon: ({ color }) => <Ionicons name="notifications" size={24} color={color} />,
        }}
      />  
      <Tabs.Screen
  name="rapport"
  options={{
    title: 'Rapports',
    tabBarIcon: ({ color }) => (
      <Ionicons name="document-text" size={24} color={color} />
    ),
  }}
/>
    </Tabs>
  );
}
