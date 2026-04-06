import { BleManager, Device } from 'react-native-ble-plx';

const manager = new BleManager();

export const scanForPen = (onDeviceFound: (device: Device) => void) => {
  manager.startDeviceScan(null, null, (error, device) => {
    if (error) {
      console.log('Scan error:', error);
      return;
    }
    if (device && device.name?.includes('NEWYES')) {
      onDeviceFound(device);
    }
  });
};

export const stopScan = () => {
  manager.stopDeviceScan();
};

export const connectToPen = async (device: Device) => {
  const connected = await device.connect();
  await connected.discoverAllServicesAndCharacteristics();
  console.log('Pen connected:', connected.name);
  return connected;
};