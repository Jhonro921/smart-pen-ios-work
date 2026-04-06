package com.smartpenapp.newyes;

import android.graphics.Color;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.SimpleViewManager;
import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;

public class PenDrawingViewManager extends SimpleViewManager<PenDrawingView> {
    @NonNull
    @Override
    public String getName() {
        return "PenDrawingView";
    }

    @NonNull
    @Override
    protected PenDrawingView createViewInstance(@NonNull ThemedReactContext reactContext) {
        return new PenDrawingView(reactContext);
    }

    @ReactProp(name = "clearTrigger")
    public void setClearTrigger(PenDrawingView view, int clearTrigger) {
        view.setClearTrigger(clearTrigger);
    }

    @ReactProp(name = "brushColor")
    public void setBrushColor(PenDrawingView view, String brushColor) {
        try {
            view.setBrushColor(Color.parseColor(brushColor));
        } catch (IllegalArgumentException ignored) {
            view.setBrushColor(Color.BLACK);
        }
    }

    @ReactProp(name = "strokeScale", defaultFloat = 1f)
    public void setStrokeScale(PenDrawingView view, float strokeScale) {
        view.setStrokeScale(strokeScale);
    }
}
