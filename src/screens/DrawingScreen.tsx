import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { onPenConnected, onPenDisconnected } from '../bridges/NEWYESBridge';
import NativePenCanvas from '../components/NativePenCanvas';

const COLORS = ['#111111', '#1d4ed8', '#dc2626', '#059669'];
const STROKE_OPTIONS = [
  { label: 'Fine', value: 0.85 },
  { label: 'Fair', value: 1 },
  { label: 'Bold', value: 1.2 },
];

const DrawingScreen = () => {
  const [penConnected, setPenConnected] = useState(false);
  const [clearTrigger, setClearTrigger] = useState(0);
  const [brushColor, setBrushColor] = useState(COLORS[0]);
  const [strokeScale, setStrokeScale] = useState(1);

  useEffect(() => {
    const connectedListener = onPenConnected(() => setPenConnected(true));
    const disconnectedListener = onPenDisconnected(() => setPenConnected(false));

    return () => {
      connectedListener.remove();
      disconnectedListener.remove();
    };
  }, []);

  const clearCanvas = () => {
    setClearTrigger(value => value + 1);
  };

  const statusText = Platform.OS === 'android'
    ? (penConnected ? 'Pen Connected' : 'Pen Ready')
    : (penConnected ? 'Pen Connected' : 'Use Finger');

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Smart Pen Board</Text>
            <Text style={styles.subtitle}>Live pen rendering for demo mode</Text>
          </View>
          <View style={[styles.statusBadge, penConnected ? styles.statusConnected : styles.statusReady]}>
            <View style={[styles.statusDot, penConnected ? styles.statusDotConnected : styles.statusDotReady]} />
            <Text style={styles.statusText}>{statusText}</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.controlBlock}>
            <Text style={styles.controlLabel}>Ink Color</Text>
            <View style={styles.colorRow}>
              {COLORS.map(color => {
                const isSelected = color === brushColor;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setBrushColor(color)}
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: color },
                      isSelected && styles.colorSwatchSelected,
                    ]}
                  />
                );
              })}
            </View>
          </View>

          <View style={styles.controlBlock}>
            <Text style={styles.controlLabel}>Stroke</Text>
            <View style={styles.segmentedRow}>
              {STROKE_OPTIONS.map(option => {
                const isSelected = option.value === strokeScale;
                return (
                  <Pressable
                    key={option.label}
                    onPress={() => setStrokeScale(option.value)}
                    style={[styles.segmentButton, isSelected && styles.segmentButtonActive]}
                  >
                    <Text style={[styles.segmentText, isSelected && styles.segmentTextActive]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.helperText}>Pen remains the primary input during the demo.</Text>
          <TouchableOpacity style={styles.clearButton} onPress={clearCanvas}>
            <Text style={styles.clearText}>Clear Board</Text>
          </TouchableOpacity>
        </View>
      </View>
      <NativePenCanvas
        style={styles.canvas}
        clearTrigger={clearTrigger}
        brushColor={brushColor}
        strokeScale={strokeScale}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  toolbar: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: '#f7f4ee',
    borderBottomWidth: 1,
    borderBottomColor: '#e7dfd0',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1814',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#6a6257',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  statusConnected: {
    backgroundColor: '#e8f7ee',
  },
  statusReady: {
    backgroundColor: '#eef2f7',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusDotConnected: {
    backgroundColor: '#16a34a',
  },
  statusDotReady: {
    backgroundColor: '#64748b',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1814',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  controlBlock: {
    flex: 1,
  },
  controlLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6a6257',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: '#c9a96e',
    transform: [{ scale: 1.08 }],
  },
  segmentedRow: {
    flexDirection: 'row',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#d7cebf',
    backgroundColor: '#fffaf1',
    marginRight: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#1f2937',
    borderColor: '#1f2937',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5b5449',
  },
  segmentTextActive: {
    color: '#fff',
  },
  actionRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  helperText: {
    flex: 1,
    marginRight: 12,
    fontSize: 12,
    color: '#7b7367',
  },
  clearButton: {
    backgroundColor: '#b42318',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  clearText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  canvas: {
    flex: 1,
    backgroundColor: '#fcfaf6',
  },
});

export default DrawingScreen;
