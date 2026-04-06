import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { onPenConnected, onPenDisconnected } from '../bridges/NEWYESBridge';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [penConnected, setPenConnected] = useState(false);
  const [penMac, setPenMac] = useState('');

  useEffect(() => {
    const connectedListener = onPenConnected((mac: string) => {
      setPenConnected(true);
      setPenMac(mac);
    });

    const disconnectedListener = onPenDisconnected(() => {
      setPenConnected(false);
      setPenMac('');
    });

    return () => {
      connectedListener.remove();
      disconnectedListener.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Smart Pen App</Text>

      <Text style={styles.status}>
        Pen Status: {penConnected ? '🟢 Connected' : '🔴 Not Connected'}
      </Text>

      {penConnected && (
        <Text style={styles.mac}>MAC: {penMac}</Text>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Pairing' as never)}>
        <Text style={styles.buttonText}>
          {penConnected ? 'Reconnect Pen' : 'Connect Pen'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, !penConnected && styles.buttonDisabled]}
        onPress={() => navigation.navigate('Drawing' as never)}>
        <Text style={styles.buttonText}>Start Drawing</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  status: { fontSize: 16, marginBottom: 10 },
  mac: { fontSize: 12, color: '#666', marginBottom: 20 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, marginBottom: 15, width: 200, alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#aaa' },
  buttonText: { color: '#fff', fontSize: 16 },
});

export default HomeScreen;