package com.smartpenapp.newyes;

import com.bbb.bpen.model.PointData;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public final class PenDrawingRegistry {
    private static final List<WeakReference<PenDrawingView>> VIEWS = new ArrayList<>();

    private PenDrawingRegistry() {}

    public static synchronized void register(PenDrawingView view) {
        cleanupLocked();
        VIEWS.add(new WeakReference<>(view));
    }

    public static synchronized void unregister(PenDrawingView view) {
        Iterator<WeakReference<PenDrawingView>> iterator = VIEWS.iterator();
        while (iterator.hasNext()) {
            PenDrawingView candidate = iterator.next().get();
            if (candidate == null || candidate == view) {
                iterator.remove();
            }
        }
    }

    public static synchronized void dispatch(PointData point) {
        Iterator<WeakReference<PenDrawingView>> iterator = VIEWS.iterator();
        while (iterator.hasNext()) {
            PenDrawingView view = iterator.next().get();
            if (view == null) {
                iterator.remove();
            } else {
                view.addPoint(point);
            }
        }
    }

    public static synchronized void clearAll() {
        Iterator<WeakReference<PenDrawingView>> iterator = VIEWS.iterator();
        while (iterator.hasNext()) {
            PenDrawingView view = iterator.next().get();
            if (view == null) {
                iterator.remove();
            } else {
                view.clearCanvas();
            }
        }
    }

    private static void cleanupLocked() {
        Iterator<WeakReference<PenDrawingView>> iterator = VIEWS.iterator();
        while (iterator.hasNext()) {
            if (iterator.next().get() == null) {
                iterator.remove();
            }
        }
    }
}
