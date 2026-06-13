import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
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
const UPLOADS_BASE = API_URL.replace('/api', '');

export default function OffreDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [offre, setOffre] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchOffreDetails(); }, []);

  const fetchOffreDetails = async () => {
    try {
      const response = await fetch(`${API_URL}/etudiants/offres`);
      const data = await response.json();
      if (data.success) {
        setOffre(data.data.find((o: any) => o.id == id));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getFileUri = (filename: string) => {
    if (!filename) return null;
    if (filename.startsWith('http') || filename.startsWith('data:image')) return filename;
    const cleanPath = filename.startsWith('/') ? filename : `/uploads/${filename}`;
    return `${UPLOADS_BASE}${cleanPath}`;
  };

  const isImage = (filename: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(filename);

  const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : null;

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <LinearGradient colors={['#f5f3ff', '#ede9fe']} style={styles.loadingCircle}>
          <ActivityIndicator size="large" color="#6366f1" />
        </LinearGradient>
        <ThemedText style={styles.loadingText}>Chargement…</ThemedText>
      </ThemedView>
    );
  }

  if (!offre) return null;

  const orgName = offre.entreprise_nom || offre.universite_nom;
  const isEntreprise = !!offre.id_entreprise;

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero Banner ── */}
        <View style={styles.heroBanner}>
          {offre.fichier && isImage(offre.fichier) ? (
            <Image source={{ uri: getFileUri(offre.fichier)! }} style={styles.heroBannerImage} />
          ) : (
            <LinearGradient colors={['#4f46e5', '#7c3aed', '#a855f7']} style={styles.heroBannerPlaceholder}>
              <View style={styles.heroCircle1} />
              <View style={styles.heroCircle2} />
              <View style={styles.heroBriefcaseIcon}>
                <Ionicons name="briefcase" size={50} color="rgba(255,255,255,0.9)" />
              </View>
              <ThemedText style={styles.heroPlaceholderText}>Offre de Stage</ThemedText>
            </LinearGradient>
          )}
          {/* Gradient overlay at bottom */}
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.35)']} style={styles.heroOverlay} />

          {/* Back button */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#1e293b" />
          </TouchableOpacity>
        </View>

        {/* ── Content card ── */}
        <View style={styles.contentCard}>

          {/* Meta row */}
          <View style={styles.metaRow}>
            {offre.domaine_nom && (
              <View style={styles.domainBadge}>
                <Ionicons name="grid-outline" size={11} color="#6366f1" />
                <ThemedText style={styles.domainBadgeText}>{offre.domaine_nom}</ThemedText>
              </View>
            )}
            <View style={styles.dateBadge}>
              <Ionicons name="time-outline" size={11} color="#94a3b8" />
              <ThemedText style={styles.dateBadgeText}>{formatDate(offre.created_at)}</ThemedText>
            </View>
          </View>

          {/* Title */}
          <ThemedText style={styles.title}>{offre.titre}</ThemedText>

          {/* Organisation card */}
          <TouchableOpacity
            style={styles.orgCard}
            activeOpacity={0.85}
            onPress={() => router.push({
              pathname: '/organisme-offres',
              params: { id: offre.id_entreprise || offre.id_universite, type: isEntreprise ? 'entreprise' : 'universite', name: orgName },
            })}
          >
            {(offre.entreprise_logo || offre.universite_logo) ? (
              <Image 
                source={{ uri: getFileUri(offre.entreprise_logo || offre.universite_logo)! }} 
                style={{ width: 46, height: 46, borderRadius: 14, marginRight: 12 }} 
                resizeMode="cover"
              />
            ) : (
              <LinearGradient colors={isEntreprise ? ['#ede9fe', '#ddd6fe'] : ['#e0f2fe', '#bae6fd']} style={styles.orgIconBox}>
                <Ionicons name={isEntreprise ? 'business' : 'school'} size={22} color={isEntreprise ? '#6366f1' : '#0891b2'} />
              </LinearGradient>
            )}
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.orgName}>{orgName}</ThemedText>
              <ThemedText style={styles.orgType}>{isEntreprise ? 'Entreprise partenaire' : 'Université partenaire'}</ThemedText>
            </View>
            <View style={styles.orgLinkBtn}>
              <ThemedText style={styles.orgLinkText}>Voir profil</ThemedText>
              <Ionicons name="chevron-forward" size={14} color="#6366f1" />
            </View>
          </TouchableOpacity>

          {/* Quick info grid */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCell}>
              <LinearGradient colors={['#f5f3ff', '#ede9fe']} style={styles.infoCellIcon}>
                <Ionicons name="time-outline" size={15 } color="#6366f1" />
              </LinearGradient>
              <ThemedText style={styles.infoCellLabel}>Durée</ThemedText>
              <ThemedText style={styles.infoCellVal}>{offre.duree || 'Non précisée'}</ThemedText>
            </View>
            <View style={styles.infoCell}>
              <LinearGradient colors={['#f0fdf4', '#dcfce7']} style={styles.infoCellIcon}>
                <Ionicons name="play-outline" size={20} color="#10b981" />
              </LinearGradient>
              <ThemedText style={styles.infoCellLabel}>Début</ThemedText>
              <ThemedText style={styles.infoCellVal}>
                {formatDate(offre.date_debut) || 'Dès que possible'}
              </ThemedText>
            </View>
            <View style={styles.infoCell}>
              <LinearGradient colors={['#fff1f2', '#ffe4e6']} style={styles.infoCellIcon}>
                <Ionicons name="stop-outline" size={20} color="#f43f5e" />
              </LinearGradient>
              <ThemedText style={styles.infoCellLabel}>Fin (Limite)</ThemedText>
              <ThemedText style={styles.infoCellVal}>
                {formatDate(offre.date_fin) || 'Non précisée'}
              </ThemedText>
            </View>
         
          </View>

          {/* Description section */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionAccent} />
              <ThemedText style={styles.sectionTitle}>À propos du stage</ThemedText>
            </View>
            <ThemedText style={styles.descText}>{offre.description}</ThemedText>
          </View>

          {/* PDF attachment */}
          {offre.fichier && !isImage(offre.fichier) && (
            <TouchableOpacity
              style={styles.attachCard}
              onPress={() => Linking.openURL(getFileUri(offre.fichier)!)}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#fff1f2', '#ffe4e6']} style={styles.attachIcon}>
                <Ionicons name="document-text" size={24} color="#f43f5e" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.attachTitle}>Document joint</ThemedText>
                <ThemedText style={styles.attachSub}>Appuyez pour ouvrir le PDF</ThemedText>
              </View>
              <View style={styles.downloadBtn}>
                <Ionicons name="download-outline" size={18} color="#6366f1" />
              </View>
            </TouchableOpacity>
          )}

          {/* Spacer for footer */}
          <View style={{ height: 20 }} />
        </View>
      </ScrollView>

      {/* ── Footer CTA ── */}
      <View style={styles.footer}>
        <View style={styles.footerInner}>
          <View>
            <ThemedText style={styles.footerOffreLabel}>Offre sélectionnée</ThemedText>
            <ThemedText style={styles.footerOfreTitre} numberOfLines={1}>{offre.titre}</ThemedText>
          </View>
          <TouchableOpacity
            style={styles.applyBtn}
            onPress={() => router.push({ pathname: '/postuler', params: { offreId: offre.id, titre: offre.titre } })}
          >
            <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.applyBtnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <ThemedText style={styles.applyBtnText}>Postuler</ThemedText>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  loadingCircle: { width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#94a3b8', marginTop: 14, fontSize: 14, fontWeight: '600' },

  // Hero
  heroBanner: { width, height: 280, position: 'relative' },
  heroBannerImage: { width: '100%', height: '100%' },
  heroBannerPlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  heroCircle1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.08)', top: -50, right: -40 },
  heroCircle2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.06)', bottom: -30, left: -30 },
  heroBriefcaseIcon: { width: 90, height: 90, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  heroPlaceholderText: { color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '700' },
  heroOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
  backBtn: {
    position: 'absolute', top: Platform.OS === 'ios' ? 54 : 40, left: 18,
    width: 44, height: 44, borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.92)',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },

  // Content
  contentCard: {
    backgroundColor: '#fff',
    marginTop: -28,
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    padding: 24,
    flex: 1,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4,
  },

  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  domainBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f3ff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 4 },
  domainBadgeText: { fontSize: 11, color: '#6366f1', fontWeight: '800', textTransform: 'uppercase' },
  dateBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateBadgeText: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },

  title: { fontSize: 22, fontWeight: '900', color: '#1e293b', marginBottom: 20, lineHeight: 30 },

  orgCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f8fafc', borderRadius: 18,
    padding: 14, marginBottom: 24,
    borderWidth: 1, borderColor: '#e2e8f0',
  },
  orgIconBox: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  orgName: { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  orgType: { fontSize: 12, color: '#64748b', fontWeight: '600', marginTop: 2 },
  orgLinkBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', gap: 3 },
  orgLinkText: { fontSize: 11, fontWeight: '700', color: '#6366f1' },

  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 28, gap: 10 },
  infoCell: { width: '48%', backgroundColor: '#f8fafc', borderRadius: 16, padding: 14, alignItems: 'center' },
  infoCellMid: {},
  infoCellIcon: { width: 42, height: 42, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  infoCellLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  infoCellVal: { fontSize: 13, color: '#1e293b', fontWeight: '800', textAlign: 'center' },

  section: { marginBottom: 24 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionAccent: { width: 4, height: 20, borderRadius: 2, backgroundColor: '#6366f1', marginRight: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: '#1e293b' },
  descText: { fontSize: 15, color: '#475569', lineHeight: 26 },

  attachCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: '#ffe4e6', marginBottom: 8, padding: 16, backgroundColor: '#fff' },
  attachIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  attachTitle: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  attachSub: { fontSize: 12, color: '#f43f5e', fontWeight: '600', marginTop: 2 },
  downloadBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center' },

  // Footer
  footer: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#f1f5f9', padding: 16, paddingBottom: Platform.OS === 'ios' ? 32 : 20 },
  footerInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerOffreLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' },
  footerOfreTitre: { fontSize: 14, fontWeight: '800', color: '#1e293b', maxWidth: width * 0.5 },
  applyBtn: { height: 52, borderRadius: 16, overflow: 'hidden', minWidth: 130 },
  applyBtnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  applyBtnText: { color: '#fff', fontSize: 15, fontWeight: '900' },
});
