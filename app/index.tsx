import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Champs requis', 'Veuillez saisir votre email et mot de passe.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (data.success && data.data.token) {
        await AsyncStorage.setItem('token', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
        router.replace('/(tabs)/home');
      } else {
        Alert.alert('Erreur', data.message || 'Identifiants incorrects');
      }
    } catch (error) {
      Alert.alert('Erreur de connexion', 'Le serveur est injoignable. Vérifiez votre connexion réseau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >

          {/* ── Hero gradient ── */}
          <LinearGradient colors={['#4f46e5', '#7c3aed', '#a855f7']} style={styles.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            {/* Decorative circles */}
            <View style={styles.circle1} />
            <View style={styles.circle2} />

            <View style={styles.logoWrapper}>
              <LinearGradient colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']} style={styles.logoGlass}>
                <ThemedText style={styles.logoText}>ST</ThemedText>
              </LinearGradient>
            </View>
            <ThemedText style={styles.heroTitle}>StageTrack</ThemedText>
            <ThemedText style={styles.heroSub}>Portail Étudiant · Stages & Candidatures</ThemedText>

            {/* Feature pills */}
            <View style={styles.pillRow}>
              {['🎓 Offres', '📄 Candidatures', '📊 Suivi'].map((p) => (
                <View key={p} style={styles.pill}>
                  <ThemedText style={styles.pillText}>{p}</ThemedText>
                </View>
              ))}
            </View>
          </LinearGradient>

          {/* ── Login Card ── */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardAccent} />
              <ThemedText style={styles.cardTitle}>Connexion Étudiant</ThemedText>
            </View>
            <ThemedText style={styles.cardSub}>Accédez à votre espace personnel</ThemedText>

            {/* Email */}
            <View style={[styles.inputWrapper, focusedField === 'email' && styles.inputWrapperFocused]}>
              <Ionicons name="mail-outline" size={20} color={focusedField === 'email' ? '#6366f1' : '#94a3b8'} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email universitaire"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                placeholderTextColor="#94a3b8"
                returnKeyType="next"
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
              {email.includes('@') && <Ionicons name="checkmark-circle" size={18} color="#10b981" />}
            </View>

            {/* Password */}
            <View style={[styles.inputWrapper, focusedField === 'password' && styles.inputWrapperFocused]}>
              <Ionicons name="lock-closed-outline" size={20} color={focusedField === 'password' ? '#6366f1' : '#94a3b8'} style={styles.inputIcon} />
              <TextInput
                ref={passwordRef}
                style={styles.input}
                placeholder="Mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                placeholderTextColor="#94a3b8"
                returnKeyType="done"
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <ThemedText style={styles.forgotText}>Mot de passe oublié ?</ThemedText>
            </TouchableOpacity>

            {/* Login button */}
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.gradientBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <>
                      <Ionicons name="log-in-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                      <ThemedText style={styles.loginBtnText}>Se connecter</ThemedText>
                    </>
                }
              </LinearGradient>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.line} />
              <ThemedText style={styles.dividerText}>OU</ThemedText>
              <View style={styles.line} />
            </View>

            {/* Register link */}
            <TouchableOpacity style={styles.registerCard} onPress={() => router.push('/register')}>
              <Ionicons name="person-add-outline" size={20} color="#6366f1" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.registerCardTitle}>Nouveau sur StageTrack ?</ThemedText>
                <ThemedText style={styles.registerCardSub}>Créez votre compte étudiant gratuitement</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6366f1" />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <ThemedText style={styles.footerNote}>
            🔒 Connexion sécurisée · Données protégées
          </ThemedText>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scrollContent: { flexGrow: 1 },

  // Hero
  hero: {
    paddingTop: Platform.OS === 'ios' ? 70 : 55,
    paddingBottom: 55,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  circle1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.06)', top: -60, right: -60 },
  circle2: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.06)', bottom: 10, left: -40 },
  logoWrapper: { marginBottom: 16 },
  logoGlass: { width: 80, height: 80, borderRadius: 26, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  logoText: { color: '#fff', fontSize: 30, fontWeight: '900' },
  heroTitle: { fontSize: 30, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.78)', marginTop: 6, marginBottom: 20, textAlign: 'center' },
  pillRow: { flexDirection: 'row', gap: 8 },
  pill: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Card
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: -24,
    borderRadius: 28,
    padding: 28,
    shadowColor: '#4f46e5',
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  cardAccent: { width: 4, height: 22, borderRadius: 2, backgroundColor: '#6366f1', marginRight: 10 },
  cardTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b' },
  cardSub: { fontSize: 13, color: '#94a3b8', marginBottom: 24, fontWeight: '500', marginLeft: 14 },

  // Inputs
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    height: 56,
  },
  inputWrapperFocused: {
    borderColor: '#6366f1',
    backgroundColor: '#fafaff',
  },
  inputIcon: { marginRight: 12 },
  // paddingVertical: 0 et includeFontPadding: false = fix critique Android
  input: {
    flex: 1,
    fontSize: 15,
    color: '#1e293b',
    paddingVertical: 0,
    includeFontPadding: false,
  },

  forgotBtn: { alignSelf: 'flex-end', marginBottom: 22, marginTop: -2 },
  forgotText: { color: '#6366f1', fontWeight: '700', fontSize: 13 },

  loginBtn: { height: 56, borderRadius: 16, overflow: 'hidden', marginBottom: 4 },
  gradientBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  loginBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  btnDisabled: { opacity: 0.65 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
  line: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  dividerText: { marginHorizontal: 14, color: '#94a3b8', fontSize: 12, fontWeight: '700' },

  registerCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f5f3ff', borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: '#ede9fe',
  },
  registerCardTitle: { fontSize: 14, fontWeight: '800', color: '#4f46e5' },
  registerCardSub: { fontSize: 12, color: '#7c3aed', marginTop: 2 },

  footerNote: { textAlign: 'center', color: '#94a3b8', fontSize: 12, marginVertical: 24, fontWeight: '500' },
});
