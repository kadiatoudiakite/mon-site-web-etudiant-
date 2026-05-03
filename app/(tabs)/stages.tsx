import React from 'react';
import { ScrollView, View, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import Header from '../../components/Header';
import { Ionicons } from '@expo/vector-icons';

export default function StagesScreen() {
  return (
    <ThemedView style={styles.container}>
      <Header />
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>Gestion de Stage</ThemedText>
        
        <View style={styles.currentStageCard}>
          <ThemedText style={styles.label}>Stage Actuel</ThemedText>
          <ThemedText type="subtitle" style={styles.stageTitle}>Développeur Front-end</ThemedText>
          <ThemedText style={styles.companyName}>TechNova SARL</ThemedText>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: '45%' }]} />
            </View>
            <ThemedText style={styles.progressText}>Semaine 4 / 12</ThemedText>
          </View>
        </View>

        <View style={styles.grid}>
          <TouchableOpacity style={styles.gridItem}>
            <Ionicons name="journal" size={30} color="#6366f1" />
            <ThemedText style={styles.gridLabel}>Journal de bord</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gridItem}>
            <Ionicons name="people" size={30} color="#6366f1" />
            <ThemedText style={styles.gridLabel}>Maître de stage</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 100 },
  sectionTitle: { marginBottom: 20 },
  currentStageCard: { backgroundColor: '#6366f1', borderRadius: 25, padding: 25, marginBottom: 25 },
  label: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  stageTitle: { color: '#fff', marginTop: 10 },
  companyName: { color: 'rgba(255,255,255,0.9)', marginTop: 5 },
  progressContainer: { marginTop: 25 },
  progressBar: { height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 4 },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 4 },
  progressText: { color: '#fff', fontSize: 12, marginTop: 10, textAlign: 'right' },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  gridItem: { width: '48%', backgroundColor: '#fff', padding: 20, borderRadius: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  gridLabel: { marginTop: 10, fontSize: 12, fontWeight: 'bold' },
});
