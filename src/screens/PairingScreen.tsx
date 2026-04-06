import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, PermissionsAndroid, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { startScan, stopScan, connectPen, onPenFound, onPenConnected, onPenConnectFailed } from '../bridges/NEWYESBridge';

interface Device {
  id: string;
  name: string;
}

const requestBluetoothPermissions = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]);
    return Object.values(granted).every(
      status => status === PermissionsAndroid.RESULTS.GRANTED
    );
  }
  return true;
};

export default function PairingScreen() {
  const navigation = useNavigation();
  const [devices, setDevices] = useState<Device[]>([]);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const penFoundListener = onPenFound((data: string) => {
      const [mac, name] = data.split('|');
      setDevices(prev => {
        if (prev.find(d => d.id === mac)) return prev;
        return [...prev, { id: mac, name: name || 'NEWYES Pen' }];
      });
    });

    const penConnectedListener = onPenConnected((mac: string) => {
      Alert.alert('Success', 'Pen Connected: ' + mac);
      stopScan();
      navigation.goBack();
    });

    const penFailedListener = onPenConnectFailed((data: string) => {
      Alert.alert('Error', 'Connection failed. Try again.');
    });

    return () => {
      penFoundListener.remove();
      penConnectedListener.remove();
      penFailedListener.remove();
    };
  }, []);

  const handleScan = async () => {
    const hasPermission = await requestBluetoothPermissions();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Bluetooth permissions are required to scan for devices.');
      return;
    }
    setScanning(true);
    setDevices([]);
    startScan();

    setTimeout(() => {
      stopScan();
      setScanning(false);
    }, 10000);
  };

  const handleConnect = (device: Device) => {
    connectPen(device.id);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connect Your Pen</Text>

      <TouchableOpacity style={styles.button} onPress={handleScan}>
        <Text style={styles.buttonText}>
          {scanning ? 'Scanning...' : 'Scan for Pen'}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={devices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.deviceItem}
            onPress={() => handleConnect(item)}>
            <Text style={styles.deviceName}>{item.name}</Text>
            <Text style={styles.deviceId}>{item.id}</Text>
          </TouchableOpacity>
        )}
      />

      {devices.length === 0 && !scanning && (
        <Text style={styles.noDevices}>No devices found. Press Scan.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop: 40 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, marginBottom: 20, width: 200, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16 },
  deviceItem: { padding: 15, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 10, width: 300 },
  deviceName: { fontSize: 16, fontWeight: 'bold' },
  deviceId: { fontSize: 12, color: '#666' },
  noDevices: { color: '#999', marginTop: 20 },
});