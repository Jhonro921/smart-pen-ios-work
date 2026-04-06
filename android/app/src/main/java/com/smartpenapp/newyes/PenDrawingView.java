package com.smartpenapp.newyes;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.bbb.bpen.model.Paper;
import com.bbb.bpen.model.PointData;

public class PenDrawingView extends View {
    private static final float MIN_STROKE_WIDTH = 2f;
    private static final float STROKE_WIDTH_SCALE = 0.45f;
    private static final float MIN_DRAWABLE_LINE_WIDTH = 0.08f;

    private final Paint drawPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.DITHER_FLAG);
    private Bitmap bitmap;
    private Canvas bitmapCanvas;
    private RectF pageRect = new RectF();
    private PointData lastPoint;
    private int currentPaperType = -1;
    private long currentPageId = -1L;
    private int clearTrigger = 0;
    private int brushColor = Color.BLACK;
    private float strokeScale = 1f;

    public PenDrawingView(Context context) {
        super(context);
        init();
    }

    public PenDrawingView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public PenDrawingView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        drawPaint.setStyle(Paint.Style.STROKE);
        drawPaint.setStrokeCap(Paint.Cap.ROUND);
        drawPaint.setStrokeJoin(Paint.Join.ROUND);
        drawPaint.setColor(brushColor);
        drawPaint.setStrokeWidth(MIN_STROKE_WIDTH);
        setBackgroundColor(Color.WHITE);
    }

    @Override
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        PenDrawingRegistry.register(this);
    }

    @Override
    protected void onDetachedFromWindow() {
        PenDrawingRegistry.unregister(this);
        super.onDetachedFromWindow();
    }

    @Override
    protected void onSizeChanged(int w, int h, int oldw, int oldh) {
        super.onSizeChanged(w, h, oldw, oldh);
        if (w <= 0 || h <= 0) {
            return;
        }

        bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        bitmapCanvas = new Canvas(bitmap);
        bitmap.eraseColor(Color.WHITE);
        recalculatePageRect();
    }

    @Override
    protected void onDraw(@NonNull Canvas canvas) {
        super.onDraw(canvas);
        if (bitmap != null) {
            canvas.drawBitmap(bitmap, 0, 0, null);
        }
    }

    public void addPoint(final PointData point) {
        post(() -> drawPointInternal(point));
    }

    public void setClearTrigger(int clearTrigger) {
        if (this.clearTrigger != clearTrigger) {
            this.clearTrigger = clearTrigger;
            clearCanvas();
        }
    }

    public void setBrushColor(int color) {
        brushColor = color;
        drawPaint.setColor(brushColor);
        invalidate();
    }

    public void setStrokeScale(float scale) {
        strokeScale = Math.max(0.5f, Math.min(2f, scale));
    }

    public void clearCanvas() {
        post(() -> {
            lastPoint = null;
            if (bitmap != null) {
                bitmap.eraseColor(Color.WHITE);
            }
            invalidate();
        });
    }

    private void drawPointInternal(PointData point) {
        if (bitmapCanvas == null || point == null) {
            return;
        }

        if (point.getPaper_type() == 27) {
            return;
        }

        boolean pageChanged =
            currentPaperType != point.getPaper_type() || currentPageId != point.getPage_id();

        if (pageChanged) {
            currentPaperType = point.getPaper_type();
            currentPageId = point.getPage_id();
            lastPoint = null;
            bitmap.eraseColor(Color.WHITE);
            recalculatePageRect();
        }

        if (point.isStroke_end()) {
            lastPoint = null;
            invalidate();
            return;
        }

        float lineWidth = point.getlinewidth();
        if (lineWidth < MIN_DRAWABLE_LINE_WIDTH) {
            if (point.isStroke_start()) {
                lastPoint = null;
            }
            return;
        }

        if (lastPoint == null || point.isStroke_start()) {
            lastPoint = point;
            invalidate();
            return;
        }

        float pageWidth = getPaperWidth(currentPaperType);
        float pageHeight = getPaperHeight(currentPaperType);
        if (pageWidth <= 0 || pageHeight <= 0 || pageRect.width() <= 0 || pageRect.height() <= 0) {
            lastPoint = point;
            return;
        }

        float startX = pageRect.left + (lastPoint.get_x() / pageWidth) * pageRect.width();
        float startY = pageRect.top + (lastPoint.get_y() / pageHeight) * pageRect.height();
        float endX = pageRect.left + (point.get_x() / pageWidth) * pageRect.width();
        float endY = pageRect.top + (point.get_y() / pageHeight) * pageRect.height();

        float strokeWidth = Math.max(
            MIN_STROKE_WIDTH,
            (MIN_STROKE_WIDTH + (lineWidth * STROKE_WIDTH_SCALE)) * strokeScale
        );
        drawPaint.setColor(brushColor);
        drawPaint.setStrokeWidth(strokeWidth);
        bitmapCanvas.drawLine(startX, startY, endX, endY, drawPaint);

        lastPoint = point;
        invalidate();
    }

    private void recalculatePageRect() {
        int viewWidth = getWidth();
        int viewHeight = getHeight();
        if (viewWidth <= 0 || viewHeight <= 0) {
            return;
        }

        float pageWidth = getPaperWidth(currentPaperType);
        float pageHeight = getPaperHeight(currentPaperType);
        if (pageWidth <= 0 || pageHeight <= 0) {
            pageRect.set(0, 0, viewWidth, viewHeight);
            return;
        }

        float scale = Math.min(viewWidth / pageWidth, viewHeight / pageHeight);
        float drawWidth = pageWidth * scale;
        float drawHeight = pageHeight * scale;
        float left = (viewWidth - drawWidth) / 2f;
        float top = (viewHeight - drawHeight) / 2f;

        pageRect.set(left, top, left + drawWidth, top + drawHeight);
    }

    private float getPaperWidth(int paperType) {
        if (paperType < 0) {
            return 0f;
        }

        try {
            return new Paper(paperType).getWidth();
        } catch (Exception ignored) {
            return 0f;
        }
    }

    private float getPaperHeight(int paperType) {
        if (paperType < 0) {
            return 0f;
        }

        try {
            return new Paper(paperType).getHeight();
        } catch (Exception ignored) {
            return 0f;
        }
    }
}
