import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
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
  statut?: string;
  is_closed?: boolean;
  has_applied?: boolean;
}

export default function OrganismeOffresScreen() {
  const router = useRouter();
  const { id, type, name } = useLocalSearchParams();

  const [offres, setOffres] = useState<Offre[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const isEntreprise = type === 'entreprise';

  const fetchOffres = async () => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/etudiants/entreprises/${id}/offres?type=${type}&etudiantId=1`);
      const data = await response.json();
      if (data.success) {
        setOffres(data.data);
      } else {
        setError('Impossible de charger les offres');
      }
    } catch (e) {
      setError('Erreur réseau');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchOffres(); }, [id, type]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchOffres();
  }, [id, type]);

  const getFileUri = (filename?: string) => {
    if (!filename) return null;
    const cleanPath = filename.startsWith('/') ? filename : `/uploads/${filename}`;
    return `${UPLOADS_BASE}${cleanPath}`;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const isRecent = (dateStr: string) => {
    const diff = (new Date().getTime() - new Date(dateStr).getTime()) / (1000 * 3600 * 24);
    return diff <= 7;
  };

  const stats = {
    total: offres.length,
    recent: offres.filter(o => isRecent(o.created_at)).length,
    domains: [...new Set(offres.map(o => o.domaine_nom))].filter(Boolean).length,
  };

  return (
    <ThemedView style={styles.container}>
      {/* ── Gradient Header ── */}
      <LinearGradient
        colors={isEntreprise ? ['#4f46e5', '#7c3aed'] : ['#0891b2', '#0e7490']}
        style={styles.header}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerOrg}>
          <View style={styles.orgIcon}>
            <Ionicons name={isEntreprise ? 'business' : 'school'} size={28} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.headerName} numberOfLines={2}>{name}</ThemedText>
            <View style={styles.typePill}>
              <ThemedText style={styles.typePillText}>
                {isEntreprise ? '🏢 Partenaire Entreprise' : '🎓 Université Partenaire'}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { value: stats.total, label: 'Offres', icon: 'briefcase-outline', color: '#fff' },
            { value: stats.recent, label: 'Récentes', icon: 'flash-outline', color: '#6ee7b7' },
            { value: stats.domains, label: 'Domaines', icon: 'grid-outline', color: '#fde68a' },
          ].map((s, i) => (
            <View key={i} style={[styles.statBox, i === 1 && styles.statBoxMid]}>
              <Ionicons name={s.icon as any} size={16} color={s.color} style={{ marginBottom: 4 }} />
              <ThemedText style={[styles.statVal, { color: s.color }]}>{s.value}</ThemedText>
              <ThemedText style={styles.statLbl}>{s.label}</ThemedText>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#6366f1" />
            <ThemedText style={styles.loaderText}>Chargement des offres…</ThemedText>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Ionicons name="wifi-outline" size={48} color="#e2e8f0" />
            <ThemedText style={styles.errorText}>{error}</ThemedText>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchOffres}>
              <ThemedText style={styles.retryText}>Réessayer</ThemedText>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Status banner */}
            <View style={[styles.statusBanner, { borderLeftColor: stats.total > 0 ? '#10b981' : '#f59e0b' }]}>
              <View style={[styles.statusDot, { backgroundColor: stats.total > 0 ? '#10b981' : '#f59e0b' }]} />
              <ThemedText style={styles.statusText}>
                {stats.total > 0
                  ? `${stats.total} offre${stats.total > 1 ? 's' : ''} disponible${stats.total > 1 ? 's' : ''}`
                  : 'En attente de publications'}
              </ThemedText>
            </View>

            {/* Section title */}
            {offres.length > 0 && (
              <ThemedText style={styles.sectionTitle}>Publications récentes</ThemedText>
            )}

            {offres.map((offre) => (
              <TouchableOpacity
                key={offre.id}
                style={[styles.card, offre.is_closed && styles.cardClosed]}
                onPress={() => router.push({ pathname: '/offre-details', params: { id: offre.id } })}
                activeOpacity={0.88}
              >
                {/* Status badge */}
                {offre.is_closed ? (
                  <View style={[styles.statusBadge, styles.closedBadge]}>
                    <ThemedText style={styles.closedBadgeText}>{offre.statut === 'Pourvue' ? 'POURVUE' : 'FERMÉ'}</ThemedText>
                  </View>
                ) : isRecent(offre.created_at) && (
                  <View style={styles.newBadge}>
                    <ThemedText style={styles.newBadgeText}>NOUVEAU</ThemedText>
                  </View>
                )}

                <View style={styles.cardHeader}>
                  <View style={[styles.cardIconBox, offre.is_closed && styles.cardIconBoxClosed]}>
                    <Ionicons name="briefcase-outline" size={20} color={offre.is_closed ? "#94a3b8" : "#6366f1"} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={[styles.cardTitle, offre.is_closed && styles.cardTitleClosed]} numberOfLines={2}>{offre.titre}</ThemedText>
                    {offre.domaine_nom && (
                      <View style={styles.domainTag}>
                        <Ionicons name="grid-outline" size={11} color={offre.is_closed ? "#94a3b8" : "#6366f1"} />
                        <ThemedText style={[styles.domainText, offre.is_closed && styles.domainTextClosed]}>{offre.domaine_nom}</ThemedText>
                      </View>
                    )}
                  </View>
                  <Ionicons name="bookmark-outline" size={20} color="#cbd5e1" />
                </View>

                <ThemedText numberOfLines={2} style={[styles.cardDesc, offre.is_closed && styles.cardDescClosed]}>{offre.description}</ThemedText>

                {getFileUri(offre.fichier) && (
                  <Image
                    source={{ uri: getFileUri(offre.fichier)! }}
                    style={styles.cardImage}
                    resizeMode="cover"
                  />
                )}

                <View style={styles.cardFooter}>
                  <View style={styles.dateRow}>
                    <Ionicons name="time-outline" size={13} color="#94a3b8" />
                    <ThemedText style={styles.dateText}>{formatDate(offre.created_at)}</ThemedText>
                  </View>
                  <View style={[styles.applyChip, offre.is_closed && styles.applyChipClosed, offre.has_applied && !offre.is_closed && styles.applyChipApplied]}>
                    <ThemedText style={[styles.applyText, offre.is_closed && styles.applyTextClosed, offre.has_applied && !offre.is_closed && styles.applyTextApplied]}>
                      {offre.is_closed ? (offre.statut === 'Pourvue' ? 'Pourvue' : 'Fermé') : offre.has_applied ? 'Déjà postulé' : 'Voir l\'offre'}
                    </ThemedText>
                    {!offre.is_closed && !offre.has_applied && <Ionicons name="arrow-forward" size={14} color="#6366f1" />}
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {offres.length === 0 && (
              <View style={styles.emptyBox}>
                <LinearGradient colors={['#f5f3ff', '#ede9fe']} style={styles.emptyIcon}>
                  <Ionicons name="file-tray-outline" size={40} color="#a5b4fc" />
                </LinearGradient>
                <ThemedText style={styles.emptyTitle}>Aucune offre pour le moment</ThemedText>
                <ThemedText style={styles.emptyDesc}>Revenez bientôt, de nouvelles opportunités seront publiées.</ThemedText>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },

  // Header
  header: {
    paddingTop: Platform.OS === 'ios' ? 58 : 44,
    paddingBottom: 28,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  circle1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.07)', top: -50, right: -40 },
  circle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.07)', bottom: -20, left: -20 },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
  headerOrg: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  orgIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  headerName: { fontSize: 18, fontWeight: '900', color: '#fff', lineHeight: 24 },
  typePill: { backgroundColor: 'rgba(255,255,255,0.18)', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, marginTop: 5 },
  typePillText: { fontSize: 11, color: '#fff', fontWeight: '700' },

  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 18, padding: 16 },
  statBox: { flex: 1, alignItems: 'center' },
  statBoxMid: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  statVal: { fontSize: 22, fontWeight: '900', color: '#fff' },
  statLbl: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '700', textTransform: 'uppercase', marginTop: 2 },

  content: { padding: 16, paddingBottom: 40 },

  loaderBox: { alignItems: 'center', marginTop: 60 },
  loaderText: { color: '#94a3b8', marginTop: 14, fontSize: 14 },

  errorBox: { alignItems: 'center', marginTop: 60 },
  errorText: { color: '#94a3b8', fontSize: 14, marginTop: 12, fontWeight: '600' },
  retryBtn: { marginTop: 16, backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  retryText: { color: '#fff', fontWeight: '700' },

  statusBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14,
    padding: 14, marginBottom: 18,
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  statusText: { fontSize: 13, color: '#475569', fontWeight: '700' },

  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#1e293b', marginBottom: 14 },

  card: {
    backgroundColor: '#fff', borderRadius: 22,
    padding: 18, marginBottom: 14,
    shadowColor: '#4f46e5', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    overflow: 'hidden',
  },
  cardClosed: {
    opacity: 0.7,
    backgroundColor: '#f8fafc',
  },
  statusBadge: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 12 },
  closedBadge: { backgroundColor: '#ef4444' },
  closedBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  newBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#10b981', paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 12 },
  newBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },

  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  cardIconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardIconBoxClosed: { backgroundColor: '#e2e8f0' },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#1e293b', lineHeight: 20, flex: 1 },
  cardTitleClosed: { color: '#94a3b8' },
  domainTag: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  domainText: { fontSize: 11, color: '#6366f1', fontWeight: '700', marginLeft: 4 },
  domainTextClosed: { color: '#94a3b8' },

  cardDesc: { fontSize: 13, color: '#64748b', lineHeight: 19, marginBottom: 14 },
  cardDescClosed: { color: '#94a3b8' },
  cardImage: { width: '100%', height: 150, borderRadius: 14, marginBottom: 14 },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
  applyChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 5 },
  applyChipClosed: { backgroundColor: '#e2e8f0' },
  applyChipApplied: { backgroundColor: '#dcfce7' },
  applyText: { fontSize: 13, color: '#6366f1', fontWeight: '800' },
  applyTextClosed: { color: '#94a3b8' },
  applyTextApplied: { color: '#16a34a' },

  emptyBox: { alignItems: 'center', paddingTop: 50, paddingHorizontal: 30 },
  emptyIcon: { width: 90, height: 90, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: '#1e293b', textAlign: 'center', marginBottom: 8 },
  emptyDesc: { fontSize: 13, color: '#94a3b8', textAlign: 'center', lineHeight: 20 },
});
