import React, { useState } from 'react';
import { View, StyleSheet, PanResponder, GestureResponderEvent } from 'react-native';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
}

const DrawingCanvas = () => {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,

    onPanResponderGrant: (e: GestureResponderEvent) => {
      const { locationX, locationY } = e.nativeEvent;
      setCurrentStroke([{ x: locationX, y: locationY }]);
    },

    onPanResponderMove: (e: GestureResponderEvent) => {
      const { locationX, locationY } = e.nativeEvent;
      setCurrentStroke(prev => [...prev, { x: locationX, y: locationY }]);
    },

    onPanResponderRelease: () => {
      setStrokes(prev => [...prev, { points: currentStroke }]);
      setCurrentStroke([]);
    },
  });

  return (
    <View style={styles.canvas} {...panResponder.panHandlers}>
      {/* Drawing will render here when Skia is added later */}
    </View>
  );
};

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
  },
});

export default DrawingCanvas;