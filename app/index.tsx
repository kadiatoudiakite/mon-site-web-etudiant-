import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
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

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Champs requis', 'Veuillez saisir votre email et mot de passe.');
      return;
    }

    setLoading(true);
    try {
      console.log('Tentative de connexion vers:', `${API_URL}/etudiants/login`);
      const response = await fetch(`${API_URL}/etudiants/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      console.log('Statut réponse:', response.status);
      const data = await response.json();
      console.log('Données reçues:', data);

      if (data.success && data.data.token) {
        // Sauvegarder le token et les infos utilisateur
        await AsyncStorage.setItem('token', data.data.token);
        await AsyncStorage.setItem('user', JSON.stringify(data.data.user));
        
        // Redirection vers le dossier des onglets
        router.replace('/(tabs)/home');
      } else {
        Alert.alert('Erreur', data.message || 'Identifiants incorrects');
      }
    } catch (error) {
      console.error('Erreur Fetch Login:', error);
      Alert.alert('Erreur de connexion', 'Le serveur est injoignable. Vérifiez que votre ordinateur et votre téléphone sont sur le même réseau Wi-Fi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <View style={styles.logoOuter}>
              <View
                style={[styles.logoInner, { backgroundColor: '#6366f1' }]}
              >
                <ThemedText style={styles.logoText}>ST</ThemedText>
              </View>
            </View>
            <ThemedText type="title" style={styles.title}>StageTrack</ThemedText>
            <ThemedText style={styles.subtitle}>Votre avenir commence ici</ThemedText>
          </View>

          <View style={styles.card}>
            <ThemedText type="subtitle" style={styles.cardTitle}>Connexion Étudiant</ThemedText>
            
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#6366f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email universitaire"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6366f1" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <ThemedText style={styles.forgotText}>Mot de passe oublié ?</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.loginBtn, loading && styles.btnDisabled]} 
              onPress={handleLogin}
              disabled={loading}
            >
              <View
                style={[styles.gradientBtn, { backgroundColor: '#6366f1' }]}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.loginBtnText}>Se connecter</ThemedText>}
              </View>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.line} />
              <ThemedText style={styles.dividerText}>OU</ThemedText>
              <View style={styles.line} />
            </View>

            <View style={styles.footer}>
              <ThemedText style={styles.footerLabel}>Pas encore de compte ?</ThemedText>
              <TouchableOpacity onPress={() => router.push('/register')}>
                <ThemedText style={styles.registerText}>Créer mon compte</ThemedText>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  logoOuter: { padding: 4, borderRadius: 24, backgroundColor: '#f3f4f6' },
  logoInner: { width: 70, height: 70, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  logoText: { color: '#fff', fontSize: 28, fontWeight: '900' },
  title: { fontSize: 32, fontWeight: '900', marginTop: 15, color: '#1f2937' },
  subtitle: { color: '#6b7280', fontSize: 16, marginTop: 5 },
  card: { backgroundColor: '#fff', borderRadius: 32, padding: 30, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 20, elevation: 10 },
  cardTitle: { fontSize: 20, marginBottom: 25, textAlign: 'center', color: '#374151' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 16, paddingHorizontal: 16, marginBottom: 16, borderWidth: 1, borderColor: '#f3f4f6' },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 56, fontSize: 16, color: '#1f2937' },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 25 },
  forgotText: { color: '#6366f1', fontWeight: '600', fontSize: 14 },
  loginBtn: { height: 56, borderRadius: 16, overflow: 'hidden' },
  gradientBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loginBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  btnDisabled: { opacity: 0.7 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  line: { flex: 1, height: 1, backgroundColor: '#f3f4f6' },
  dividerText: { marginHorizontal: 15, color: '#9ca3af', fontSize: 12, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerLabel: { color: '#6b7280', fontSize: 14 },
  registerText: { color: '#6366f1', fontWeight: 'bold', fontSize: 14, marginLeft: 8 },
});
