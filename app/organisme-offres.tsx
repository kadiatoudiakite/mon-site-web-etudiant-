import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';

const { width } = Dimensions.get('window');
const UPLOADS_BASE = API_URL.replace('/api', '');

// ✅ Typage propre
interface Offre {
  id: number;
  titre: string;
  description: string;
  duree?: string;
  fichier?: string;
  domaine_nom?: string;
  id_entreprise?: number;
  id_universite?: number;
  created_at: string;
}

export default function OrganismeOffresScreen() {
  const router = useRouter();
  const { id, type, name } = useLocalSearchParams();

  const [offres, setOffres] = useState<Offre[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // ================= FETCH =================
  const fetchOffres = async () => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/etudiants/entreprises/${id}/offres?type=${type}`);
      const data = await response.json();

      if (data.success) {
        setOffres(data.data);
      } else {
        setError("Impossible de charger les offres");
      }
    } catch (e) {
      console.error(e);
      setError("Erreur réseau");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOffres();
  }, [id, type]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOffres();
  }, [id, type]);

  const getFileUri = (filename?: string) => {
    if (!filename) return null;
    const cleanPath = filename.startsWith('/') ? filename : `/uploads/${filename}`;
    return `${UPLOADS_BASE}${cleanPath}`;
  };

  // ================= ANALYSE =================
  const stats = {
    total: offres.length,
    recent: offres.filter(o => {
        const date = new Date(o.created_at);
        const diff = (new Date().getTime() - date.getTime()) / (1000 * 3600 * 24);
        return diff <= 7; // Offres de moins de 7 jours
    }).length,
    domains: [...new Set(offres.map(o => o.domaine_nom))].filter(Boolean).length
  };

  return (
    <ThemedView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#1e293b" />
        </TouchableOpacity>
        <View>
          <ThemedText style={styles.headerTitle}>{name}</ThemedText>
          <ThemedText style={styles.headerSub}>
            {type === 'entreprise' ? 'Partenaire Entreprise' : 'Université Partenaire'}
          </ThemedText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 50 }} />
        ) : (
          <>
            {/* SECTION ANALYSE */}
            <View style={styles.analysisCard}>
                <ThemedText style={styles.analysisTitle}>Aperçu de l'activité</ThemedText>
                <View style={styles.statsGrid}>
                    <View style={styles.statItem}>
                        <ThemedText style={styles.statValue}>{stats.total}</ThemedText>
                        <ThemedText style={styles.statLabel}>Offres totales</ThemedText>
                    </View>
                    <View style={[styles.statItem, styles.statBorder]}>
                        <ThemedText style={[styles.statValue, { color: '#10b981' }]}>{stats.recent}</ThemedText>
                        <ThemedText style={styles.statLabel}>Cette semaine</ThemedText>
                    </View>
                    <View style={styles.statItem}>
                        <ThemedText style={styles.statValue}>{stats.domains}</ThemedText>
                        <ThemedText style={styles.statLabel}>Domaines</ThemedText>
                    </View>
                </View>
                <View style={styles.statusBox}>
                    <View style={[styles.statusDot, { backgroundColor: stats.total > 0 ? '#10b981' : '#f59e0b' }]} />
                    <ThemedText style={styles.statusText}>
                        {stats.total > 0 ? 'Actif sur la plateforme' : 'En attente de publications'}
                    </ThemedText>
                </View>
            </View>

            <ThemedText style={styles.sectionTitle}>Toutes les publications</ThemedText>

            {offres.map((offre) => (
              <TouchableOpacity
                key={offre.id}
                style={styles.card}
                onPress={() => router.push({ pathname: '/offre-details', params: { id: offre.id } })}
              >
                <View style={styles.cardHeader}>
                  <ThemedText style={styles.title}>{offre.titre}</ThemedText>
                  <Ionicons name="bookmark-outline" size={20} color="#cbd5e1" />
                </View>

                <ThemedText numberOfLines={2} style={styles.desc}>{offre.description}</ThemedText>

                {getFileUri(offre.fichier) && (
                  <Image
                    source={{ uri: getFileUri(offre.fichier)! }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                )}

                <View style={styles.footer}>
                  <View style={styles.footerTag}>
                     <Ionicons name="business" size={14} color="#6366f1" />
                     <ThemedText style={styles.domain}>{offre.domaine_nom || 'Général'}</ThemedText>
                  </View>
                  <ThemedText style={styles.apply}>Postuler →</ThemedText>
                </View>
              </TouchableOpacity>
            ))}

            {offres.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="file-tray-outline" size={60} color="#e2e8f0" />
                <ThemedText style={styles.emptyText}>Aucune offre disponible pour le moment.</ThemedText>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff' },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  headerSub: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },

  content: { padding: 20 },

  // Analyse Styles
  analysisCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 25, shadowColor: '#6366f1', shadowOpacity: 0.05, shadowRadius: 20, elevation: 5, borderWidth: 1, borderColor: '#f1f5f9' },
  analysisTitle: { fontSize: 15, fontWeight: '800', color: '#1e293b', marginBottom: 15 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  statItem: { flex: 1, alignItems: 'center' },
  statBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#f1f5f9' },
  statValue: { fontSize: 20, fontWeight: '900', color: '#6366f1' },
  statLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginTop: 4 },
  statusBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', padding: 10, borderRadius: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  statusText: { fontSize: 12, color: '#64748b', fontWeight: '600' },

  sectionTitle: { fontSize: 19, fontWeight: '900', color: '#1e293b', marginBottom: 15 },

  card: { backgroundColor: '#fff', padding: 18, borderRadius: 24, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 15, elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { flex: 1, fontSize: 16, fontWeight: '800', color: '#1e293b', marginRight: 10 },
  desc: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 12 },
  image: { width: '100%', height: 160, borderRadius: 16, marginBottom: 15 },

  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f8fafc', paddingTop: 12 },
  footerTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f3ff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  domain: { fontSize: 12, color: '#6366f1', fontWeight: '700', marginLeft: 6 },
  apply: { fontSize: 14, fontWeight: '800', color: '#6366f1' },

  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#94a3b8', fontSize: 14, marginTop: 15, fontWeight: '600' }
});
