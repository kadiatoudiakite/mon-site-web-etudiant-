import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Linking,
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

  useEffect(() => {
    fetchOffreDetails();
  }, []);

  const fetchOffreDetails = async () => {
    try {
      // On récupère toutes les offres et on filtre pour avoir les détails (ou une API dédiée si dispo)
      const response = await fetch(`${API_URL}/etudiants/offres`);
      const data = await response.json();
      if (data.success) {
        const found = data.data.find((o: any) => o.id == id);
        setOffre(found);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getFileUri = (filename: string) => {
    if (!filename) return null;
    const cleanPath = filename.startsWith('/') ? filename : `/uploads/${filename}`;
    return `${UPLOADS_BASE}${cleanPath}`;
  };

  const isImage = (filename: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(filename);

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
      </ThemedView>
    );
  }

  if (!offre) return null;

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner Image */}
        <View style={styles.imageContainer}>
          {offre.fichier && isImage(offre.fichier) ? (
            <Image source={{ uri: getFileUri(offre.fichier)! }} style={styles.bannerImage} />
          ) : (
            <View style={styles.placeholderBanner}>
              <Ionicons name="briefcase" size={80} color="#e2e8f0" />
            </View>
          )}
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#1e293b" />
          </TouchableOpacity>
        </View>

        <View style={styles.detailsBox}>
          {/* Badge & Meta */}
          <View style={styles.metaRow}>
            <View style={styles.typeBadge}>
              <ThemedText style={styles.typeText}>{offre.domaine_nom}</ThemedText>
            </View>
            <ThemedText style={styles.dateText}>Publié le {new Date(offre.created_at).toLocaleDateString()}</ThemedText>
          </View>

          <ThemedText style={styles.title}>{offre.titre}</ThemedText>

          {/* Entreprise Info */}
          <View style={styles.orgCard}>
            <View style={styles.orgLogoContainer}>
              <Ionicons name={offre.id_entreprise ? "business" : "school"} size={24} color="#6366f1" />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.orgName}>{offre.entreprise_nom || offre.universite_nom}</ThemedText>
              <ThemedText style={styles.orgSub}>{offre.id_entreprise ? 'Entreprise' : 'Université'}</ThemedText>
            </View>
            <TouchableOpacity 
                style={styles.viewOrgBtn}
                onPress={() => router.push({
                    pathname: '/organisme-offres',
                    params: { id: offre.id_entreprise || offre.id_universite, type: offre.id_entreprise ? 'entreprise' : 'universite', name: offre.entreprise_nom || offre.universite_nom }
                })}
            >
              <ThemedText style={styles.viewOrgText}>Voir profil</ThemedText>
            </TouchableOpacity>
          </View>

          {/* Quick Info Grid */}
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Ionicons name="time-outline" size={20} color="#6366f1" />
              <ThemedText style={styles.gridLabel}>Durée</ThemedText>
              <ThemedText style={styles.gridVal}>{offre.duree || '6 mois'}</ThemedText>
            </View>
            <View style={styles.gridItem}>
              <Ionicons name="calendar-outline" size={20} color="#6366f1" />
              <ThemedText style={styles.gridLabel}>Début</ThemedText>
              <ThemedText style={styles.gridVal}>
                {offre.date_debut ? new Date(offre.date_debut).toLocaleDateString() : 'Dès que possible'}
              </ThemedText>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>À propos du stage</ThemedText>
            <ThemedText style={styles.descriptionText}>{offre.description}</ThemedText>
          </View>

          {/* Document attachment if not image */}
          {offre.fichier && !isImage(offre.fichier) && (
            <TouchableOpacity 
              style={styles.attachmentCard}
              onPress={() => Linking.openURL(getFileUri(offre.fichier)!)}
            >
              <Ionicons name="document-text" size={30} color="#ef4444" />
              <View style={{ marginLeft: 15, flex: 1 }}>
                <ThemedText style={styles.attachmentTitle}>Document joint (PDF/Doc)</ThemedText>
                <ThemedText style={styles.attachmentSub}>Cliquez pour ouvrir le fichier</ThemedText>
              </View>
              <Ionicons name="download-outline" size={20} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Footer Action */}
      <View style={styles.footer}>
        <TouchableOpacity 
            style={styles.applyBtn}
            onPress={() => router.push({ pathname: '/postuler', params: { offreId: offre.id, titre: offre.titre } })}
        >
          <ThemedText style={styles.applyBtnText}>Postuler maintenant</ThemedText>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  imageContainer: { width: width, height: 300, backgroundColor: '#f1f5f9' },
  bannerImage: { width: '100%', height: '100%' },
  placeholderBanner: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 45, height: 45, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.9)', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },

  detailsBox: { flex: 1, backgroundColor: '#fff', marginTop: -30, borderTopLeftRadius: 35, borderTopRightRadius: 35, padding: 25 },
  
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  typeBadge: { backgroundColor: '#f5f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  typeText: { color: '#6366f1', fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  dateText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  
  title: { fontSize: 24, fontWeight: '900', color: '#1e293b', marginBottom: 20, lineHeight: 32 },

  orgCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', padding: 15, borderRadius: 20, marginBottom: 25 },
  orgLogoContainer: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  orgName: { fontSize: 16, fontWeight: '800', color: '#1e293b' },
  orgSub: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  viewOrgBtn: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  viewOrgText: { fontSize: 12, fontWeight: '700', color: '#6366f1' },

  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  gridItem: { width: (width - 70) / 2, backgroundColor: '#f8fafc', padding: 15, borderRadius: 20 },
  gridLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginTop: 8 },
  gridVal: { fontSize: 14, color: '#1e293b', fontWeight: '800', marginTop: 2 },

  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 12 },
  descriptionText: { fontSize: 15, color: '#475569', lineHeight: 26 },

  attachmentCard: { flexDirection: 'row', alignItems: 'center', padding: 18, backgroundColor: '#fff1f2', borderRadius: 20, borderWidth: 1, borderColor: '#ffe4e6' },
  attachmentTitle: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  attachmentSub: { fontSize: 12, color: '#f43f5e', fontWeight: '600', marginTop: 2 },

  footer: { padding: 20, paddingBottom: 40, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  applyBtn: { backgroundColor: '#6366f1', height: 65, borderRadius: 22, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  applyBtnText: { color: '#fff', fontSize: 18, fontWeight: '900' },
});
