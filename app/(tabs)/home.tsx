import Header from '@/components/Header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { API_URL } from '../(config)/config';

const { width } = Dimensions.get('window');
const API_BASE = `${API_URL}/etudiants/offres`;
const UPLOADS_BASE = API_URL.replace('/api', ''); // ex: http://192.168.1.198:5000

export default function OffresScreen() {
  const router = useRouter();
  const [offres, setOffres] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commentingId, setCommentingId] = useState<number | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [comment, setComment] = useState('');
  const [etudiantId, setEtudiantId] = useState<number>(1);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      if (user) {
        const parsed = JSON.parse(user);
        setEtudiantId(parsed.id);
        fetchOffres(parsed.id);
      } else {
        fetchOffres(1);
      }
    } catch (e) {
      fetchOffres(1);
    }
  };

  const fetchOffres = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE}?etudiantId=${id}`);
      const data = await response.json();
      if (data.success) {
        setOffres(data.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des offres:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadComments = async (offreId: number) => {
    setLoadingComments(true);
    try {
      const res = await fetch(`${API_BASE}/${offreId}/commentaires`);
      const data = await res.json();
      if (data.success) setComments(data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = (offreId: number) => {
    if (commentingId === offreId) {
      setCommentingId(null);
      setComments([]);
    } else {
      setCommentingId(offreId);
      loadComments(offreId);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOffres(etudiantId);
  };

  const handleLike = async (offreId: number) => {
    try {
      const res = await fetch(`${API_BASE}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ etudiantId, offreId }),
      });
      const data = await res.json();
      if (data.success) {
        setOffres(prev => prev.map(o => {
          if (o.id === offreId) {
            const isAdding = data.action === 'added';
            return {
              ...o,
              is_liked: isAdding,
              likes_count: isAdding ? o.likes_count + 1 : o.likes_count - 1
            };
          }
          return o;
        }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleComment = async (offreId: number) => {
    if (!comment.trim()) return;
    try {
      await fetch(`${API_BASE}/commentaire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ etudiantId, offreId, contenu: comment.trim() }),
      });
      setComment('');
      loadComments(offreId);
      fetchOffres(etudiantId); // Update count
    } catch (error) {
      console.error(error);
    }
  };

  const getFileUri = (filename: string) => {
    if (!filename) return null;
    if (filename.startsWith('http') || filename.startsWith('data:image')) return filename;
    const cleanPath = filename.startsWith('/') ? filename : `/uploads/${filename}`;
    return `${UPLOADS_BASE}${cleanPath}`;
  };

  const isImage = (filename: string) => {
    if (!filename) return false;
    return /\.(jpg|jpeg|png|gif|webp)$/i.test(filename);
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#6366f1" />
        <ThemedText style={{ marginTop: 15, color: '#666', fontWeight: '600' }}>Chargement des offres...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <Header />
      
      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
      >
        {offres.map((offre) => (
          <View key={offre.id} style={styles.card}>
            {/* Header Offre */}
            <View style={styles.publisherRow}>
              <View style={styles.avatarContainer}>
                {(offre.entreprise_logo || offre.universite_logo) ? (
                  <Image 
                    source={{ uri: getFileUri(offre.entreprise_logo || offre.universite_logo)! }} 
                    style={{ width: '100%', height: '100%', borderRadius: 14 }} 
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons 
                    name={offre.id_entreprise ? "business" : "school"} 
                    size={24} 
                    color="#6366f1" 
                  />
                )}
              </View>
              <View style={styles.publisherMeta}>
                <ThemedText style={styles.publisherName}>
                  {offre.entreprise_nom || offre.universite_nom || "Organisme"}
                </ThemedText>
                <ThemedText style={styles.publisherType}>
                  {offre.id_entreprise ? "Entreprise" : "Université"} • {offre.domaine_nom}
                </ThemedText>
              </View>
              <View style={styles.statutBadge}>
                 <ThemedText style={styles.statutText}>{offre.statut}</ThemedText>
              </View>
            </View>

            {/* Contenu de l'Offre - Cliquable pour détails */}
            <TouchableOpacity 
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/offre-details', params: { id: offre.id } })}
            >
              <View style={styles.offerBody}>
                <ThemedText style={styles.offerTitle}>{offre.titre}</ThemedText>
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={14} color="#64748b" />
                    <ThemedText style={styles.metaText}>{offre.duree || '6 mois'}</ThemedText>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="eye-outline" size={14} color="#64748b" />
                    <ThemedText style={styles.metaText}>{offre.vue_compteur || 0} vues</ThemedText>
                  </View>
                </View>
                <ThemedText style={styles.offerDescription} numberOfLines={3}>
                  {offre.description}
                </ThemedText>
              </View>

              {/* Média */}
              <View style={styles.mediaContainer}>
                {offre.fichier ? (
                  isImage(offre.fichier) ? (
                    <Image
                      source={{ uri: getFileUri(offre.fichier)! }}
                      style={styles.offerImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.docButton}>
                      <Ionicons name="document-text" size={32} color="#6366f1" />
                      <View style={{ marginLeft: 12 }}>
                         <ThemedText style={styles.docLabel}>Document de l'offre</ThemedText>
                         <ThemedText style={styles.docSub}>Cliquer pour consulter les détails</ThemedText>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#94a3b8" style={{ marginLeft: 'auto' }} />
                    </View>
                  )
                ) : (
                  <View style={styles.noImagePlaceholder}>
                    <Ionicons name="briefcase-outline" size={40} color="#cbd5e1" />
                    <ThemedText style={styles.placeholderText}>Aucun média joint</ThemedText>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            {/* Statistiques Engagement */}
            <View style={styles.engagementRow}>
              <View style={styles.statGroup}>
                <Ionicons name="heart" size={12} color="#ef4444" />
                <ThemedText style={styles.engagementText}> {offre.likes_count || 0}</ThemedText>
              </View>
              <TouchableOpacity onPress={() => toggleComments(offre.id)}>
                <ThemedText style={styles.engagementText}>
                  {offre.comments_count || 0} commentaires
                </ThemedText>
              </TouchableOpacity>
            </View>

            {/* Boutons Action */}
            <View style={styles.interactionBar}>
              <TouchableOpacity style={styles.interactionBtn} onPress={() => handleLike(offre.id)}>
                <Ionicons
                  name={offre.is_liked ? "heart" : "heart-outline"}
                  size={22}
                  color={offre.is_liked ? "#ef4444" : "#64748b"}
                />
                <ThemedText style={[styles.interactionLabel, offre.is_liked && { color: '#ef4444' }]}>Aimer</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.interactionBtn}
                onPress={() => toggleComments(offre.id)}
              >
                <Ionicons 
                  name={commentingId === offre.id ? "chatbubble" : "chatbubble-outline"} 
                  size={22} 
                  color={commentingId === offre.id ? "#6366f1" : "#64748b"} 
                />
                <ThemedText style={[styles.interactionLabel, commentingId === offre.id && { color: '#6366f1' }]}>Commenter</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.applyActionBtn}
                onPress={() => router.push({
                  pathname: '/postuler',
                  params: { offreId: offre.id, titre: offre.titre }
                })}
              >
                <ThemedText style={styles.applyActionText}>Postuler</ThemedText>
              </TouchableOpacity>
            </View>

            {/* Section Commentaires */}
            {commentingId === offre.id && (
              <View style={styles.commentSection}>
                <View style={styles.commentList}>
                  {loadingComments ? (
                    <ActivityIndicator size="small" color="#6366f1" style={{ marginVertical: 10 }} />
                  ) : (
                    comments.map((item, idx) => (
                      <View key={idx} style={styles.commentItem}>
                        <View style={styles.commentAvatar}>
                          {item.etudiant_photo ? (
                            <Image 
                              source={{ uri: getFileUri(item.etudiant_photo)! }} 
                              style={{ width: '100%', height: '100%', borderRadius: 16 }} 
                              resizeMode="cover"
                            />
                          ) : (
                            <ThemedText style={styles.avatarText}>{item.etudiant_nom?.[0]}</ThemedText>
                          )}
                        </View>
                        <View style={styles.commentBubble}>
                          <ThemedText style={styles.commentUser}>{item.etudiant_nom}</ThemedText>
                          <ThemedText style={styles.commentText}>{item.contenu}</ThemedText>
                        </View>
                      </View>
                    ))
                  )}
                  {comments.length === 0 && !loadingComments && (
                    <ThemedText style={styles.noComments}>Soyez le premier à commenter !</ThemedText>
                  )}
                </View>

                <View style={styles.commentInputBox}>
                  <TextInput
                    style={styles.commentTextInput}
                    placeholder="Écrire un commentaire..."
                    value={comment}
                    onChangeText={setComment}
                    multiline
                  />
                  <TouchableOpacity onPress={() => handleComment(offre.id)} style={styles.sendIconBtn}>
                    <Ionicons name="send" size={20} color="#6366f1" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  content: { padding: 12, paddingBottom: 100 },

  card: { backgroundColor: '#fff', borderRadius: 24, marginBottom: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 4, borderWidth: 1, borderColor: '#f1f5f9' },
  publisherRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  avatarContainer: { width: 45, height: 45, borderRadius: 14, backgroundColor: '#f5f3ff', justifyContent: 'center', alignItems: 'center' },
  publisherMeta: { flex: 1, marginLeft: 12 },
  publisherName: { fontSize: 15, fontWeight: '800', color: '#1e293b' },
  publisherType: { fontSize: 11, color: '#94a3b8', marginTop: 2, fontWeight: '700', textTransform: 'uppercase' },
  statutBadge: { backgroundColor: '#f0fdf4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statutText: { color: '#16a34a', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },

  offerBody: { marginBottom: 15 },
  offerTitle: { fontSize: 19, fontWeight: '900', color: '#1e293b', marginBottom: 6 },
  metaRow: { flexDirection: 'row', gap: 15, marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  offerDescription: { fontSize: 14, color: '#475569', lineHeight: 22, fontWeight: '500' },

  mediaContainer: { borderRadius: 16, overflow: 'hidden', marginBottom: 15, backgroundColor: '#f8fafc' },
  offerImage: { width: '100%', height: 220 },
  docButton: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#f5f3ff', borderRadius: 16, borderWidth: 1, borderColor: '#e0e7ff' },
  docLabel: { fontSize: 14, fontWeight: '800', color: '#1e293b' },
  docSub: { fontSize: 11, color: '#6366f1', fontWeight: '700', marginTop: 2 },
  noImagePlaceholder: { height: 100, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#94a3b8', fontSize: 12, fontWeight: '700', marginTop: 8 },

  engagementRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', marginBottom: 10 },
  statGroup: { flexDirection: 'row', alignItems: 'center' },
  engagementText: { fontSize: 12, color: '#64748b', fontWeight: '600' },

  interactionBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  interactionBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  interactionLabel: { marginLeft: 8, fontSize: 13, fontWeight: '700', color: '#64748b' },

  applyActionBtn: { backgroundColor: '#6366f1', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
  applyActionText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  // Section Commentaires
  commentSection: { marginTop: 15, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 15 },
  commentList: { marginBottom: 15 },
  commentItem: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 12, fontWeight: 'bold', color: '#64748b' },
  commentBubble: { flex: 1, backgroundColor: '#f1f5f9', padding: 10, borderRadius: 18 },
  commentUser: { fontSize: 13, fontWeight: '800', color: '#1e293b', marginBottom: 2 },
  commentText: { fontSize: 13, color: '#475569', lineHeight: 18 },
  noComments: { textAlign: 'center', color: '#94a3b8', fontSize: 12, marginVertical: 10, fontStyle: 'italic' },

  commentInputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 15, paddingHorizontal: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  commentTextInput: { flex: 1, paddingVertical: 10, fontSize: 13, fontWeight: '600', color: '#1e293b' },
  sendIconBtn: { padding: 8 },
});