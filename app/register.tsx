import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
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


// ─── Indicateur de force du mot de passe ────────────────────────────────────
function PasswordStrengthBar({ password }: { password: string }) {
  const getStrength = () => {
    if (!password) return { level: 0, label: '', color: '#e5e7eb' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score === 1) return { level: 1, label: 'Très faible', color: '#ef4444' };
    if (score === 2) return { level: 2, label: 'Faible', color: '#f97316' };
    if (score === 3) return { level: 3, label: 'Bon', color: '#eab308' };
    return { level: 4, label: 'Fort', color: '#10b981' };
  };
  const { level, label, color } = getStrength();
  if (!password) return null;
  return (
    <View style={strengthStyles.container}>
      <View style={strengthStyles.bars}>
        {[1, 2, 3, 4].map(i => (
          <View key={i} style={[strengthStyles.bar, { backgroundColor: i <= level ? color : '#e5e7eb' }]} />
        ))}
      </View>
      <ThemedText style={[strengthStyles.label, { color }]}>{label}</ThemedText>
    </View>
  );
}

const strengthStyles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', marginTop: -4, marginBottom: 12, paddingHorizontal: 4 },
  bars: { flexDirection: 'row', gap: 4, flex: 1 },
  bar: { flex: 1, height: 4, borderRadius: 4 },
  label: { fontSize: 11, fontWeight: '700', marginLeft: 10, width: 70, textAlign: 'right' },
});


