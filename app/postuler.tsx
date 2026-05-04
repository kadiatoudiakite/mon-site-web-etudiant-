import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';

export default function PostulerScreen() {
  const router = useRouter();
  const { offreId, titre } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [etudiantId, setEtudiantId] = useState<number | null>(null);
  
  const [cvFile, setCvFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [lettreFile, setLettreFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) setEtudiantId(JSON.parse(user).id);
      else setEtudiantId(1); // Fallback pour test
    } catch (e) {
      setEtudiantId(1);
    }
  };

  const pickDocument = async (type: 'cv' | 'lettre') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        if (type === 'cv') setCvFile(result.assets[0]);
        else setLettreFile(result.assets[0]);
      }
    } catch (err) {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le gestionnaire de fichiers.');
    }
  };

  const handleApply = async () => {
    if (!cvFile) {
      Alert.alert('Dossier incomplet', 'Le CV au format PDF est obligatoire.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('id_etudiant', String(etudiantId));
      formData.append('id_offre_stage', String(offreId));
      
      if (cvFile) {
        // @ts-ignore
        formData.append('cv', {
          uri: cvFile.uri,
          name: cvFile.name,
          type: 'application/pdf',
        });
      }

      if (lettreFile) {
        // @ts-ignore
        formData.append('lettre', {
          uri: lettreFile.uri,
          name: lettreFile.name,
          type: 'application/pdf',
        });
      }

      const response = await fetch(`${API_URL}/etudiants/stages/postuler`, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Succès', 'Votre candidature a été envoyée !', [
          { text: 'OK', onPress: () => router.replace('/(tabs)/statut') }
        ]);
      } else {
        Alert.alert('Erreur', data.message || 'Une erreur est survenue.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erreur', 'Échec de la connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const FilePickerBtn = ({ label, file, onPress, icon }: any) => (
    <View style={styles.pickerSection}>
      <ThemedText style={styles.inputLabel}>{label}</ThemedText>
      <TouchableOpacity 
        style={[styles.pickerBtn, file && styles.pickerBtnActive]} 
        onPress={onPress}
      >
        <Ionicons name={icon} size={24} color={file ? "#fff" : "#6366f1"} />
        <View style={styles.pickerInfo}>
          <ThemedText style={[styles.pickerTitle, file && { color: '#fff' }]}>
            {file ? file.name : "Choisir le PDF"}
          </ThemedText>
          <ThemedText style={[styles.pickerSub, file && { color: 'rgba(255,255,255,0.8)' }]}>
            {file ? `${(file.size! / 1024 / 1024).toFixed(2)} MB` : "Format PDF uniquement (Max 10MB)"}
          </ThemedText>
        </View>
        {file && <Ionicons name="checkmark-circle" size={24} color="#fff" />}
      </TouchableOpacity>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color="#1f2937" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Postuler</ThemedText>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.infoCard}>
            <View style={styles.infoIconBox}>
              <Ionicons name="briefcase" size={24} color="#6366f1" />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.infoLabel}>Offre sélectionnée</ThemedText>
              <ThemedText style={styles.infoTitre}>{titre}</ThemedText>
            </View>
          </View>

          <View style={styles.formContainer}>
            <ThemedText style={styles.sectionTitle}>Dossier de candidature</ThemedText>
            
            <FilePickerBtn 
              label="Curriculum Vitae (CV) *" 
              file={cvFile} 
              onPress={() => pickDocument('cv')}
              icon="document-attach"
            />

            <FilePickerBtn 
              label="Lettre de Motivation" 
              file={lettreFile} 
              onPress={() => pickDocument('lettre')}
              icon="document-text"
            />

            <TouchableOpacity 
              style={[styles.submitBtn, (loading || !cvFile) && styles.disabled]} 
              onPress={handleApply}
              disabled={loading || !cvFile}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <ThemedText style={styles.submitBtnText}>Soumettre ma candidature</ThemedText>
                  <Ionicons name="arrow-forward" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.warningBox}>
              <Ionicons name="alert-circle-outline" size={20} color="#64748b" />
              <ThemedText style={styles.warningText}>
                Note : Vous ne pouvez postuler qu'une seule fois à cette offre. Une fois envoyée, votre candidature sera examinée par l'entreprise.
              </ThemedText>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: '#fff' },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  
  scrollContent: { padding: 20 },
  
  infoCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 24, marginBottom: 25, borderWidth: 1, borderColor: '#f1f5f9' },
  infoIconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  infoLabel: { fontSize: 12, color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' },
  infoTitre: { fontSize: 16, fontWeight: '800', color: '#1e293b', marginTop: 2 },

  formContainer: { backgroundColor: '#fff', borderRadius: 28, padding: 20, shadowColor: '#6366f1', shadowOpacity: 0.05, shadowRadius: 20, elevation: 5 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 20 },
  
  pickerSection: { marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '700', color: '#475569', marginBottom: 10, marginLeft: 5 },
  pickerBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', padding: 16, borderRadius: 18, borderWidth: 2, borderColor: '#f1f5f9', borderStyle: 'dashed' },
  pickerBtnActive: { backgroundColor: '#6366f1', borderColor: '#6366f1', borderStyle: 'solid' },
  pickerInfo: { flex: 1, marginLeft: 15 },
  pickerTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  pickerSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },

  submitBtn: { backgroundColor: '#6366f1', height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10, gap: 10, shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  disabled: { backgroundColor: '#cbd5e1', shadowOpacity: 0, elevation: 0 },

  warningBox: { flexDirection: 'row', marginTop: 25, padding: 15, backgroundColor: '#f1f5f9', borderRadius: 16, gap: 12, alignItems: 'center' },
  warningText: { flex: 1, fontSize: 12, color: '#64748b', lineHeight: 18, fontWeight: '500' }
});
