import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../(config)/config';

type Notification = {
  id: number;
  titre: string;
  message: string;
  statut: 'lu' | 'non_lu';
  type: string;
  created_at: string;
  entreprise_nom?: string;
  universite_nom?: string;
};

const NOTIFICATION_API = `${API_URL}/etudiants/notifications`;

const getRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

  if (diffInMinutes < 1) return "À l'instant";
  if (diffInMinutes < 60) return `Il y a ${diffInMinutes}m`;
  if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
  return date.toLocaleDateString('fr-FR');
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) throw new Error('Non connecté');

      const res = await fetch(NOTIFICATION_API, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Erreur serveur');

      const { data } = await res.json();
      setNotifications(data || []);
    } catch (error) {
      Alert.alert('Erreur', "Impossible de charger les notifications");
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const markAsRead = async (id: number) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await fetch(`${NOTIFICATION_API}/marquer-lu/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });

      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, statut: 'lu' } : n))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const deleteNotification = (id: number) => {
    Alert.alert('Supprimer', 'Voulez-vous supprimer cette notification ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('token');
            await fetch(`${NOTIFICATION_API}/${id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            });
            setNotifications(prev => prev.filter(n => n.id !== id));
          } catch (e) {
            Alert.alert('Erreur', 'Impossible de supprimer');
          }
        },
      },
    ]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'candidature': return 'mail-outline';
      case 'offre': return 'briefcase-outline';
      default: return 'notifications-outline';
    }
  };

  const handlePress = (item: Notification) => {
    setSelectedNotification(item);
    if (item.statut === 'non_lu') markAsRead(item.id);
  };

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter(n => n.statut === 'non_lu').length;

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      style={[styles.card, item.statut === 'non_lu' && styles.unread]}
      onPress={() => handlePress(item)}
      onLongPress={() => deleteNotification(item.id)}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={getIcon(item.type)} size={24} color="#6366f1" />
      </View>

      <View style={styles.content}>
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{item.titre}</Text>
          <Text style={styles.time}>{getRelativeTime(item.created_at)}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
        {item.entreprise_nom && (
          <Text style={styles.company}>🏢 {item.entreprise_nom}</Text>
        )}
        {item.universite_nom && (
          <Text style={styles.university}>🎓 {item.universite_nom}</Text>
        )}
      </View>

      {item.statut === 'non_lu' && <View style={styles.dot} />}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Notifications</Text>
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchNotifications} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={60} color="#cbd5e1" />
            <Text style={styles.emptyText}>Aucune notification</Text>
          </View>
        }
        contentContainerStyle={styles.list}
      />

      {/* Modal simple */}
      <Modal visible={!!selectedNotification} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            {selectedNotification && (
              <>
                <Text style={styles.modalTitle}>{selectedNotification.titre}</Text>
                <Text style={styles.modalTime}>
                  {getRelativeTime(selectedNotification.created_at)}
                </Text>
                <Text style={styles.modalMessage}>
                  {selectedNotification.message}
                </Text>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedNotification(null)}
                >
                  <Text style={styles.closeButtonText}>Fermer</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  badge: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  badgeText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },

  list: { padding: 15 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  unread: {
    backgroundColor: '#f0f4ff',
    borderColor: '#c7d2fe',
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  title: { fontWeight: '700', fontSize: 15, color: '#1e2937', flex: 1 },
  time: { fontSize: 12, color: '#94a3b8' },
  message: { fontSize: 14, color: '#64748b', lineHeight: 20 },
  company: { fontSize: 13, color: '#3b82f6', marginTop: 6, fontWeight: '600' },
  university: { fontSize: 13, color: '#10b981', marginTop: 6, fontWeight: '600' },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#6366f1',
    marginTop: 6,
  },

  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 12, fontSize: 16, color: '#94a3b8' },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 380,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  modalTime: { color: '#94a3b8', marginBottom: 16 },
  modalMessage: { fontSize: 15, lineHeight: 22, color: '#334155' },
  closeButton: {
    marginTop: 20,
    backgroundColor: '#6366f1',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: { color: '#fff', fontWeight: '600' },
});