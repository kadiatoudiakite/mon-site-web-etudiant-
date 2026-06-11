import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react'; // Ajout de useRef
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';
import { API_URL } from './(config)/config';

const getFileUri = (path: string) => {
  if (!path) return 'https://via.placeholder.com/150';
  if (path.startsWith('http')) return path;
  return `${API_URL.replace('/api', '')}${path}`;
};

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'Erreur inconnue';
};

export default function ProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string>('');
  
  const [filieres, setFilieres] = useState<any[]>([]);
  const [niveaux, setNiveaux] = useState<any[]>([]);
  const [showPicker, setShowPicker] = useState<{type: 'filiere' | 'niveau', visible: boolean}>({type: 'filiere', visible: false});

  // Refs pour la navigation entre les champs
  const telephoneRef = useRef<TextInput>(null);
  const communeRef = useRef<TextInput>(null);
  const quartierRef = useRef<TextInput>(null);
  const nomPereRef = useRef<TextInput>(null);
  const nomMereRef = useRef<TextInput>(null);

  useEffect(() => {
    loadTokenAndProfile();
    fetchLists();
  }, []);

  const loadTokenAndProfile = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        Alert.alert('Erreur', 'Token non trouvé. Veuillez vous reconnecter.');
        router.replace('/');
        return;
      }
      
      setToken(storedToken);
      fetchProfile(storedToken);
    } catch (error) {
      console.error('Erreur lors du chargement du token:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations');
    }
  };

  const fetchProfile = async (authToken: string) => {
    try {
      const response = await fetch(`${API_URL}/etudiants/profil/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await response.json() as { success?: boolean; message?: string; data?: any };
      if (data.success) {
        setUser(data.data);
        await AsyncStorage.setItem('user', JSON.stringify(data.data));
      } else {
        Alert.alert('Erreur', data.message || 'Impossible de charger le profil');
      }
    } catch (error: unknown) {
      console.error('Erreur fetchProfile', error);
      Alert.alert('Erreur', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchLists = async () => {
    try {
      const [resF, resN] = await Promise.all([
        fetch(`${API_URL}/etudiants/filieres`),
        fetch(`${API_URL}/etudiants/niveaux`)
      ]);
      const dataF = await resF.json();
      const dataN = await resN.json();
      if (dataF.success) setFilieres(dataF.data);
      if (dataN.success) setNiveaux(dataN.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePickImage = async () => {
    Alert.alert(
      'Photo de profil',
      'Comment souhaitez-vous ajouter votre photo ?',
      [
        {
          text: 'Prendre une photo',
          onPress: handleCameraLaunch,
        },
        {
          text: 'Choisir dans la galerie',
          onPress: handleLibraryLaunch,
        },
        {
          text: 'Annuler',
          style: 'cancel',
        },
      ]
    );
  };

  const handleCameraLaunch = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', "Nous avons besoin de l'accès à l'appareil photo pour prendre une photo.");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        uploadPhoto(asset.uri, asset.mimeType || undefined, asset.fileName || undefined);
      }
    } catch (err: unknown) {
      console.error('Erreur appareil photo', err);
      Alert.alert('Erreur', getErrorMessage(err));
    }
  };

  const handleLibraryLaunch = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', "Nous avons besoin de l'accès à la galerie pour choisir une photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        uploadPhoto(asset.uri, asset.mimeType || undefined, asset.fileName || undefined);
      }
    } catch (err: unknown) {
      console.error('Erreur bibliothèque d\'images', err);
      Alert.alert('Erreur', getErrorMessage(err));
    }
  };

  const uploadPhoto = async (uri: string, selectedMimeType?: string, selectedFileName?: string) => {
    if (!token) {
      Alert.alert('Erreur', 'Token non trouvé. Veuillez vous reconnecter.');
      return;
    }

    setSaving(true);
    const formData = new FormData();
    
    // Extraire l'extension de manière robuste
    let fileType = 'jpg';
    if (selectedFileName) {
      const parts = selectedFileName.split('.');
      if (parts.length > 1) fileType = parts[parts.length - 1].toLowerCase();
    } else {
      const parts = uri.split('.');
      if (parts.length > 1) fileType = parts[parts.length - 1].toLowerCase();
    }
    
    // Si fileType n'est pas standard, on le déduit du type MIME si possible
    if (selectedMimeType && !['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileType)) {
      const parts = selectedMimeType.split('/');
      if (parts.length > 1) {
        const ext = parts[1];
        fileType = ext === 'jpeg' ? 'jpg' : ext;
      }
    }

    const mimeType = selectedMimeType || `image/${fileType === 'jpg' ? 'jpeg' : fileType}`;
    const filename = selectedFileName || `photo_${Date.now()}.${fileType}`;

    try {
      formData.append('photo', {
        uri: Platform.OS === 'android' ? uri : uri.replace('file://', ''),
        name: filename,
        type: mimeType,
      } as any);
      
    } catch (e) {
      console.error('Erreur préparation photo pour upload', e);
      Alert.alert('Erreur', "Impossible de préparer l'image pour l'upload");
      setSaving(false);
      return;
    }

    try {
      console.log('Uploading to', `${API_URL}/etudiants/profil/me/photo`, 'token present?', !!token);
      const response = await fetch(`${API_URL}/etudiants/profil/me/photo`, {
        method: 'PUT',
        body: formData,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('Upload response status:', response.status);
      const data = await response.json();
      if (data.success) {
        setUser({ ...user, photo: data.photo });
        
        // Mettre à jour le stockage local
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          const userObj = JSON.parse(storedUser);
          userObj.photo = data.photo;
          await AsyncStorage.setItem('user', JSON.stringify(userObj));
        }

        Alert.alert('Succès', 'Photo de profil mise à jour !');
      } else {
        Alert.alert('Erreur', data.message || 'Échec de l\'upload');
      }
    } catch (error: unknown) {
      console.error('Upload error', error);
      Alert.alert('Erreur', `Erreur réseau lors de l'upload: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('token');
              await AsyncStorage.removeItem('user');
              router.replace('/');
            } catch (err: unknown) {
              console.error('Erreur déconnexion', err);
              Alert.alert('Erreur', 'Impossible de se déconnecter');
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (!token) {
      Alert.alert('Erreur', 'Token non trouvé. Veuillez vous reconnecter.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/etudiants/profil/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(user),
      });
      const data = await response.json() as { success?: boolean; message?: string };
      if (data.success) {
        setEditing(false);
        Alert.alert('Succès', 'Profil mis à jour !');
        await fetchProfile(token); // Correction: attendre la fin de fetchProfile
      } else {
        Alert.alert('Erreur', data.message || 'Impossible de sauvegarder');
      }
    } catch (error: unknown) {
      console.error('Save error', error);
      Alert.alert('Erreur', getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return (
    <ThemedView style={styles.centered}><ActivityIndicator size="large" color="#6366f1" /></ThemedView>
  );

  // Correction : Déplacer SelectionModal en dehors du rendu principal ou le définir comme composant séparé
  const SelectionModal = () => (
    <Modal visible={showPicker.visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <ThemedText style={styles.modalTitle}>Choisir {showPicker.type === 'filiere' ? 'votre filière' : 'votre niveau'}</ThemedText>
          <FlatList
            data={showPicker.type === 'filiere' ? filieres : niveaux}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity 
                key={item.id}
                style={styles.modalItem}
                onPress={() => {
                  if (showPicker.type === 'filiere') {
                    setUser({...user, id_filiere: item.id, filiere_nom: item.nom, departement_nom: item.departement_nom});
                  } else {
                    setUser({...user, id_niveau: item.id, niveau_libelle: item.libelle});
                  }
                  setShowPicker({...showPicker, visible: false});
                }}
              >
                <ThemedText style={styles.modalItemText}>{item.nom || item.libelle}</ThemedText>
                {((showPicker.type === 'filiere' && user.id_filiere === item.id) || 
                  (showPicker.type === 'niveau' && user.id_niveau === item.id)) && (
                  <Ionicons name="checkmark-circle" size={20} color="#6366f1" />
                )}
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.closeBtn} onPress={() => setShowPicker({...showPicker, visible: false})}>
            <ThemedText style={styles.closeBtnText}>Fermer</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // Correction : Définir InfoRow avant son utilisation ou utiliser React.memo si nécessaire
  const InfoRow = ({ label, value, icon, field, isSelect, keyboardType = 'default', inputRef, returnKeyType = 'next', onSubmitEditing, isLastField = false }: any) => (
    <View style={styles.infoRow}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={20} color="#6366f1" />
      </View>
      <View style={styles.infoTextContainer}>
        <ThemedText style={styles.infoLabel}>{label}</ThemedText>
        {editing && field ? (
          isSelect ? (
            <TouchableOpacity 
              style={styles.selectBox} 
              onPress={() => setShowPicker({type: field === 'id_filiere' ? 'filiere' : 'niveau', visible: true})}
            >
              <ThemedText style={styles.infoValue}>{value || 'Sélectionner...'}</ThemedText>
              <Ionicons name="chevron-down" size={16} color="#6366f1" />
            </TouchableOpacity>
          ) : (
            <TextInput 
              ref={inputRef}
              style={styles.editInput} 
              value={value || ''} 
              keyboardType={keyboardType}
              returnKeyType={returnKeyType}
              onSubmitEditing={isLastField ? () => Keyboard.dismiss() : onSubmitEditing}
              onChangeText={(text) => setUser({...user, [field]: text})}
              blurOnSubmit={isLastField}
            />
          )
        ) : (
          <ThemedText style={styles.infoValue}>{value || 'Non renseigné'}</ThemedText>
        )}
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SelectionModal />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.profileHeaderContent}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: getFileUri(user.photo) }} style={styles.avatar} />
              <TouchableOpacity style={styles.editAvatarBtn} onPress={handlePickImage} disabled={saving}>
                {saving ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="camera" size={18} color="#fff" />}
              </TouchableOpacity>
            </View>
            <ThemedText style={styles.userName}>{user.prenom} {user.nom}</ThemedText>
            <View style={styles.badgeMatricule}>
              <ThemedText style={styles.userMatricule}>{user.matricule}</ThemedText>
            </View>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="school" size={20} color="#6366f1" />
              <ThemedText style={styles.sectionTitle}>Parcours Académique</ThemedText>
            </View>
            <View style={styles.card}>
              <InfoRow label="Département" value={user.departement_nom} icon="business-outline" />
              <InfoRow label="Filière" value={user.filiere_nom} icon="book-outline" field="id_filiere" isSelect />
              <InfoRow label="Niveau" value={user.niveau_libelle} icon="stats-chart-outline" field="id_niveau" isSelect />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="call" size={20} color="#6366f1" />
              <ThemedText style={styles.sectionTitle}>Coordonnées</ThemedText>
            </View>
            <View style={styles.card}>
              <InfoRow label="Email" value={user.email} icon="mail-outline" />
              <InfoRow 
                label="Téléphone" 
                value={user.telephone} 
                icon="phone-portrait-outline" 
                field="telephone" 
                keyboardType="phone-pad"
                inputRef={telephoneRef}
                onSubmitEditing={() => communeRef.current?.focus()}
              />
              <View style={styles.locationContainer}>
                <InfoRow 
                  label="Commune" 
                  value={user.commune} 
                  icon="location-outline" 
                  field="commune"
                  inputRef={communeRef}
                  onSubmitEditing={() => quartierRef.current?.focus()}
                />
                <View style={styles.divider} />
                <InfoRow 
                  label="Quartier" 
                  value={user.quartier} 
                  icon="navigate-outline" 
                  field="quartier"
                  inputRef={quartierRef}
                  onSubmitEditing={() => nomPereRef.current?.focus()}
                />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person" size={20} color="#6366f1" />
              <ThemedText style={styles.sectionTitle}>Filiation & État-civil</ThemedText>
            </View>
            <View style={styles.card}>
              <InfoRow label="Sexe" value={user.sexe === 'M' ? 'Masculin' : 'Féminin'} icon="male-female-outline" />
              <InfoRow 
                label="Nom du Père" 
                value={user.nom_pere} 
                icon="person-outline" 
                field="nom_pere"
                inputRef={nomPereRef}
                onSubmitEditing={() => nomMereRef.current?.focus()}
              />
              <InfoRow 
                label="Nom de la Mère" 
                value={user.nom_mere} 
                icon="person-outline" 
                field="nom_mere"
                inputRef={nomMereRef}
                returnKeyType="done"
                onSubmitEditing={() => {
                  Keyboard.dismiss();
                }}
              />
            </View>
          </View>

          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={[styles.mainBtn, editing ? styles.saveBtn : styles.editBtn]} 
              onPress={editing ? handleSave : () => setEditing(true)}
              activeOpacity={0.8}
            >
              {saving ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name={editing ? "checkmark-done-circle" : "create"} size={22} color="#fff" />
                  <ThemedText style={styles.btnText}>{editing ? "Confirmer les changements" : "Modifier mon profil"}</ThemedText>
                </>
              )}
            </TouchableOpacity>
            {editing && (
              <TouchableOpacity style={styles.cancelBtn} onPress={() => {
                setEditing(false); 
                fetchProfile(token);
              }}>
                <ThemedText style={styles.cancelBtnText}>Annuler édition</ThemedText>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.logoutSection}>
            <TouchableOpacity 
              style={styles.logoutCard} 
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.logoutIconBox}>
                <Ionicons name="log-out" size={20} color="#ef4444" />
              </View>
              <ThemedText style={styles.logoutText}>Se déconnecter</ThemedText>
              <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
            </TouchableOpacity>
          </View>

          <View style={{ height: 50 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
    paddingTop: 60, 
    paddingBottom: 40, 
    borderBottomLeftRadius: 40, 
    borderBottomRightRadius: 40, 
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10
  },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  profileHeaderContent: { alignItems: 'center' },
  avatarContainer: { position: 'relative', marginBottom: 20 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: '#fff' },
  editAvatarBtn: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#4f46e5', width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' },
  userName: { color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  badgeMatricule: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 8 },
  userMatricule: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 25 },
  section: { marginBottom: 30 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15, marginLeft: 5 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#1e293b' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 15, elevation: 3 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10 },
  iconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  infoTextContainer: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: '800', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, color: '#334155', marginTop: 3, fontWeight: '600' },
  editInput: { fontSize: 15, color: '#6366f1', marginTop: 3, padding: 0, fontWeight: '700', borderBottomWidth: 1, borderBottomColor: '#6366f1' },
  selectBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 },
  locationContainer: { borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginHorizontal: 15 },
  actionSection: { marginTop: 10, gap: 12 },
  mainBtn: { height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, shadowColor: '#6366f1', shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  editBtn: { backgroundColor: '#6366f1' },
  saveBtn: { backgroundColor: '#10b981' },
  btnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  cancelBtn: { height: 50, justifyContent: 'center', alignItems: 'center' },
  cancelBtnText: { color: '#ef4444', fontWeight: '800', fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 25, maxHeight: '80%' },
  modalHandle: { width: 40, height: 5, backgroundColor: '#e2e8f0', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900', color: '#1e293b', marginBottom: 20, textAlign: 'center' },
  modalItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  modalItemText: { fontSize: 16, fontWeight: '600', color: '#334155' },
  closeBtn: { marginTop: 20, padding: 18, alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 20 },
  closeBtnText: { fontWeight: '800', color: '#6366f1', fontSize: 16 },
  logoutSection: {
    marginTop: 25,
    marginBottom: 10,
  },
  logoutCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 15,
    elevation: 3,
  },
  logoutIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#fef2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoutText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#ef4444',
  }
});