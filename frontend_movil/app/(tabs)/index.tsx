import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { CameraView, useCameraPermissions } from 'expo-camera';

export default function HomeScreen() {
  // --- ESTADOS DE LA APLICACIÓN ---
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [statusMsg, setStatusMsg] = useState('Sistema Inicializado');
  const [camaraEncendida, setCamaraEncendida] = useState(false);
  const [tipoCamara, setTipoCamara] = useState<'front' | 'back'>('front');
  const [cargandoGps, setCargandoGps] = useState(false);
  
  const cameraRef = useRef<any>(null); 
  const [permission, requestPermission] = useCameraPermissions();

  // --- 1. GESTIÓN DE GEOLOCALIZACIÓN ---
  const getGeoLocation = async () => {
    setCargandoGps(true);
    setStatusMsg('Verificando permisos de GPS...');
    
    try {
      // Petición dinámica de permisos (Punto B del taller)
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert("Permiso Denegado", "Se requiere acceso al GPS para esta funcionalidad.");
        setStatusMsg('GPS Bloqueado');
        setCargandoGps(false);
        return;
      }

      setStatusMsg('Obteniendo coordenadas...');
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation(loc);
      setStatusMsg('Ubicación obtenida con éxito');
    } catch (error) {
      Alert.alert("Error", "No se pudo conectar con el sensor GPS.");
      setStatusMsg('Error de Sensor');
    } finally {
      setCargandoGps(false);
    }
  };

  // --- 2. GESTIÓN DE CÁMARA (ENCENDIDO/APAGADO) ---
  const toggleCamara = async () => {
    if (!camaraEncendida) {
      const { status } = await requestPermission();
      if (status === 'granted') {
        setCamaraEncendida(true);
        setStatusMsg('Cámara Activada');
      } else {
        Alert.alert("Seguridad", "Permiso de cámara necesario.");
      }
    } else {
      setCamaraEncendida(false);
      setStatusMsg('Hardware liberado (Apagado)');
    }
  };

  const cambiarCamara = () => {
    setTipoCamara(prev => (prev === 'front' ? 'back' : 'front'));
    setStatusMsg(`Cámara: ${tipoCamara === 'front' ? 'Trasera' : 'Frontal'}`);
  };

  const tomarFoto = async () => {
    if (cameraRef.current && camaraEncendida) {
      try {
        setStatusMsg('Procesando imagen...');
        const foto = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        Alert.alert("📸 Captura Exitosa", "Imagen guardada en caché temporal.");
        setStatusMsg('Captura completada');
      } catch (error) {
        Alert.alert("Error", "Fallo al disparar el obturador.");
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>APP JUAN GREFA</Text>
        
        {/* PANEL DE ESTADO */}
        <View style={styles.card}>
          <Text style={styles.statusLabel}>MONITOR DE HARDWARE:</Text>
          <Text style={styles.statusValue}>{statusMsg}</Text>
        </View>

        {/* VISOR DE CÁMARA CON GESTIÓN DE CICLO DE VIDA */}
        <View style={styles.cameraContainer}>
          {camaraEncendida && permission?.granted ? (
            <CameraView 
              ref={cameraRef} 
              style={styles.camera} 
              facing={tipoCamara} 
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>📷 SENSOR DESACTIVADO</Text>
            </View>
          )}
        </View>

        {/* CONTROLES DE CÁMARA */}
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.btn, camaraEncendida ? styles.btnRed : styles.btnGreen]} 
            onPress={toggleCamara}
          >
            <Text style={styles.btnText}>{camaraEncendida ? "Apagar Cámara" : "Encender Cámara"}</Text>
          </TouchableOpacity>

          {camaraEncendida && (
            <TouchableOpacity style={[styles.btn, styles.btnOrange]} onPress={cambiarCamara}>
              <Text style={styles.btnText}>🔄 Girar</Text>
            </TouchableOpacity>
          )}
        </View>

        {camaraEncendida && (
          <TouchableOpacity style={[styles.btn, styles.btnCapture]} onPress={tomarFoto}>
            <Text style={styles.btnText}>📸 CAPTURAR AHORA</Text>
          </TouchableOpacity>
        )}

        {/* CONTROLES DE GPS */}
        <View style={styles.divider} />
        
        <TouchableOpacity style={[styles.btn, styles.btnBlue]} onPress={getGeoLocation} disabled={cargandoGps}>
          {cargandoGps ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>📍 OBTENER COORDENADAS GPS</Text>}
        </TouchableOpacity>

        {location && (
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>LATITUD: {location.coords.latitude}</Text>
            <Text style={styles.resultText}>LONGITUD: {location.coords.longitude}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { padding: 20, alignItems: 'center' },
  header: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A', marginVertical: 20 },
  card: { backgroundColor: '#F8F9FA', padding: 15, borderRadius: 15, width: '100%', marginBottom: 20, borderWidth: 1, borderColor: '#E9ECEF' },
  statusLabel: { fontSize: 10, color: '#6C757D', letterSpacing: 1 },
  statusValue: { fontSize: 16, color: '#28A745', fontWeight: 'bold', marginTop: 5 },
  cameraContainer: { width: '100%', height: 350, borderRadius: 20, overflow: 'hidden', backgroundColor: '#212529', marginBottom: 20 },
  camera: { flex: 1 },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#ADB5BD', fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 10 },
  btn: { padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  btnGreen: { backgroundColor: '#28A745', flex: 1, marginRight: 5 },
  btnRed: { backgroundColor: '#DC3545', flex: 1, marginRight: 5 },
  btnOrange: { backgroundColor: '#FD7E14', width: 100 },
  btnCapture: { backgroundColor: '#6F42C1', width: '100%', marginBottom: 15 },
  btnBlue: { backgroundColor: '#007BFF', width: '100%' },
  divider: { height: 1, backgroundColor: '#DEE2E6', width: '100%', marginVertical: 15 },
  resultBox: { backgroundColor: '#E7F1FF', padding: 15, borderRadius: 10, width: '100%', marginTop: 15, borderWidth: 1, borderColor: '#B6D4FE' },
  resultText: { fontFamily: 'monospace', color: '#084298', fontSize: 13 },
});