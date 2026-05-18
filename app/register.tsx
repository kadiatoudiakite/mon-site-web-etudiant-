import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';


export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    matricule: '',
    nom: '',
    prenom: '',
    email: '',
    password: '',
    id_filiere: 1,
    id_niveau: 1,
    sexe: 'M'
  });

  const handleRegister = async () => {
    if (!formData.email || !formData.password || !formData.matricule) {
      Alert.alert('Erreur', 'Veuillez remplir les informations essentielles.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/register`, {

        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          mot_de_passe: formData.password
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Succès', 'Votre compte a été créé avec succès !', [
          { text: 'Se connecter', onPress: () => router.replace('/') }
        ]);
      } else {
        Alert.alert('Erreur', data.message || 'Échec de l\'inscription');
      }
    } catch (error) {
      Alert.alert('Erreur réseau', 'Le serveur est injoignable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1f2937" />
          </TouchableOpacity>
          <ThemedText style={styles.topTitle}>Inscription</ThemedText>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.formCard}>
            <ThemedText style={styles.sectionLabel}>IDENTITÉ</ThemedText>
            
            <View style={styles.row}>
              <View style={[styles.inputWrapper, { flex: 1, marginRight: 8 }]}>
                <TextInput
                  style={styles.input}
                  placeholder="Nom"
                  value={formData.nom}
                  onChangeText={(v) => setFormData({...formData, nom: v})}
                />
              </View>
              <View style={[styles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
                <TextInput
                  style={styles.input}
                  placeholder="Prénom"
                  value={formData.prenom}
                  onChangeText={(v) => setFormData({...formData, prenom: v})}
                />
              </View>
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="card-outline" size={20} color="#6366f1" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="N° Matricule"
                value={formData.matricule}
                onChangeText={(v) => setFormData({...formData, matricule: v})}
              />
            </View>

            <View style={[styles.inputWrapper, { paddingVertical: 10 }]}>
              <Ionicons name="person-outline" size={20} color="#6366f1" style={styles.icon} />
              <View style={{ flexDirection: 'row', flex: 1, justifyContent: 'space-around' }}>
                <TouchableOpacity 
                  style={[styles.genderBtn, formData.sexe === 'M' && styles.genderBtnActive]}
                  onPress={() => setFormData({...formData, sexe: 'M'})}
                >
                  <ThemedText style={[styles.genderText, formData.sexe === 'M' && styles.genderTextActive]}>Homme</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.genderBtn, formData.sexe === 'F' && styles.genderBtnActive]}
                  onPress={() => setFormData({...formData, sexe: 'F'})}
                >
                  <ThemedText style={[styles.genderText, formData.sexe === 'F' && styles.genderTextActive]}>Femme</ThemedText>
                </TouchableOpacity>
              </View>
            </View>

            <ThemedText style={[styles.sectionLabel, { marginTop: 20 }]}>SÉCURITÉ</ThemedText>

            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#6366f1" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Email universitaire"
                value={formData.email}
                onChangeText={(v) => setFormData({...formData, email: v})}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6366f1" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                value={formData.password}
                onChangeText={(v) => setFormData({...formData, password: v})}
                secureTextEntry
              />
            </View>

            <TouchableOpacity 
              style={[styles.regBtn, loading && styles.btnDisabled]} 
              onPress={handleRegister}
              disabled={loading}
            >
              <View
                style={[styles.gradientBtn, { backgroundColor: '#6366f1' }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.regBtnText}>Créer mon compte</ThemedText>}
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.back()} style={styles.loginBack}>
              <ThemedText style={styles.loginBackText}>Déjà inscrit ? Connectez-vous</ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f3f4f6', justifyContent: 'center', alignItems: 'center' },
  topTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  formCard: { backgroundColor: '#fff', borderRadius: 32, padding: 25, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 20, elevation: 5 },
  sectionLabel: { fontSize: 12, fontWeight: '900', color: '#9ca3af', letterSpacing: 1.5, marginBottom: 15 },
  row: { flexDirection: 'row', marginBottom: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 16, paddingHorizontal: 16, marginBottom: 16, borderWidth: 1, borderColor: '#f3f4f6' },
  icon: { marginRight: 12 },
  input: { flex: 1, height: 50, fontSize: 15, color: '#1f2937' },
  regBtn: { height: 56, borderRadius: 16, overflow: 'hidden', marginTop: 20 },
  gradientBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  regBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  btnDisabled: { opacity: 0.7 },
  loginBack: { marginTop: 25, alignItems: 'center' },
  loginBackText: { color: '#6b7280', fontWeight: '600' },
  genderBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  genderBtnActive: { backgroundColor: '#e0e7ff', borderColor: '#818cf8' },
  genderText: { fontSize: 14, color: '#6b7280' },
  genderTextActive: { color: '#4f46e5', fontWeight: 'bold' },
});
