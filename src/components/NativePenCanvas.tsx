import React from 'react';
import {
  Platform,
  requireNativeComponent,
  StyleProp,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';

type NativePenCanvasProps = ViewProps & {
  clearTrigger?: number;
  brushColor?: string;
  strokeScale?: number;
  style?: StyleProp<ViewStyle>;
};

const AndroidPenDrawingView =
  Platform.OS === 'android'
    ? requireNativeComponent<NativePenCanvasProps>('PenDrawingView')
    : null;

const NativePenCanvas = ({
  clearTrigger = 0,
  brushColor = '#111111',
  strokeScale = 1,
  style,
  ...rest
}: NativePenCanvasProps) => {
  if (Platform.OS !== 'android' || !AndroidPenDrawingView) {
    return <View style={style} {...rest} />;
  }

  return (
    <AndroidPenDrawingView
      {...rest}
      style={style}
      clearTrigger={clearTrigger}
      brushColor={brushColor}
      strokeScale={strokeScale}
    />
  );
};

export default NativePenCanvas;
