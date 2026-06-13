import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './themed-text';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../app/(config)/config';
import { LinearGradient } from 'expo-linear-gradient';

interface HeaderProps {
  title?: string;
}

const getFileUri = (path: string) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL.replace('/api', '')}${path.startsWith('/') ? '' : '/'}${path}`;
};

export default function Header({ title }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {}
    };
    loadUser();
  }, []);

  const initials = user ? `${user.prenom?.charAt(0) || ''}${user.nom?.charAt(0) || ''}`.toUpperCase() : '?';

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <View style={styles.userInfo}>
          <TouchableOpacity style={styles.profileButton} onPress={() => router.push('/profile')} activeOpacity={0.8}>
            <View style={styles.avatar}>
              {user?.photo ? (
                <Image source={{ uri: getFileUri(user.photo)! }} style={styles.avatarImage} />
              ) : (
                <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.avatarFallback}>
                  <ThemedText style={styles.avatarInitials}>{initials}</ThemedText>
                </LinearGradient>
              )}
            </View>
          </TouchableOpacity>
          <View style={styles.greetingBox}>
            <ThemedText style={styles.greetingText}>Bonjour,</ThemedText>
            <ThemedText style={styles.userNameText} numberOfLines={1}>
              {user ? user.prenom : 'Étudiant'}
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push('/notifications_etudiant')} activeOpacity={0.8}>
          <Ionicons name="notifications-outline" size={24} color="#1e293b" />
          <View style={styles.notificationBadge} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
        <TextInput 
          placeholder="Rechercher un stage, une entreprise..." 
          style={styles.searchInput}
          placeholderTextColor="#94a3b8"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 25,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
    marginBottom: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    shadowColor: '#6366f1',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    marginRight: 14,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
  },
  greetingBox: {
    justifyContent: 'center',
    flex: 1,
    paddingRight: 10,
  },
  greetingText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '700',
  },
  userNameText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  notificationBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ef4444',
    borderWidth: 2,
    borderColor: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#1e293b',
  },
});
