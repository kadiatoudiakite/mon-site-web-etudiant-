import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';

const { width } = Dimensions.get('window');

export default function EntrepriseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [entreprise, setEntreprise] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchEntreprise(); }, []);

  const fetchEntreprise = async () => {
    try {
      const response = await fetch(`${API_URL}/etudiants/entreprises`);
      const data = await response.json();
      if (data.success) {
        const targetId = Array.isArray(id) ? id[0] : id;
        setEntreprise(data.data.find((e: any) => e.id.toString() === targetId));
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les détails');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <ThemedView style={styles.centered}>
      <LinearGradient colors={['#f5f3ff', '#ede9fe']} style={styles.loadingCircle}>
        <ActivityIndicator size="large" color="#6366f1" />
      </LinearGradient>
      <ThemedText style={styles.loadingText}>Chargement…</ThemedText>
    </ThemedView>
  );

  if (!entreprise) return (
    <ThemedView style={styles.centered}>
      <LinearGradient colors={['#fff1f2', '#ffe4e6']} style={styles.loadingCircle}>
        <Ionicons name="business-outline" size={32} color="#f43f5e" />
      </LinearGradient>
      <ThemedText style={styles.loadingText}>Entreprise non trouvée</ThemedText>
      <TouchableOpacity style={styles.backTextBtn} onPress={() => router.back()}>
        <ThemedText style={styles.backTextBtnLabel}>← Retour</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );

  const initials = entreprise.nom?.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase();

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero ── */}
        <LinearGradient colors={['#4f46e5', '#7c3aed', '#a855f7']} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />

          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>

          {/* Logo */}
          <View style={styles.logoWrapper}>
            {entreprise.logo && entreprise.logo.length > 5 ? (
              <Image 
                source={{ uri: (entreprise.logo.startsWith('http') || entreprise.logo.startsWith('data:image')) ? entreprise.logo : `${API_URL.replace('/api', '')}${entreprise.logo.startsWith('/') ? '' : '/'}${entreprise.logo}` }} 
                style={styles.logo} 
                resizeMode="contain" 
              />
            ) : (
              <LinearGradient colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.15)']} style={styles.logoFallback}>
                <ThemedText style={styles.logoInitials}>{initials || '?'}</ThemedText>
              </LinearGradient>
            )}
          </View>

          <ThemedText style={styles.heroName}>{entreprise.nom}</ThemedText>
          {entreprise.sigle && <ThemedText style={styles.heroSigle}>{entreprise.sigle}</ThemedText>}

          {/* Domain badge */}
          {entreprise.domaine_nom && (
            <View style={styles.heroDomainBadge}>
              <Ionicons name="grid-outline" size={12} color="#fff" style={{ marginRight: 5 }} />
              <ThemedText style={styles.heroDomainText}>{entreprise.domaine_nom}</ThemedText>
            </View>
          )}
        </LinearGradient>

        {/* ── Content ── */}
        <View style={styles.content}>

          {/* Quick stats row */}
          <View style={styles.statsRow}>
            {[
              { icon: 'location', label: 'Localisation', value: entreprise.commune || 'N/A', color: '#f97316' },
              { icon: 'people', label: 'Secteur', value: entreprise.domaine_nom || 'Divers', color: '#6366f1' },
            ].map((s, i) => (
              <View key={i} style={[styles.statCard, i === 0 && { marginRight: 8 }]}>
                <LinearGradient colors={i === 0 ? ['#fff7ed', '#fed7aa'] : ['#f5f3ff', '#ede9fe']} style={styles.statCardIcon}>
                  <Ionicons name={s.icon as any} size={18} color={s.color} />
                </LinearGradient>
                <ThemedText style={styles.statCardLabel}>{s.label}</ThemedText>
                <ThemedText style={[styles.statCardVal, { color: s.color }]} numberOfLines={1}>{s.value}</ThemedText>
              </View>
            ))}
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionAccent} />
              <ThemedText style={styles.sectionTitle}>À propos</ThemedText>
            </View>
            <ThemedText style={styles.description}>
              {entreprise.description || "Aucune description disponible pour cette entreprise."}
            </ThemedText>
          </View>

          {/* Contact section */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.sectionAccent, { backgroundColor: '#10b981' }]} />
              <ThemedText style={styles.sectionTitle}>Contact & Localisation</ThemedText>
            </View>

            <View style={styles.contactGrid}>
              {/* Localisation */}
              {(entreprise.commune || entreprise.quartier) && (
                <View style={styles.contactChip}>
                  <LinearGradient colors={['#fff7ed', '#fed7aa']} style={styles.contactChipIcon}>
                    <Ionicons name="location" size={18} color="#f97316" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.contactChipLabel}>Adresse</ThemedText>
                    <ThemedText style={styles.contactChipVal}>
                      {[entreprise.commune, entreprise.quartier].filter(Boolean).join(', ')}
                    </ThemedText>
                  </View>
                </View>
              )}

              {/* Email */}
              {entreprise.email && (
                <TouchableOpacity
                  style={styles.contactChip}
                  onPress={() => Linking.openURL(`mailto:${entreprise.email}`)}
                  activeOpacity={0.8}
                >
                  <LinearGradient colors={['#eff6ff', '#bfdbfe']} style={styles.contactChipIcon}>
                    <Ionicons name="mail" size={18} color="#3b82f6" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.contactChipLabel}>Email</ThemedText>
                    <ThemedText style={[styles.contactChipVal, { color: '#3b82f6' }]}>{entreprise.email}</ThemedText>
                  </View>
                  <Ionicons name="open-outline" size={16} color="#94a3b8" />
                </TouchableOpacity>
              )}

              {/* Téléphone */}
              {entreprise.telephone && (
                <TouchableOpacity
                  style={styles.contactChip}
                  onPress={() => Linking.openURL(`tel:${entreprise.telephone}`)}
                  activeOpacity={0.8}
                >
                  <LinearGradient colors={['#f0fdf4', '#bbf7d0']} style={styles.contactChipIcon}>
                    <Ionicons name="call" size={18} color="#10b981" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.contactChipLabel}>Téléphone</ThemedText>
                    <ThemedText style={[styles.contactChipVal, { color: '#10b981' }]}>{entreprise.telephone}</ThemedText>
                  </View>
                  <Ionicons name="open-outline" size={16} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={styles.ctaBtn}
            activeOpacity={0.88}
            onPress={() => router.push({
              pathname: '/organisme-offres',
              params: { id: entreprise.id, type: 'entreprise', name: entreprise.nom },
            })}
          >
            <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.ctaBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="briefcase-outline" size={20} color="#fff" style={{ marginRight: 10 }} />
              <ThemedText style={styles.ctaBtnText}>Voir les offres de stage</ThemedText>
              <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 24 }} />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc', gap: 12 },
  loadingCircle: { width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  backTextBtn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 10 },
  backTextBtnLabel: { color: '#6366f1', fontWeight: '700', fontSize: 15 },

  // Hero
  hero: {
    paddingTop: Platform.OS === 'ios' ? 58 : 44,
    paddingBottom: 40,
    paddingHorizontal: 24,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroCircle1: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.07)', top: -70, right: -60 },
  heroCircle2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.07)', bottom: -30, left: -40 },
  backBtn: {
    alignSelf: 'flex-start', width: 40, height: 40,
    borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  logoWrapper: { marginBottom: 16 },
  logo: { width: 90, height: 90, borderRadius: 24, backgroundColor: '#fff' },
  logoFallback: { width: 90, height: 90, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
  logoInitials: { color: '#fff', fontSize: 30, fontWeight: '900' },
  heroName: { fontSize: 24, fontWeight: '900', color: '#fff', textAlign: 'center', lineHeight: 30 },
  heroSigle: { fontSize: 15, color: 'rgba(255,255,255,0.78)', fontWeight: '700', marginTop: 4 },
  heroDomainBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  heroDomainText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  // Content
  content: { padding: 16 },

  statsRow: { flexDirection: 'row', marginBottom: 16, marginTop: -4 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 16, shadowColor: '#4f46e5', shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
  statCardIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statCardLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  statCardVal: { fontSize: 14, fontWeight: '800', color: '#1e293b' },

  section: { marginBottom: 20 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  sectionAccent: { width: 4, height: 20, borderRadius: 2, backgroundColor: '#6366f1', marginRight: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: '#1e293b' },
  description: { fontSize: 15, color: '#475569', lineHeight: 26, backgroundColor: '#fff', borderRadius: 16, padding: 16 },

  contactGrid: { gap: 10 },
  contactChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#f1f5f9',
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 8, elevation: 1,
  },
  contactChipIcon: { width: 42, height: 42, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  contactChipLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: 2 },
  contactChipVal: { fontSize: 14, color: '#1e293b', fontWeight: '700' },

  ctaBtn: { height: 60, borderRadius: 20, overflow: 'hidden', marginTop: 10 },
  ctaBtnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  ctaBtnText: { color: '#fff', fontSize: 16, fontWeight: '900' },
});
