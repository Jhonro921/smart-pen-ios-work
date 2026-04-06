package com.smartpenapp.newyes;

import android.bluetooth.BluetoothGatt;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.IBinder;
import android.util.Log;

import com.bbb.bpen.binder.BiBiBinder;
import com.bbb.bpen.command.BiBiCommand;
import com.bbb.bpen.common.BBBType;
import com.bbb.bpen.delegate.BlueDelegate;
import com.bbb.bpen.model.Paper;
import com.bbb.bpen.model.Pen;
import com.bbb.bpen.model.PointData;
import com.bbb.bpen.service.BluetoothLEService;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.List;

public class NEWYESModule extends ReactContextBaseJavaModule {
    private static final String TAG = "NEWYESModule";

    private final ReactApplicationContext reactContext;
    private BluetoothLEService bluetoothService;
    private boolean isBound = false;

    public NEWYESModule(ReactApplicationContext context) {
        super(context);
        this.reactContext = context;
        bindBluetoothService();
    }

    @Override
    public String getName() {
        return "NEWYESModule";
    }

    private void sendEvent(String eventName, String data) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
            .emit(eventName, data);
    }

    private void bindBluetoothService() {
        Intent intent = new Intent(reactContext, BluetoothLEService.class);
        reactContext.bindService(intent, serviceConnection, Context.BIND_AUTO_CREATE);
    }

    private final ServiceConnection serviceConnection = new ServiceConnection() {
        @Override
        public void onServiceConnected(ComponentName name, IBinder binder) {
            isBound = true;
            BiBiBinder myBinder = (BiBiBinder) binder;
            bluetoothService = myBinder.getService();
            bluetoothService.setblueDelegate(blueDelegate);
        }

        @Override
        public void onServiceDisconnected(ComponentName name) {
            isBound = false;
        }
    };

    private final BlueDelegate blueDelegate = new BlueDelegate() {
        @Override
        public void didDiscoverWithPen(Pen device, int rssi) {
            sendEvent("PenFound", device.getAddress() + "|" + device.getName());
        }

        @Override
        public void didConnect(Pen device, int i, int i1) {
            sendEvent("PenConnected", device.getAddress());
        }

        @Override
        public void didDisconnect(Pen device, int i, int i1) {
            sendEvent("PenDisconnected", "disconnected");
        }

        @Override
        public void didConnectFail(BluetoothGatt gatt, int status, int newState) {
            sendEvent("PenConnectFailed", "failed");
        }

        @Override
        public void notifyBattery(int battery) {
            sendEvent("PenBattery", String.valueOf(battery));
        }

        @Override
        public void notifyRealTimePointData(List<PointData> pointDrawArray, int packid) {
            forwardPointData(pointDrawArray, "realtime");
        }

        @Override
        public void notifyBatchPointData(List<PointData> pointDrawArray) {
            forwardPointData(pointDrawArray, "batch");
        }

        @Override
        public void notifyFirmwareWithNewVersion(String newVersion) {}

        @Override
        public void unsynchronizedDataWithPercentage(float percentage) {}

        @Override
        public void notifySyncComplete() {}

        @Override
        public void notifyDataSynchronizationMode(int mode) {}

        @Override
        public void notifyContinueToUseSuccess() {}

        @Override
        public void notifyContinueToUseFail() {}

        @Override
        public void notifyBoundMobile(String mobile) {}

        @Override
        public void accelerometerDataSendFromPenOnXYZ(float x, float y, float z, int jiaodu) {}

        @Override
        public void notifyWrittingBatchPointData(List<PointData> pointDrawArray) {
            forwardPointData(pointDrawArray, "writing-batch");
        }

        @Override
        public void notifyOfflineBatchPointData(List<PointData> pointDrawArray, int remainpackage) {
            forwardPointData(pointDrawArray, "offline-batch");
        }

        @Override
        public void notifyCameraState() {}

        @Override
        public void notifyChargeState(int chargestatus) {}

        @Override
        public void notifyModel(String model) {}
    };

    @ReactMethod
    public void startScan() {
        BiBiCommand.startScanWithQueue(reactContext.getCurrentActivity());
    }

    @ReactMethod
    public void stopScan() {
        BiBiCommand.stopscan(reactContext.getCurrentActivity());
    }

    @ReactMethod
    public void connectPen(String macAddress) {
        BiBiCommand.connect(
            reactContext.getCurrentActivity(),
            macAddress,
            BBBType.CONNECT_TYPE_BATCHDATACLOSE
        );
    }

    @ReactMethod
    public void disconnectPen() {
        BiBiCommand.disconnect(reactContext.getCurrentActivity());
    }

    @ReactMethod
    public void addListener(String eventName) {}

    @ReactMethod
    public void removeListeners(Integer count) {}

    private void forwardPointData(List<PointData> pointDrawArray, String source) {
        if (pointDrawArray == null) {
            return;
        }

        for (PointData point : pointDrawArray) {
            if (point == null) {
                continue;
            }

            try {
                PenDrawingRegistry.dispatch(point);

                Paper paper = new Paper(point.getPaper_type());
                float paperWidth = paper.getWidth();
                float paperHeight = paper.getHeight();
                if (paperWidth <= 0 || paperHeight <= 0) {
                    continue;
                }

                float normX = clamp(point.get_x() / paperWidth);
                float normY = clamp(point.get_y() / paperHeight);

                sendEvent(
                    "PenData",
                    normX + "," + normY + "," +
                    (point.isStroke_start() ? "1" : "0") + "," +
                    (point.isStroke_end() ? "1" : "0") + "," +
                    paperWidth + "," + paperHeight + "," +
                    point.getlinewidth() + "," +
                    point.getPaper_type() + "," +
                    point.getPage_id()
                );
            } catch (Exception e) {
                Log.e(TAG, "Failed to forward point data from " + source, e);
            }
        }
    }

    private float clamp(float value) {
        return Math.max(0f, Math.min(1f, value));
    }
}
