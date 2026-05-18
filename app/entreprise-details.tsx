import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';


export default function EntrepriseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [entreprise, setEntreprise] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEntreprise();
  }, []);

  const fetchEntreprise = async () => {
    try {
      const response = await fetch(`${API_URL}/etudiants/entreprises`);

      const data = await response.json();
      if (data.success) {
        // Sécurité pour l'ID qui peut être une string ou un array
        const targetId = Array.isArray(id) ? id[0] : id;
        const found = data.data.find((e: any) => e.id.toString() === targetId);
        setEntreprise(found);
      }
    } catch (error) {
      console.error('Erreur fetchEntreprise:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <ThemedView style={styles.centered}><ActivityIndicator size="large" color="#6366f1" /></ThemedView>
  );

  if (!entreprise) return (
    <ThemedView style={styles.centered}><ThemedText>Entreprise non trouvée</ThemedText></ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView>
        {/* Header Image/Logo */}
        <View style={styles.header}>
          <Image 
            source={{ 
              uri: (entreprise.logo && entreprise.logo.length > 5) 
                ? entreprise.logo 
                : 'https://via.placeholder.com/300?text=Logo' 
            }} 
            style={styles.logo} 
            resizeMode="contain"
          />
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1f2937" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.name}>{entreprise.nom}</ThemedText>
          {entreprise.sigle && <ThemedText style={styles.sigle}>{entreprise.sigle}</ThemedText>}
          
          <View style={styles.tag}>
            <ThemedText style={styles.tagText}>{entreprise.domaine_nom || 'Secteur Divers'}</ThemedText>
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>À propos</ThemedText>
            <ThemedText style={styles.description}>
              {entreprise.description || "Aucune description disponible pour cette entreprise."}
            </ThemedText>
          </View>

          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Contact & Localisation</ThemedText>
            
            <View style={styles.contactItem}>
              <Ionicons name="location" size={20} color="#6366f1" />
              <ThemedText style={styles.contactText}>{entreprise.commune}, {entreprise.quartier}</ThemedText>
            </View>

            {entreprise.email && (
              <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(`mailto:${entreprise.email}`)}>
                <Ionicons name="mail" size={20} color="#6366f1" />
                <ThemedText style={styles.contactText}>{entreprise.email}</ThemedText>
              </TouchableOpacity>
            )}

            {entreprise.telephone && (
              <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(`tel:${entreprise.telephone}`)}>
                <Ionicons name="call" size={20} color="#6366f1" />
                <ThemedText style={styles.contactText}>{entreprise.telephone}</ThemedText>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.actionBtn}>
            <ThemedText style={styles.actionBtnText}>Voir les offres de stage</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { height: 200, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  logo: { width: 120, height: 120, borderRadius: 20 },
  backBtn: { position: 'absolute', top: 50, left: 20, backgroundColor: '#fff', padding: 8, borderRadius: 12, elevation: 5 },
  content: { padding: 25 },
  name: { fontSize: 28, fontWeight: 'bold', color: '#1f2937' },
  sigle: { fontSize: 16, color: '#6366f1', fontWeight: '600', marginTop: 2 },
  tag: { backgroundColor: '#eef2ff', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginTop: 15 },
  tagText: { color: '#6366f1', fontWeight: 'bold', fontSize: 12 },
  section: { marginTop: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 12 },
  description: { fontSize: 15, color: '#4b5563', lineHeight: 24 },
  contactItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 12 },
  contactText: { fontSize: 15, color: '#4b5563' },
  actionBtn: { backgroundColor: '#6366f1', height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginTop: 40 },
  actionBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