// ─── Composant principal ─────────────────────────────────────────────────────
export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'verification'>('form');
  const [verificationCode, setVerificationCode] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Focus states pour les bordures
  const [focusedField, setFocusedField] = useState<string | null>(null);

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

  // Refs pour navigation clavier
  const prenomRef = useRef<TextInput>(null);
  const matriculeRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmPasswordRef = useRef<TextInput>(null);

  const passwordsMatch = formData.password.length > 0 && confirmPassword.length > 0 && formData.password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && formData.password !== confirmPassword;

  const handleRegister = async () => {
    if (!formData.nom || !formData.prenom) {
      Alert.alert('Erreur', 'Veuillez renseigner votre nom et prénom.');
      return;
    }
    if (!formData.email || !formData.password || !formData.matricule) {
      Alert.alert('Erreur', 'Veuillez remplir toutes les informations essentielles.');
      return;
    }
    if (formData.password !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (formData.password.length < 6) {
      setPasswordError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    setPasswordError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/register-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, mot_de_passe: formData.password }),
      });
      const data = await response.json();
      if (data.success) {
        setStep('verification');
        Alert.alert('Code envoyé', 'Veuillez saisir le code reçu par e-mail.');
      } else {
        Alert.alert('Erreur', data.message || "Échec de la demande d'inscription");
      }
    } catch (error) {
      Alert.alert('Erreur réseau', 'Le serveur est injoignable.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      Alert.alert('Erreur', 'Veuillez saisir le code de validation à 6 chiffres.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/register-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, code: verificationCode }),
      });
      const data = await response.json();
      if (data.success) {
        setShowSuccessModal(true);
      } else {
        Alert.alert('Erreur', data.message || 'Code incorrect ou expiré.');
      }
    } catch (error) {
      Alert.alert('Erreur réseau', 'Le serveur est injoignable.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/register-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, mot_de_passe: formData.password }),
      });
      const data = await response.json();
      if (data.success) {
        Alert.alert('Succès', 'Un nouveau code a été envoyé sur votre adresse e-mail.');
      } else {
        Alert.alert('Erreur', data.message || 'Impossible de renvoyer le code.');
      }
    } catch (error) {
      Alert.alert('Erreur réseau', 'Le serveur est injoignable.');
    } finally {
      setLoading(false);
    }
  };

  // Helper de style pour le wrapper focalisé
  const wrapperStyle = (fieldName: string, extra?: any) => [
    styles.inputWrapper,
    focusedField === fieldName && styles.inputWrapperFocused,
    extra,
  ];

  // ─── Modal succès ─────────────────────────────────────────────────────────
  const SuccessModal = () => (
    <Modal visible={showSuccessModal} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <LinearGradient colors={['#d1fae5', '#a7f3d0']} style={styles.successIconBg}>
            <Ionicons name="checkmark-circle" size={72} color="#10b981" />
          </LinearGradient>
          <ThemedText style={styles.modalTitle}>Inscription Réussie !</ThemedText>
          <ThemedText style={styles.modalSubtitle}>
            Félicitations, votre compte étudiant a été créé et vérifié avec succès.
          </ThemedText>
          <TouchableOpacity
            style={styles.modalBtn}
            onPress={() => { setShowSuccessModal(false); router.replace('/'); }}
          >
            <LinearGradient colors={['#10b981', '#059669']} style={styles.modalBtnGradient}>
              <Ionicons name="log-in-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
              <ThemedText style={styles.modalBtnText}>Se connecter</ThemedText>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ThemedView style={styles.container}>
      <SuccessModal />

      {/* ── Header gradient fixe (hors ScrollView) ── */}
      <LinearGradient colors={['#4f46e5', '#7c3aed']} style={styles.headerGradient}>
        <TouchableOpacity
          onPress={() => { if (step === 'verification') { setStep('form'); } else { router.back(); } }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="school" size={36} color="#fff" />
          </View>
          <ThemedText style={styles.headerTitle}>
            {step === 'form' ? 'Créer un compte' : 'Vérification'}
          </ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {step === 'form' ? 'Portail étudiant universitaire' : 'Confirmez votre adresse e-mail'}
          </ThemedText>
        </View>
        <View style={styles.progressDots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={[styles.dotLine, step === 'verification' && styles.dotLineActive]} />
          <View style={[styles.dot, step === 'verification' && styles.dotActive]} />
        </View>
      </LinearGradient>

      {/* ── Contenu scrollable ── */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {step === 'form' ? (
            <View style={styles.formCard}>

              {/* ─── IDENTITÉ ─── */}
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconBg}>
                  <Ionicons name="person" size={16} color="#6366f1" />
                </View>
                <ThemedText style={styles.sectionLabel}>IDENTITÉ</ThemedText>
              </View>

              {/* Nom & Prénom */}
              <View style={styles.row}>
                <View style={[wrapperStyle('nom'), styles.halfInput, { marginRight: 7 }]}>
                  <TextInput
                    style={styles.inputText}
                    placeholder="Nom"
                    placeholderTextColor="#9ca3af"
                    value={formData.nom}
                    onChangeText={(v) => setFormData({ ...formData, nom: v })}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    onFocus={() => setFocusedField('nom')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={() => prenomRef.current?.focus()}
                  />
                </View>
                <View style={[wrapperStyle('prenom'), styles.halfInput, { marginLeft: 7 }]}>
                  <TextInput
                    ref={prenomRef}
                    style={styles.inputText}
                    placeholder="Prénom"
                    placeholderTextColor="#9ca3af"
                    value={formData.prenom}
                    onChangeText={(v) => setFormData({ ...formData, prenom: v })}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    onFocus={() => setFocusedField('prenom')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={() => matriculeRef.current?.focus()}
                  />
                </View>
              </View>

              {/* Matricule */}
              <View style={wrapperStyle('matricule')}>
                <Ionicons name="card-outline" size={20} color={focusedField === 'matricule' ? '#6366f1' : '#9ca3af'} style={styles.icon} />
                <TextInput
                  ref={matriculeRef}
                  style={styles.inputText}
                  placeholder="Numéro Matricule"
                  placeholderTextColor="#9ca3af"
                  value={formData.matricule}
                  onChangeText={(v) => setFormData({ ...formData, matricule: v })}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  returnKeyType="next"
                  onFocus={() => setFocusedField('matricule')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => emailRef.current?.focus()}
                />
              </View>

              {/* Genre */}
              <View style={styles.genderRow}>
                <Ionicons name="people-outline" size={20} color="#9ca3af" style={{ marginRight: 12 }} />
                <ThemedText style={styles.genderPrompt}>Genre :</ThemedText>
                <TouchableOpacity
                  style={[styles.genderChip, formData.sexe === 'M' && styles.genderChipActive]}
                  onPress={() => setFormData({ ...formData, sexe: 'M' })}
                >
                  <Ionicons name="male" size={14} color={formData.sexe === 'M' ? '#4f46e5' : '#9ca3af'} style={{ marginRight: 4 }} />
                  <ThemedText style={[styles.genderChipText, formData.sexe === 'M' && styles.genderChipTextActive]}>Homme</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderChip, formData.sexe === 'F' && styles.genderChipActiveF]}
                  onPress={() => setFormData({ ...formData, sexe: 'F' })}
                >
                  <Ionicons name="female" size={14} color={formData.sexe === 'F' ? '#db2777' : '#9ca3af'} style={{ marginRight: 4 }} />
                  <ThemedText style={[styles.genderChipText, formData.sexe === 'F' && styles.genderChipTextActiveF]}>Femme</ThemedText>
                </TouchableOpacity>
              </View>

              {/* ─── SÉCURITÉ ─── */}
              <View style={[styles.sectionHeader, { marginTop: 10 }]}>
                <View style={styles.sectionIconBg}>
                  <Ionicons name="shield-checkmark" size={16} color="#6366f1" />
                </View>
                <ThemedText style={styles.sectionLabel}>SÉCURITÉ</ThemedText>
              </View>

              {/* Email */}
              <View style={wrapperStyle('email')}>
                <Ionicons name="mail-outline" size={20} color={focusedField === 'email' ? '#6366f1' : '#9ca3af'} style={styles.icon} />
                <TextInput
                  ref={emailRef}
                  style={styles.inputText}
                  placeholder="Email universitaire"
                  placeholderTextColor="#9ca3af"
                  value={formData.email}
                  onChangeText={(v) => setFormData({ ...formData, email: v })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  returnKeyType="next"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
              </View>

              {/* Mot de passe */}
              <View style={wrapperStyle('password')}>
                <Ionicons name="lock-closed-outline" size={20} color={focusedField === 'password' ? '#6366f1' : '#9ca3af'} style={styles.icon} />
                <TextInput
                  ref={passwordRef}
                  style={styles.inputText}
                  placeholder="Mot de passe"
                  placeholderTextColor="#9ca3af"
                  value={formData.password}
                  onChangeText={(v) => setFormData({ ...formData, password: v })}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#9ca3af" />
                </TouchableOpacity>
              </View>

              {/* Indicateur de force */}
              <PasswordStrengthBar password={formData.password} />

              {/* Confirmation mot de passe */}
              <View style={[
                wrapperStyle('confirmPassword')[0],
                wrapperStyle('confirmPassword')[1],
                passwordsMismatch ? styles.inputWrapperError : null,
                passwordsMatch ? styles.inputWrapperSuccess : null,
              ]}>
                <Ionicons
                  name="shield-outline"
                  size={20}
                  color={passwordsMismatch ? '#ef4444' : passwordsMatch ? '#10b981' : '#9ca3af'}
                  style={styles.icon}
                />
                <TextInput
                  ref={confirmPasswordRef}
                  style={styles.inputText}
                  placeholder="Confirmer le mot de passe"
                  placeholderTextColor="#9ca3af"
                  value={confirmPassword}
                  onChangeText={(v) => {
                    setConfirmPassword(v);
                    setPasswordError('');
                  }}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={handleRegister}
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeBtn}>
                  <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#9ca3af" />
                </TouchableOpacity>
                {passwordsMatch && (
                  <Ionicons name="checkmark-circle" size={20} color="#10b981" style={{ marginLeft: 4 }} />
                )}
              </View>

              {/* Messages */}
              {passwordsMismatch && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#ef4444" />
                  <ThemedText style={styles.errorText}>Les mots de passe ne correspondent pas</ThemedText>
                </View>
              )}
              {passwordsMatch && (
                <View style={styles.successRow}>
                  <Ionicons name="checkmark-circle-outline" size={14} color="#10b981" />
                  <ThemedText style={styles.successText}>Les mots de passe correspondent ✓</ThemedText>
                </View>
              )}
              {!!passwordError && (
                <View style={styles.errorRow}>
                  <Ionicons name="alert-circle-outline" size={14} color="#ef4444" />
                  <ThemedText style={styles.errorText}>{passwordError}</ThemedText>
                </View>
              )}

              {/* Bouton Créer */}
              <TouchableOpacity
                style={[styles.regBtn, (loading || !!passwordsMismatch) && styles.btnDisabled]}
                onPress={handleRegister}
                disabled={loading || !!passwordsMismatch}
              >
                <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.gradientBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <>
                        <Ionicons name="person-add-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                        <ThemedText style={styles.regBtnText}>Créer mon compte</ThemedText>
                      </>
                  }
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.back()} style={styles.loginBack}>
                <ThemedText style={styles.loginBackText}>Déjà inscrit ? </ThemedText>
                <ThemedText style={styles.loginBackLink}>Se connecter</ThemedText>
              </TouchableOpacity>
            </View>

          ) : (
            /* ─── Étape vérification ─── */
            <View style={styles.formCard}>
              <View style={styles.verificationHeader}>
                <LinearGradient colors={['#ede9fe', '#ddd6fe']} style={styles.verifIconBg}>
                  <Ionicons name="mail-open-outline" size={48} color="#6366f1" />
                </LinearGradient>
                <ThemedText style={styles.verificationTitle}>Vérifiez votre e-mail</ThemedText>
                <ThemedText style={styles.verificationDesc}>
                  Un code de validation à 6 chiffres a été envoyé à :
                </ThemedText>
                <View style={styles.emailBadge}>
                  <Ionicons name="mail" size={14} color="#6366f1" style={{ marginRight: 6 }} />
                  <ThemedText style={styles.verificationEmail}>{formData.email}</ThemedText>
                </View>
              </View>

              <View style={[styles.inputWrapper, styles.inputWrapperFocused, { marginTop: 10 }]}>
                <Ionicons name="key-outline" size={20} color="#6366f1" style={styles.icon} />
                <TextInput
                  style={[styles.inputText, styles.codeInput]}
                  placeholder="_ _ _ _ _ _"
                  placeholderTextColor="#c4b5fd"
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus={false}
                />
              </View>

              <TouchableOpacity
                style={[styles.regBtn, loading && styles.btnDisabled]}
                onPress={handleVerify}
                disabled={loading}
              >
                <LinearGradient colors={['#10b981', '#059669']} style={styles.gradientBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <>
                        <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                        <ThemedText style={styles.regBtnText}>Valider mon compte</ThemedText>
                      </>
                  }
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.verifyActions}>
                <TouchableOpacity onPress={handleResendCode} disabled={loading} style={styles.actionLink}>
                  <Ionicons name="refresh-outline" size={15} color="#6366f1" style={{ marginRight: 4 }} />
                  <ThemedText style={styles.actionLinkText}>Renvoyer le code</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setStep('form')} disabled={loading} style={styles.actionLink}>
                  <Ionicons name="create-outline" size={15} color="#ef4444" style={{ marginRight: 4 }} />
                  <ThemedText style={styles.actionLinkText2}>Modifier l'e-mail</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },

  // Header fixe
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 60 : 45,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 16,
  },
  headerContent: { alignItems: 'center', marginBottom: 20 },
  headerIconWrapper: {
    width: 72, height: 72, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#fff', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },

  progressDots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 12, height: 12, borderRadius: 6 },
  dotLine: { width: 40, height: 2, backgroundColor: 'rgba(255,255,255,0.3)', marginHorizontal: 6 },
  dotLineActive: { backgroundColor: '#fff' },

  scrollContent: { padding: 20, paddingBottom: 48 },
  formCard: {
    backgroundColor: '#fff', borderRadius: 28,
    padding: 24,
    shadowColor: '#4f46e5', shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    marginTop: -16,
  },

  // Section
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, marginTop: 4 },
  sectionIconBg: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: '#ede9fe',
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  sectionLabel: { fontSize: 12, fontWeight: '800', color: '#6366f1', letterSpacing: 1.8 },

  row: { flexDirection: 'row', marginBottom: 0 },
  halfInput: { flex: 1, marginBottom: 14 },

  // Input wrapper unifié
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    height: 54,
  },
  inputWrapperFocused: {
    borderColor: '#6366f1',
    backgroundColor: '#fafaff',
  },
  inputWrapperError: {
    borderColor: '#ef4444',
    backgroundColor: '#fff5f5',
  },
  inputWrapperSuccess: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  icon: { marginRight: 12 },
  // Le TextInput doit avoir paddingVertical: 0 sur Android pour éviter les problèmes de hauteur
  inputText: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
    paddingVertical: 0,
    includeFontPadding: false,
  },
  eyeBtn: { padding: 6, marginLeft: 4 },

  // Genre
  genderRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    borderWidth: 1.5, borderColor: '#e2e8f0',
  },
  genderPrompt: { fontSize: 14, color: '#64748b', marginRight: 12, fontWeight: '600' },
  genderChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 6, paddingHorizontal: 14,
    borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0',
    marginRight: 8, backgroundColor: '#fff',
  },
  genderChipActive: { backgroundColor: '#ede9fe', borderColor: '#818cf8' },
  genderChipActiveF: { backgroundColor: '#fce7f3', borderColor: '#f9a8d4' },
  genderChipText: { fontSize: 13, color: '#9ca3af', fontWeight: '600' },
  genderChipTextActive: { color: '#4f46e5' },
  genderChipTextActiveF: { color: '#db2777' },

  // Messages
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: -6, marginBottom: 10, paddingHorizontal: 4 },
  successRow: { flexDirection: 'row', alignItems: 'center', marginTop: -6, marginBottom: 10, paddingHorizontal: 4 },
  errorText: { fontSize: 12, color: '#ef4444', marginLeft: 5, fontWeight: '600' },
  successText: { fontSize: 12, color: '#10b981', marginLeft: 5, fontWeight: '600' },

  // Bouton
  regBtn: { height: 56, borderRadius: 16, overflow: 'hidden', marginTop: 16 },
  gradientBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  regBtnText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  btnDisabled: { opacity: 0.6 },

  loginBack: { flexDirection: 'row', marginTop: 22, alignItems: 'center', justifyContent: 'center' },
  loginBackText: { color: '#94a3b8', fontSize: 14 },
  loginBackLink: { color: '#6366f1', fontSize: 14, fontWeight: '700' },

  // Vérification
  verificationHeader: { alignItems: 'center', marginBottom: 20 },
  verifIconBg: {
    width: 88, height: 88, borderRadius: 28,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  verificationTitle: { fontSize: 22, fontWeight: '900', color: '#1e293b', marginBottom: 8, textAlign: 'center' },
  verificationDesc: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20, marginBottom: 10 },
  emailBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#ede9fe', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  verificationEmail: { fontSize: 14, fontWeight: '700', color: '#6366f1' },
  codeInput: { fontSize: 22, letterSpacing: 8, fontWeight: '700', color: '#4f46e5', textAlign: 'center' },

  verifyActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 22 },
  actionLink: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  actionLinkText: { color: '#6366f1', fontWeight: '700', fontSize: 13 },
  actionLinkText2: { color: '#ef4444', fontWeight: '700', fontSize: 13 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.65)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: {
    backgroundColor: '#fff', borderRadius: 32, padding: 32,
    width: '100%', maxWidth: 360, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 30, elevation: 12,
  },
  successIconBg: {
    width: 100, height: 100, borderRadius: 32,
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#1e293b', marginBottom: 10, textAlign: 'center' },
  modalSubtitle: { fontSize: 15, color: '#64748b', textAlign: 'center', lineHeight: 23, marginBottom: 28 },
  modalBtn: { height: 52, borderRadius: 16, overflow: 'hidden', width: '100%' },
  modalBtnGradient: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  modalBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
