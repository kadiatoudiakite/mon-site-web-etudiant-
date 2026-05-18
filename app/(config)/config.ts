import Constants from 'expo-constants';

/**
 * Configuration dynamique de l'URL de l'API.
 * Utilise l'adresse IP de l'hôte (votre ordinateur) détectée par Expo en développement.
 * Cela permet à l'application sur votre téléphone de toujours trouver le serveur, 
 * même si vous changez de réseau Wi-Fi.
 */

const getApiUrl = () => {
  // En mode développement, on récupère l'IP de l'ordinateur qui fait tourner le serveur
  const debuggerHost = Constants.expoConfig?.hostUri;
  // Remplacer 'localhost' par votre IP Wi-Fi actuelle car localhost échoue souvent sur émulateur/mobile
  const localhost = debuggerHost ? debuggerHost.split(':')[0] : '192.168.137.198';
  
  // URL de base de l'API (assurez-vous que votre serveur backend écoute sur toutes les interfaces, ex: 0.0.0.0)
  return `http://${localhost}:5000/api`;
};

export const API_URL = getApiUrl();

// Default export pour Expo Router
export default function ConfigRoute() { return null; }
