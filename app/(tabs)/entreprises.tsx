import Header from '@/components/Header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { API_URL } from '../(config)/config';

const { width } = Dimensions.get('window');

export default function EntreprisesScreen() {
  const router = useRouter();
  const [organismes, setOrganismes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchOrganismes();
  }, []);

  const fetchOrganismes = async () => {
    try {
      const response = await fetch(`${API_URL}/etudiants/entreprises/organismes`);
      const data = await response.json();
      if (data.success) {
        setOrganismes(data.data);
      }
    } catch (error) {
      console.error('Erreur chargement organismes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = organismes.filter(o => 
    o.nom.toLowerCase().includes(search.toLowerCase()) || 
    (o.sigle && o.sigle.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Header />
      
      <View style={styles.pageHeader}>
        <ThemedText style={styles.pageTitle}>Partenaires</ThemedText>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un partenaire..."
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.map((org) => (
          <TouchableOpacity 
            key={`${org.type}-${org.id}`} 
            style={styles.listCard} 
            activeOpacity={0.8}
            onPress={() => {
              if (org.type === 'entreprise') {
                router.push({ pathname: '/entreprise-details', params: { id: org.id } });
              } else {
                router.push({
                  pathname: '/organisme-offres',
                  params: { id: org.id, type: org.type, name: org.nom }
                });
              }
            }}
          >
            <View style={styles.logoBox}>
              {org.logo && org.logo.length > 5 ? (
                <Image 
                  source={{ uri: (org.logo.startsWith('http') || org.logo.startsWith('data:image')) ? org.logo : `${API_URL.replace('/api', '')}${org.logo.startsWith('/') ? '' : '/'}${org.logo}` }} 
                  style={styles.logo} 
                />
              ) : (
                <Ionicons name={org.type === 'entreprise' ? "business" : "school"} size={28} color="#6366f1" />
              )}
            </View>

            <View style={styles.infoBox}>
              <View style={styles.nameRow}>
                <ThemedText style={styles.orgName} numberOfLines={1}>{org.nom}</ThemedText>
                <View style={[styles.badge, { backgroundColor: org.type === 'entreprise' ? '#e0f2fe' : '#f5f3ff' }]}>
                  <ThemedText style={[styles.badgeText, { color: org.type === 'entreprise' ? '#0369a1' : '#6366f1' }]}>
                    {org.type === 'entreprise' ? 'ENT' : 'UNIV'}
                  </ThemedText>
                </View>
              </View>
              
              <ThemedText style={styles.orgDescription} numberOfLines={1}>
                {org.description || "Aucune description disponible pour cet organisme."}
              </ThemedText>

              <View style={styles.cardFooter}>
                <View style={styles.footerItem}>
                  <Ionicons name={org.type === 'entreprise' ? "business-outline" : "layers-outline"} size={12} color="#94a3b8" />
                  <ThemedText style={styles.footerText}>
                    {org.type === 'entreprise' ? 'Voir le profil détaillé' : 'Voir toutes les offres'}
                  </ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#cbd5e1" />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {organismes.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={60} color="#e2e8f0" />
            <ThemedText style={styles.emptyText}>Aucun partenaire disponible.</ThemedText>
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  pageHeader: { padding: 20, paddingTop: 10 },
  pageTitle: { fontSize: 26, fontWeight: '900', color: '#1e293b', marginBottom: 15 },
  
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },

  content: { padding: 20, paddingBottom: 120 },

  listCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },

  logoBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  logo: { width: '100%', height: '100%' },

  infoBox: { flex: 1 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orgName: { flex: 1, fontSize: 16, fontWeight: '800', color: '#1e293b', marginRight: 10 },
  
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 9, fontWeight: '900' },

  orgDescription: { fontSize: 13, color: '#94a3b8', fontWeight: '500', marginBottom: 10 },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f8fafc', paddingTop: 8 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 11, color: '#94a3b8', fontWeight: '700' },

  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#94a3b8', fontSize: 14, marginTop: 15, fontWeight: '600' }
});