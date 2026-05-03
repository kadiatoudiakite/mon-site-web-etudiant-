import React, { useState, useEffect, useCallback } from 'react';
import { 
  ScrollView, 
  View, 
  StyleSheet, 
  ActivityIndicator, 
  RefreshControl,
  Dimensions,
  TouchableOpacity
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import Header from '@/components/Header';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';

const { width } = Dimensions.get('window');

const STATUS_COLORS: any = {
  'Acceptée': '#10b981',
  'Refusée': '#ef4444',
  'Vue': '#6366f1',
  'En attente': '#f59e0b',
  'default': '#94a3b8'
};

export default function StatutScreen() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const response = await fetch(`${API_URL}/etudiants/status/summary/1`); // ID 1 simulé
      const result = await response.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error('Erreur status data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </ThemedView>
    );
  }

  const stats = data?.stats || { total: 0, en_attente: 0, acceptes: 0, refuses: 0 };
  const candidatures = data?.candidatures || [];
  const stageActuel = data?.stageActuel;

  return (
    <ThemedView style={styles.container}>
      <Header />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />
        }
      >
        <View style={styles.headerSection}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <ThemedText style={styles.pageTitle}>Tableau de bord</ThemedText>
              <ThemedText style={styles.pageSub}>Suivi en temps réel de vos candidatures</ThemedText>
            </View>
            {stats.recent > 0 && (
              <View style={styles.recentBadge}>
                <Ionicons name="flash" size={12} color="#f59e0b" />
                <ThemedText style={styles.recentBadgeText}>{stats.recent} nouvelles</ThemedText>
              </View>
            )}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#f5f3ff' }]}>
            <View style={[styles.iconCircle, { backgroundColor: '#ddd6fe' }]}>
              <Ionicons name="document-text" size={20} color="#6366f1" />
            </View>
            <ThemedText style={styles.statValue}>{stats.total}</ThemedText>
            <ThemedText style={styles.statLabel}>Total</ThemedText>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#fff7ed' }]}>
            <View style={[styles.iconCircle, { backgroundColor: '#ffedd5' }]}>
              <Ionicons name="time" size={20} color="#f59e0b" />
            </View>
            <ThemedText style={styles.statValue}>{stats.en_attente}</ThemedText>
            <ThemedText style={styles.statLabel}>En attente</ThemedText>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#f0fdf4' }]}>
            <View style={[styles.iconCircle, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            </View>
            <ThemedText style={styles.statValue}>{stats.acceptes}</ThemedText>
            <ThemedText style={styles.statLabel}>Acceptés</ThemedText>
          </View>
        </View>

        {/* Engagement Analytics */}
        <View style={styles.engagementGrid}>
           <View style={styles.engagementCard}>
              <Ionicons name="heart" size={16} color="#ef4444" />
              <ThemedText style={styles.engagementValue}>{stats.interactions?.likes || 0}</ThemedText>
              <ThemedText style={styles.engagementLabel}>Likes</ThemedText>
           </View>
           <View style={styles.engagementCard}>
              <Ionicons name="chatbubble-ellipses" size={16} color="#6366f1" />
              <ThemedText style={styles.engagementValue}>{stats.interactions?.commentaires || 0}</ThemedText>
              <ThemedText style={styles.engagementLabel}>Commentaires</ThemedText>
           </View>
        </View>

        {/* Visual Analysis (Bar Chart Custom) */}
        <View style={styles.analysisSection}>
          <ThemedText style={styles.sectionTitle}>Analyse d'impact</ThemedText>
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <ThemedText style={styles.chartTitle}>Répartition des réponses</ThemedText>
              <ThemedText style={styles.chartPercent}>
                {stats.total > 0 ? Math.round((stats.acceptes / stats.total) * 100) : 0}% Succès
              </ThemedText>
            </View>
            
            <View style={styles.progressBarBg}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { 
                    width: `${stats.total > 0 ? (stats.acceptes / stats.total) * 100 : 0}%`,
                    backgroundColor: '#10b981'
                  }
                ]} 
              />
              <View 
                style={[
                  styles.progressBarFill, 
                  { 
                    left: `${stats.total > 0 ? (stats.acceptes / stats.total) * 100 : 0}%`,
                    width: `${stats.total > 0 ? (stats.en_attente / stats.total) * 100 : 0}%`,
                    backgroundColor: '#f59e0b'
                  }
                ]} 
              />
            </View>

            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#10b981' }]} />
                <ThemedText style={styles.legendText}>Accepté</ThemedText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#f59e0b' }]} />
                <ThemedText style={styles.legendText}>En attente</ThemedText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#ef4444' }]} />
                <ThemedText style={styles.legendText}>Refusé</ThemedText>
              </View>
            </View>
          </View>
        </View>

        {/* Stage Actuel (Affiché uniquement si une candidature est Acceptée) */}
        {stageActuel && (
          <View style={styles.activeStageCard}>
            <View style={styles.activeHeader}>
              <Ionicons name="briefcase" size={18} color="#fff" />
              <ThemedText style={styles.activeLabel}>STAGE EN COURS</ThemedText>
            </View>
            <ThemedText style={styles.activeTitle}>{stageActuel.offre_titre}</ThemedText>
            <ThemedText style={styles.activeCompany}>{stageActuel.entreprise_nom || stageActuel.universite_nom || 'Organisme non spécifié'}</ThemedText>
            
            <View style={styles.activeFooter}>
              <View>
                <ThemedText style={styles.activeDate}>
                  {stageActuel.date_debut ? `Début: ${new Date(stageActuel.date_debut).toLocaleDateString('fr-FR')}` : 'Date non définie'}
                </ThemedText>
                {stageActuel.duree && (
                  <ThemedText style={[styles.activeDate, { marginTop: 2, opacity: 0.8 }]}>
                    Durée: {stageActuel.duree}
                  </ThemedText>
                )}
              </View>
              <TouchableOpacity style={styles.viewDocBtn}>
                <ThemedText style={styles.viewDocText}>Détails stage</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Applications List */}
        <View style={styles.listSection}>
          <ThemedText style={styles.sectionTitle}>Historique des candidatures</ThemedText>
          {candidatures.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={50} color="#cbd5e1" />
              <ThemedText style={styles.emptyText}>Aucune candidature trouvée</ThemedText>
            </View>
          ) : (
            candidatures.map((cand: any) => (
              <View key={cand.id} style={styles.candidatureCard}>
                <View style={styles.candHeader}>
                  <ThemedText style={styles.candTitle} numberOfLines={1}>{cand.offre_titre}</ThemedText>
                  <View style={[styles.statusBadge, { backgroundColor: (STATUS_COLORS[cand.statut] || STATUS_COLORS.default) + '15' }]}>
                    <ThemedText style={[styles.statusText, { color: STATUS_COLORS[cand.statut] || STATUS_COLORS.default }]}>
                      {cand.statut}
                    </ThemedText>
                  </View>
                </View>
                
                <ThemedText style={styles.candOrg}>{cand.entreprise_nom || cand.universite_nom}</ThemedText>
                
                <View style={styles.docsContainer}>
                  {cand.cv_fichier && (
                    <View style={styles.docBadge}>
                      <Ionicons name="document-attach-outline" size={12} color="#6366f1" />
                      <ThemedText style={styles.docBadgeText}>CV</ThemedText>
                    </View>
                  )}
                  {cand.autre_fichier && (
                    <View style={styles.docBadge}>
                      <Ionicons name="add-circle-outline" size={12} color="#10b981" />
                      <ThemedText style={styles.docBadgeText}>Lettre/Autre</ThemedText>
                    </View>
                  )}
                </View>
                
                <View style={styles.candFooter}>
                  <View style={styles.dateBox}>
                    <Ionicons name="calendar-outline" size={12} color="#94a3b8" />
                    <ThemedText style={styles.candDate}>
                      {new Date(cand.date_candidature).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </ThemedText>
                  </View>
                  <TouchableOpacity>
                    <ThemedText style={styles.detailsLink}>Voir détails</ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 40 },
  
  headerSection: { padding: 20, paddingTop: 10 },
  pageTitle: { fontSize: 26, fontWeight: '900', color: '#1e293b' },
  pageSub: { fontSize: 13, color: '#64748b', fontWeight: '600', marginTop: 4 },
  recentBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff7ed', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: '#ffedd5' },
  recentBadgeText: { fontSize: 11, fontWeight: '800', color: '#f59e0b' },

  statsGrid: { flexDirection: 'row', paddingHorizontal: 20, gap: 12, marginBottom: 25 },
  statCard: { flex: 1, padding: 16, borderRadius: 20, alignItems: 'center', elevation: 1 },
  iconCircle: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statValue: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  statLabel: { fontSize: 10, fontWeight: '700', color: '#64748b', textTransform: 'uppercase' },

  engagementGrid: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 25 },
  engagementCard: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#f1f5f9' },
  engagementValue: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  engagementLabel: { fontSize: 11, fontWeight: '600', color: '#64748b' },

  analysisSection: { paddingHorizontal: 20, marginBottom: 25 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 15 },
  chartContainer: { backgroundColor: '#fff', borderRadius: 24, padding: 20, elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  chartTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  chartPercent: { fontSize: 14, fontWeight: '900', color: '#10b981' },
  progressBarBg: { height: 12, backgroundColor: '#f1f5f9', borderRadius: 6, overflow: 'hidden', flexDirection: 'row' },
  progressBarFill: { height: '100%', position: 'absolute' },
  chartLegend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: '600', color: '#64748b' },

  activeStageCard: { marginHorizontal: 20, backgroundColor: '#6366f1', borderRadius: 24, padding: 20, marginBottom: 25, elevation: 4 },
  activeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  activeLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  activeTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginBottom: 4 },
  activeCompany: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600', marginBottom: 15 },
  activeFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 15 },
  activeDate: { color: '#fff', fontSize: 11, fontWeight: '600' },
  viewDocBtn: { backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  viewDocText: { color: '#6366f1', fontSize: 11, fontWeight: '800' },

  listSection: { paddingHorizontal: 20 },
  candidatureCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 12, elevation: 1, borderWidth: 1, borderColor: '#f1f5f9' },
  candHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  candTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: '#1e293b', marginRight: 10 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '900' },
  candOrg: { fontSize: 13, color: '#64748b', fontWeight: '600', marginBottom: 12 },
  
  docsContainer: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  docBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f1f5f9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  docBadgeText: { fontSize: 10, fontWeight: '700', color: '#475569' },

  candFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f8fafc', paddingTop: 10 },
  dateBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  candDate: { fontSize: 11, color: '#94a3b8', fontWeight: '600' },
  detailsLink: { fontSize: 11, color: '#6366f1', fontWeight: '800' },

  emptyContainer: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#94a3b8', fontSize: 14, fontWeight: '600', marginTop: 10 }
});
