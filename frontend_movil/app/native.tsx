import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { Camera } from 'expo-camera';

export default function NativeScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [statusMsg, setStatusMsg] = useState('Esperando acción...');

  // 1. Lógica de Geolocalización
  const getGeoLocation = async () => {
    setStatusMsg('Solicitando permisos de GPS...');
    let { status } = await Location.requestForegroundPermissionsAsync();
    
    if (status !== 'granted') {
      setStatusMsg('Permiso de GPS denegado');
      Alert.alert('Error', 'No se concedió permiso para la ubicación.');
      return;
    }

    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc);
    setStatusMsg('Ubicación obtenida con éxito');
  };

  // 2. Lógica de Cámara
  const testCamera = async () => {
    setStatusMsg('Solicitando permisos de Cámara...');
    const { status } = await Camera.requestCameraPermissionsAsync();
    
    if (status === 'granted') {
      setStatusMsg('Permiso de Cámara concedido');
      Alert.alert('Éxito', 'El hardware de la cámara está listo.');
    } else {
      setStatusMsg('Permiso de Cámara denegado');
      Alert.alert('Error', 'No se puede acceder a la cámara.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Taller Semana 13</Text>
      
      <View style={styles.card}>
        <Text style={styles.statusText}>Estado: {statusMsg}</Text>
      </View>

      <TouchableOpacity style={[styles.btn, {backgroundColor: '#2196F3'}]} onPress={getGeoLocation}>
        <Text style={styles.btnText}>📍 Probar Geolocalización</Text>
      </TouchableOpacity>

      {location && (
        <View style={styles.resultBox}>
          <Text>Latitud: {location.coords.latitude}</Text>
          <Text>Longitud: {location.coords.longitude}</Text>
        </View>
      )}

      <TouchableOpacity style={[styles.btn, {backgroundColor: '#4CAF50'}]} onPress={testCamera}>
        <Text style={styles.btnText}>📸 Probar Cámara</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop: 40 },
  card: { backgroundColor: '#FFF', padding: 15, borderRadius: 10, width: '100%', marginBottom: 20, borderWidth: 1, borderColor: '#DDD' },
  statusText: { color: '#333', fontWeight: '500' },
  btn: { padding: 18, borderRadius: 10, width: '100%', marginVertical: 10 },
  btnText: { color: '#FFF', textAlign: 'center', fontWeight: 'bold' },
  resultBox: { backgroundColor: '#E3F2FD', padding: 15, borderRadius: 10, width: '100%' }
});