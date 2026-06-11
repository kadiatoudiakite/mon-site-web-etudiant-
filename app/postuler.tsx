import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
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
    View,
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

  useEffect(() => { loadUser(); }, []);

  const loadUser = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) setEtudiantId(JSON.parse(user).id);
      else setEtudiantId(1);
    } catch (e) { setEtudiantId(1); }
  };

  const pickDocument = async (type: 'cv' | 'lettre') => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (!result.canceled) {
        if (type === 'cv') setCvFile(result.assets[0]);
        else setLettreFile(result.assets[0]);
      }
    } catch (err) {
      Alert.alert('Erreur', "Impossible d'ouvrir le gestionnaire de fichiers.");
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
      // @ts-ignore
      formData.append('cv', { uri: cvFile.uri, name: cvFile.name, type: 'application/pdf' });
      if (lettreFile) {
        // @ts-ignore
        formData.append('lettre', { uri: lettreFile.uri, name: lettreFile.name, type: 'application/pdf' });
      }
      const response = await fetch(`${API_URL}/etudiants/stages/postuler`, {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData,
      });
      const data = await response.json();
      if (data.success) {
        Alert.alert('🎉 Candidature envoyée !', 'Votre dossier a été soumis avec succès. Nous vous contacterons prochainement.', [
          { text: 'Voir mes candidatures', onPress: () => router.replace('/(tabs)/statut') }
        ]);
      } else {
        Alert.alert('Erreur', data.message || 'Une erreur est survenue.');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Échec de la connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  const isReady = !!cvFile;
  const progress = cvFile && lettreFile ? 2 : cvFile ? 1 : 0;

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

        {/* ── Gradient Header ── */}
        <LinearGradient colors={['#4f46e5', '#7c3aed']} style={styles.header}>
          <View style={styles.headerCircle1} />
          <View style={styles.headerCircle2} />

          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View style={styles.headerIconBg}>
              <Ionicons name="send" size={26} color="#fff" />
            </View>
            <ThemedText style={styles.headerTitle}>Postuler</ThemedText>
            <ThemedText style={styles.headerSub}>Constituez votre dossier de candidature</ThemedText>
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Offre sélectionnée */}
          <View style={styles.offreCard}>
            <LinearGradient colors={['#f5f3ff', '#ede9fe']} style={styles.offreIconBox}>
              <Ionicons name="briefcase" size={22} color="#6366f1" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.offreLabel}>OFFRE SÉLECTIONNÉE</ThemedText>
              <ThemedText style={styles.offreTitre} numberOfLines={2}>{titre}</ThemedText>
            </View>
          </View>

          {/* Progress indicator */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <ThemedText style={styles.progressTitle}>Progression du dossier</ThemedText>
              <ThemedText style={styles.progressCount}>{progress}/2 documents</ThemedText>
            </View>
            <View style={styles.progressBarBg}>
              <LinearGradient
                colors={['#6366f1', '#a855f7']}
                style={[styles.progressBarFill, { width: `${(progress / 2) * 100}%` as any }]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              />
            </View>
            <View style={styles.progressSteps}>
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, cvFile && styles.stepDotDone]}>
                  {cvFile
                    ? <Ionicons name="checkmark" size={12} color="#fff" />
                    : <ThemedText style={styles.stepDotNum}>1</ThemedText>
                  }
                </View>
                <ThemedText style={[styles.stepLabel, cvFile && styles.stepLabelDone]}>CV</ThemedText>
              </View>
              <View style={[styles.stepLine, cvFile && styles.stepLineDone]} />
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, lettreFile && styles.stepDotDone]}>
                  {lettreFile
                    ? <Ionicons name="checkmark" size={12} color="#fff" />
                    : <ThemedText style={styles.stepDotNum}>2</ThemedText>
                  }
                </View>
                <ThemedText style={[styles.stepLabel, lettreFile && styles.stepLabelDone]}>Lettre</ThemedText>
              </View>
            </View>
          </View>

          {/* Dossier section */}
          <View style={styles.formCard}>
            <View style={styles.formCardHeader}>
              <View style={styles.formCardAccent} />
              <ThemedText style={styles.formCardTitle}>Documents requis</ThemedText>
            </View>

            {/* CV Picker */}
            <ThemedText style={styles.fileLabel}>
              Curriculum Vitae (CV) <ThemedText style={styles.required}>*</ThemedText>
            </ThemedText>
            <TouchableOpacity
              style={[styles.filePicker, cvFile && styles.filePickerDone]}
              onPress={() => pickDocument('cv')}
              activeOpacity={0.85}
            >
              {cvFile ? (
                <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.filePickerGradient}>
                  <View style={styles.filePickerIconDone}>
                    <Ionicons name="document-text" size={22} color="#6366f1" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.filePickerNameDone} numberOfLines={1}>{cvFile.name}</ThemedText>
                    <ThemedText style={styles.filePickerSizeDone}>{(cvFile.size! / 1024 / 1024).toFixed(2)} MB · PDF</ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                </LinearGradient>
              ) : (
                <View style={styles.filePickerEmpty}>
                  <View style={styles.filePickerEmptyIcon}>
                    <Ionicons name="cloud-upload-outline" size={28} color="#6366f1" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.filePickerEmptyTitle}>Choisir votre CV</ThemedText>
                    <ThemedText style={styles.filePickerEmptySub}>Format PDF · Max 10 MB</ThemedText>
                  </View>
                  <View style={styles.filePickerChip}>
                    <ThemedText style={styles.filePickerChipText}>Parcourir</ThemedText>
                  </View>
                </View>
              )}
            </TouchableOpacity>

            {/* Lettre Picker */}
            <ThemedText style={[styles.fileLabel, { marginTop: 8 }]}>
              Lettre de Motivation <ThemedText style={styles.optional}>(optionnel)</ThemedText>
            </ThemedText>
            <TouchableOpacity
              style={[styles.filePicker, lettreFile && styles.filePickerDone]}
              onPress={() => pickDocument('lettre')}
              activeOpacity={0.85}
            >
              {lettreFile ? (
                <LinearGradient colors={['#10b981', '#059669']} style={styles.filePickerGradient}>
                  <View style={styles.filePickerIconDone}>
                    <Ionicons name="document-text" size={22} color="#10b981" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.filePickerNameDone} numberOfLines={1}>{lettreFile.name}</ThemedText>
                    <ThemedText style={styles.filePickerSizeDone}>{(lettreFile.size! / 1024 / 1024).toFixed(2)} MB · PDF</ThemedText>
                  </View>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                </LinearGradient>
              ) : (
                <View style={styles.filePickerEmpty}>
                  <View style={[styles.filePickerEmptyIcon, { backgroundColor: '#f0fdf4' }]}>
                    <Ionicons name="document-attach-outline" size={28} color="#10b981" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText style={styles.filePickerEmptyTitle}>Ajouter une lettre</ThemedText>
                    <ThemedText style={styles.filePickerEmptySub}>Format PDF · Max 10 MB</ThemedText>
                  </View>
                  <View style={[styles.filePickerChip, { backgroundColor: '#f0fdf4', borderColor: '#a7f3d0' }]}>
                    <ThemedText style={[styles.filePickerChipText, { color: '#10b981' }]}>Parcourir</ThemedText>
                  </View>
                </View>
              )}
            </TouchableOpacity>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, !isReady && styles.submitDisabled]}
              onPress={handleApply}
              disabled={loading || !isReady}
            >
              <LinearGradient
                colors={isReady ? ['#6366f1', '#4f46e5'] : ['#cbd5e1', '#94a3b8']}
                style={styles.submitGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <>
                      <Ionicons name="send" size={18} color="#fff" style={{ marginRight: 10 }} />
                      <ThemedText style={styles.submitText}>Soumettre ma candidature</ThemedText>
                    </>
                }
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Info notice */}
          <View style={styles.noticeCard}>
            <Ionicons name="information-circle-outline" size={22} color="#6366f1" style={{ marginTop: 1 }} />
            <ThemedText style={styles.noticeText}>
              Vous ne pouvez postuler qu'une seule fois à cette offre. Une fois envoyée, votre candidature sera examinée par le recruteur.
            </ThemedText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  headerCircle1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -40 },
  headerCircle2: { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.07)', bottom: -20, left: -20 },
  backBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  headerContent: { alignItems: 'center' },
  headerIconBg: { width: 64, height: 64, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#fff', marginBottom: 4 },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.78)', textAlign: 'center' },

  scrollContent: { padding: 16, paddingBottom: 40 },

  // Offre card
  offreCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 20, padding: 16,
    marginBottom: 14,
    shadowColor: '#4f46e5', shadowOpacity: 0.07, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: '#ede9fe',
  },
  offreIconBox: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  offreLabel: { fontSize: 10, color: '#94a3b8', fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  offreTitre: { fontSize: 15, fontWeight: '800', color: '#1e293b', lineHeight: 20 },

  // Progress
  progressCard: {
    backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressTitle: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  progressCount: { fontSize: 13, color: '#6366f1', fontWeight: '700' },
  progressBarBg: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginBottom: 14, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  progressSteps: { flexDirection: 'row', alignItems: 'center' },
  progressStep: { alignItems: 'center' },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  stepDotDone: { backgroundColor: '#6366f1' },
  stepDotNum: { fontSize: 12, fontWeight: '700', color: '#94a3b8' },
  stepLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '700' },
  stepLabelDone: { color: '#6366f1' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#e2e8f0', marginHorizontal: 8, marginBottom: 20 },
  stepLineDone: { backgroundColor: '#6366f1' },

  // Form card
  formCard: {
    backgroundColor: '#fff', borderRadius: 22, padding: 20,
    shadowColor: '#4f46e5', shadowOpacity: 0.07, shadowRadius: 16, elevation: 4,
    marginBottom: 14,
  },
  formCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  formCardAccent: { width: 4, height: 20, borderRadius: 2, backgroundColor: '#6366f1', marginRight: 10 },
  formCardTitle: { fontSize: 17, fontWeight: '900', color: '#1e293b' },

  fileLabel: { fontSize: 13, fontWeight: '700', color: '#475569', marginBottom: 8 },
  required: { color: '#ef4444', fontWeight: '900' },
  optional: { color: '#94a3b8', fontWeight: '600', fontSize: 12 },

  filePicker: {
    borderRadius: 16, borderWidth: 2, borderColor: '#e2e8f0',
    borderStyle: 'dashed', marginBottom: 16, overflow: 'hidden', minHeight: 68,
  },
  filePickerDone: { borderStyle: 'solid', borderColor: 'transparent' },
  filePickerGradient: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  filePickerIconDone: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  filePickerNameDone: { color: '#fff', fontSize: 13, fontWeight: '700' },
  filePickerSizeDone: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 2 },

  filePickerEmpty: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  filePickerEmptyIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center' },
  filePickerEmptyTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  filePickerEmptySub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  filePickerChip: { backgroundColor: '#f5f3ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#ddd6fe' },
  filePickerChipText: { fontSize: 12, fontWeight: '700', color: '#6366f1' },

  submitBtn: { height: 58, borderRadius: 18, overflow: 'hidden', marginTop: 8 },
  submitDisabled: { opacity: 0.7 },
  submitGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  // Notice
  noticeCard: {
    flexDirection: 'row', backgroundColor: '#f5f3ff',
    borderRadius: 16, padding: 16, gap: 12,
    borderWidth: 1, borderColor: '#ede9fe',
  },
  noticeText: { flex: 1, fontSize: 13, color: '#6366f1', lineHeight: 20, fontWeight: '500' },
});
