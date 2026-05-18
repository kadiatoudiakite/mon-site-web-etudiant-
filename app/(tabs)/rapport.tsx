import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { API_URL } from '../(config)/config';

const API_BASE = `${API_URL}/rapports`;

interface Stage {
  id_offre_stage: number;
  id_entreprise: number | null;
  id_universite: number | null;
  titre_offre: string;
  nom_entreprise: string;
}

interface Rapport {
  id: number;
  titre: string;
  fichier_rapport: string;
  statut: string;
  note: number | null;
  commentaire_validation: string | null;
  created_at: string;
  nom_entreprise: string;
  id_offre_stage: number;
  description: string | null;
  encadreur_entreprise: string | null;
  encadreur_universite: string | null;
}
const parseSafeDate = (dateVal: any) => {
  if (!dateVal) return null;
  try {
    if (typeof dateVal === 'string') {
      const formatted = dateVal.includes(' ') && !dateVal.includes('T') ? dateVal.replace(' ', 'T') : dateVal;
      const d = new Date(formatted);
      return isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
};

const formatDateSimple = (dateVal: any) => {
  const d = parseSafeDate(dateVal);
  return d ? d.toLocaleDateString('fr-FR') : '??';
};

export default function RapportScreen() {
  const [loading, setLoading] = useState(false);
  const [rapports, setRapports] = useState<Rapport[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editModeId, setEditModeId] = useState<number | null>(null);

  // Form states
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [encadreurEnt, setEncadreurEnt] = useState('');
  const [encadreurUniv, setEncadreurUniv] = useState('');
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  useEffect(() => {
    fetchMyStages();
    fetchMyRapports();
  }, []);

  const fetchMyStages = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE}/mes-stages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setStages(data.data || []);
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', 'Impossible de charger vos stages');
    }
  };

  const fetchMyRapports = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await fetch(`${API_BASE}/mes-rapports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setRapports(data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const startEditRapport = (r: Rapport) => {
    const matchedStage = stages.find(s => s.id_offre_stage === r.id_offre_stage) || {
      id_offre_stage: r.id_offre_stage,
      id_entreprise: null,
      id_universite: null,
      titre_offre: 'Stage associé',
      nom_entreprise: r.nom_entreprise
    } as Stage;

    setSelectedStage(matchedStage);
    setTitre(r.titre);
    setDescription(r.description || '');
    setEncadreurEnt(r.encadreur_entreprise || '');
    setEncadreurUniv(r.encadreur_universite || '');
    setFile(null); // Keep existing file unless a new one is selected
    setEditModeId(r.id);
    setShowForm(true);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
      });

      if (!result.canceled && result.assets?.[0]) {
        setFile(result.assets[0]);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', 'Impossible de sélectionner le fichier');
    }
  };

  const handleUploadOrEdit = async () => {
    if (!titre || !selectedStage) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (!editModeId && !file) {
      Alert.alert('Erreur', 'Veuillez sélectionner un fichier de rapport (PDF/Word).');
      return;
    }

    setLoading(true);
    const formData = new FormData();

    formData.append('titre', titre);
    formData.append('description', description);
    formData.append('encadreur_entreprise', encadreurEnt);
    formData.append('encadreur_universite', encadreurUniv);
    formData.append('id_entreprise', selectedStage.id_entreprise ? selectedStage.id_entreprise.toString() : '0');
    formData.append('id_universite', selectedStage.id_universite ? selectedStage.id_universite.toString() : '0');
    formData.append('id_offre_stage', selectedStage.id_offre_stage.toString());

    if (file) {
      formData.append('rapport', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/pdf',
      } as any);
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const url = editModeId ? `${API_BASE}/modifier/${editModeId}` : `${API_BASE}/soumettre`;
      const method = editModeId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        Alert.alert('Succès', editModeId ? 'Votre rapport a été modifié avec succès !' : 'Votre rapport a été soumis avec succès !');
        resetForm();
        fetchMyRapports();
      } else {
        Alert.alert('Erreur', data.message || 'Une erreur est survenue');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erreur', 'Impossible de contacter le serveur');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setTitre('');
    setDescription('');
    setEncadreurEnt('');
    setEncadreurUniv('');
    setSelectedStage(null);
    setFile(null);
    setEditModeId(null);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.header}>
        <Text style={styles.headerTitle}>Mes Rapports</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(!showForm)}
        >
          <Ionicons
            name={showForm ? 'close' : 'add'}
            size={24}
            color="white"
          />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {showForm ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Soumettre un nouveau rapport</Text>

            <Text style={styles.label}>Stage associé *</Text>
            <ScrollView 
              horizontal 
              style={styles.stageList} 
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {stages.map((stage) => (
                <TouchableOpacity
                  key={stage.id_offre_stage}
                  style={[
                    styles.stageChip,
                    selectedStage?.id_offre_stage === stage.id_offre_stage && styles.stageChipSelected,
                  ]}
                  onPress={() => setSelectedStage(stage)}
                >
                  <Text
                    style={[
                      styles.stageChipText,
                      selectedStage?.id_offre_stage === stage.id_offre_stage && styles.stageChipTextSelected,
                    ]}
                  >
                    {stage.titre_offre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Titre du rapport *</Text>
            <TextInput
              style={styles.input}
              value={titre}
              onChangeText={setTitre}
              placeholder="Ex: Rapport de stage fin d'études"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Résumé ou remarques (optionnel)"
              multiline
              numberOfLines={4}
            />

            <Text style={styles.label}>Encadreur Entreprise</Text>
            <TextInput
              style={styles.input}
              value={encadreurEnt}
              onChangeText={setEncadreurEnt}
              placeholder="Nom de l'encadreur en entreprise"
            />

            <Text style={styles.label}>Encadreur Université</Text>
            <TextInput
              style={styles.input}
              value={encadreurUniv}
              onChangeText={setEncadreurUniv}
              placeholder="Nom du tuteur académique"
            />

            <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
              <Ionicons name="document-attach-outline" size={24} color="#4f46e5" />
              <Text style={styles.fileButtonText}>
                {file ? file.name : 'Sélectionner le rapport (PDF/Word)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleUploadOrEdit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {editModeId ? 'Enregistrer les modifications' : 'Soumettre le rapport'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* SECTION 1: STAGES ACCEPTÉS (POUR DÉPOT RAPPORT) */}
            <Text style={styles.mainSectionTitle}>🎓 Mes stages acceptés</Text>
            {stages.length === 0 ? (
              <View style={styles.infoCard}>
                <Ionicons name="information-circle-outline" size={24} color="#6366f1" />
                <Text style={styles.infoText}>
                  Vous n'avez aucun stage accepté pour le moment. Une fois votre candidature acceptée, vous pourrez déposer votre rapport ici.
                </Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalStagesScroll}>
                {stages.map((stage) => (
                  <TouchableOpacity
                    key={stage.id_offre_stage}
                    style={styles.stageCard}
                    onPress={() => {
                      setSelectedStage(stage);
                      setShowForm(true);
                    }}
                  >
                    <View style={styles.stageCardHeader}>
                      <Ionicons name="briefcase" size={18} color="#6366f1" />
                      <Text style={styles.stageCardSponsor} numberOfLines={1}>{stage.nom_entreprise}</Text>
                    </View>
                    <Text style={styles.stageCardTitle} numberOfLines={2}>{stage.titre_offre}</Text>
                    <View style={styles.actionBadge}>
                      <Text style={styles.actionBadgeText}>Déposer le rapport</Text>
                      <Ionicons name="arrow-forward" size={12} color="#4f46e5" />
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* SECTION 2: RAPPORTS SOUMIS */}
            <Text style={[styles.mainSectionTitle, { marginTop: 24 }]}>📄 Rapports soumis</Text>
            {rapports.length === 0 ? (
              <Text style={styles.emptyText}>Aucun rapport soumis pour le moment.</Text>
            ) : (
              rapports.map((r) => (
                <View key={r.id} style={styles.card}>
                  <View style={styles.rapportHeader}>
                    <Text style={styles.rapportTitle}>{r.titre}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { 
                          backgroundColor: 
                            r.statut === 'valide' ? '#dcfce7' : 
                            r.statut === 'rejete' ? '#fee2e2' : 
                            r.statut === 'corriger' ? '#ffedd5' : '#fef9c3' 
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { 
                            color: 
                              r.statut === 'valide' ? '#166534' : 
                              r.statut === 'rejete' ? '#991b1b' : 
                              r.statut === 'corriger' ? '#c2410c' : '#854d0e' 
                          },
                        ]}
                      >
                        {r.statut.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.rapportDetails}>🏢 {r.nom_entreprise}</Text>
                  <Text style={styles.rapportDate}>
                    Soumis le {formatDateSimple(r.created_at)}
                  </Text>

                  {r.note !== null && r.note !== undefined && (
                    <Text style={styles.noteText}>Note finale : {r.note}/20</Text>
                  )}

                  {r.commentaire_validation && (
                    <View style={styles.commentBox}>
                      <Text style={styles.commentTitle}>Commentaire du validateur :</Text>
                      <Text style={styles.commentContent}>{r.commentaire_validation}</Text>
                    </View>
                  )}

                  {r.statut !== 'valide' && (
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => startEditRapport(r)}
                    >
                      <Ionicons name="create-outline" size={16} color="#4f46e5" />
                      <Text style={styles.editButtonText}>Modifier mon rapport</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: 'white' },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: { padding: 20 },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 8,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  stageList: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stageChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    marginRight: 10,
  },
  stageChipSelected: {
    backgroundColor: '#4f46e5',
  },
  stageChipText: {
    color: '#64748b',
    fontWeight: '600',
  },
  stageChipTextSelected: {
    color: 'white',
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    marginVertical: 12,
  },
  fileButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#4f46e5',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: 'white',
    fontWeight: '900',
    fontSize: 16,
  },
  rapportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  rapportTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b', flex: 1 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 11, fontWeight: '700' },
  rapportDetails: { color: '#64748b', fontSize: 15, marginBottom: 4 },
  rapportDate: { color: '#94a3b8', fontSize: 13 },
  noteText: { fontSize: 17, fontWeight: '800', color: '#4f46e5', marginTop: 8 },
  commentBox: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#6366f1',
  },
  commentTitle: { fontSize: 12, fontWeight: '700', color: '#64748b', marginBottom: 4 },
  commentContent: { fontSize: 14, color: '#475569', lineHeight: 20 },
  emptyText: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 50,
  },
  mainSectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#f0f2fe',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  infoText: {
    flex: 1,
    color: '#4f46e5',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  horizontalStagesScroll: {
    marginBottom: 8,
    paddingBottom: 4,
  },
  stageCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    width: 220,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  stageCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  stageCardSponsor: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
    flex: 1,
  },
  stageCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
    height: 40,
    lineHeight: 20,
    marginBottom: 12,
  },
  actionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#f0f2fe',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionBadgeText: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '700',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f5f3ff',
    padding: 12,
    borderRadius: 12,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#ddd6fe',
  },
  editButtonText: {
    color: '#4f46e5',
    fontSize: 13,
    fontWeight: '700',
  },
});