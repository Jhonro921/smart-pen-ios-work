import { NativeModules, NativeEventEmitter } from 'react-native';

const { NEWYESModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(NEWYESModule);

// Pen scanning
export const startScan = () => {
  NEWYESModule.startScan();
};

export const stopScan = () => {
  NEWYESModule.stopScan();
};

// Pen connection
export const connectPen = (macAddress: string) => {
  NEWYESModule.connectPen(macAddress);
};

export const disconnectPen = () => {
  NEWYESModule.disconnectPen();
};

// Event listeners
export const onPenFound = (callback: (data: string) => void) => {
  return eventEmitter.addListener('PenFound', callback);
};

export const onPenConnected = (callback: (data: string) => void) => {
  return eventEmitter.addListener('PenConnected', callback);
};

export const onPenDisconnected = (callback: (data: string) => void) => {
  return eventEmitter.addListener('PenDisconnected', callback);
};

export const onPenData = (callback: (data: string) => void) => {
  return eventEmitter.addListener('PenData', callback);
};

export const onPenConnectFailed = (callback: (data: string) => void) => {
  return eventEmitter.addListener('PenConnectFailed', callback);
};