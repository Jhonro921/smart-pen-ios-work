#import "BPenModule.h"
#import <BPenPlusSDK/BPenPlusSDK.h>

@interface BPenModule () <BPenManagerDelegate, BPenManagerDrawDelegate>
@property (nonatomic, strong) BPenManager *penManager;
@property (nonatomic, strong) NSMutableDictionary<NSString *, BPenModel *> *discoveredPens;
@end

@implementation BPenModule

RCT_EXPORT_MODULE(NEWYESModule);

- (instancetype)init {
    self = [super init];
    if (self) {
        _penManager = [BPenManager new];
        _penManager.delegate = self;
        _penManager.drawDelegate = self;
        _discoveredPens = [NSMutableDictionary dictionary];
    }
    return self;
}

- (NSArray<NSString *> *)supportedEvents {
    return @[
        @"PenFound",
        @"PenConnected",
        @"PenDisconnected",
        @"PenConnectFailed",
        @"PenData",
        @"PenBattery"
    ];
}

RCT_EXPORT_METHOD(startScan) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.penManager startScan];
    });
}

RCT_EXPORT_METHOD(stopScan) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.penManager stopScan];
    });
}

RCT_EXPORT_METHOD(connectPen:(NSString *)macAddress) {
    dispatch_async(dispatch_get_main_queue(), ^{
        BPenModel *model = self.discoveredPens[macAddress];
        if (model != nil) {
            [self.penManager connect:model connectType:BPenConnectTypeBatchDataAutoSyncClose];
        } else {
            [self sendEventWithName:@"PenConnectFailed" body:@"pen_not_found"];
        }
    });
}

RCT_EXPORT_METHOD(disconnectPen) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [self.penManager disconnect];
    });
}

RCT_EXPORT_METHOD(addListener:(NSString *)eventName) {}
RCT_EXPORT_METHOD(removeListeners:(double)count) {}

#pragma mark - BPenManagerBaseDelegate

- (void)didStartScan {}

- (void)didDiscoverWithPen:(BPenModel *)model {
    if (model.mac.length > 0) {
        self.discoveredPens[model.mac] = model;
    }

    NSString *name = model.name ?: @"Unknown Pen";
    [self sendEventWithName:@"PenFound"
                      body:[NSString stringWithFormat:@"%@|%@", model.mac ?: @"", name]];
}

- (void)didStopScan {}

- (void)didConnectSuccess {
    NSString *mac = self.penManager.currentConnectPen.mac ?: @"";
    [self sendEventWithName:@"PenConnected" body:mac];
}

- (void)didConnectFail:(NSError *)error {
    NSString *message = error.localizedDescription ?: @"failed";
    [self sendEventWithName:@"PenConnectFailed" body:message];
}

- (void)didDisconnect:(BPenModel *)model error:(NSError *)error {
    [self sendEventWithName:@"PenDisconnected" body:model.mac ?: @"disconnected"];
}

- (void)notifyBattery:(NSInteger)battery {
    [self sendEventWithName:@"PenBattery"
                      body:[NSString stringWithFormat:@"%ld", (long)battery]];
}

- (void)unSynchronizationDataPercentToPenDisk:(float)percent {}
- (void)synchronizationDataDidCompleted {}
- (void)notifyFirmwareVersion:(NSString *)currentVersion {}
- (void)notifyDataSynchronizationMode:(SynchronizationMode)mode {}
- (void)notifyVerifyPhoneNumber:(NSString *)endOfTheNumber {}
- (void)notifyContinueToUseSuccess {}
- (void)notifyContinueToUseFail {}
- (void)notifyBluetoothPoweredOff {}
- (void)notifyBluetoothUnsupported {}
- (void)notifyBluetoothUnauthorized {}

#pragma mark - BPenManagerDrawDelegate

- (void)notifyRealTimePointData:(NSArray<BPPoint *> *)pointDrawArray {
    [self forwardPoints:pointDrawArray];
}

- (void)notifyBatchPointData:(NSArray<BPPoint *> *)pointDrawArray {
    [self forwardPoints:pointDrawArray];
}

- (void)notifyWrittingBatchPointData:(NSArray<BPPoint *> *)pointDrawArray {
    [self forwardPoints:pointDrawArray];
}

- (void)notifyOfflineBatchPointData:(NSArray<BPPoint *> *)pointDrawArray remainPackages:(NSInteger)remainPackages {
    [self forwardPoints:pointDrawArray];
}

- (void)forwardPoints:(NSArray<BPPoint *> *)pointArray {
    for (BPPoint *point in pointArray) {
        CGSize paperSize = [BPaperTypeHelper maxContentSizeInMMForPaperType:point.paperType];
        CGFloat paperWidth = paperSize.width;
        CGFloat paperHeight = paperSize.height;
        if (paperWidth <= 0 || paperHeight <= 0) {
            continue;
        }

        CGFloat normX = MAX(0.0, MIN(1.0, point.x / paperWidth));
        CGFloat normY = MAX(0.0, MIN(1.0, point.y / paperHeight));
        NSString *data = [NSString stringWithFormat:@"%f,%f,%d,%d,%f,%f,%f,%lu,%llu",
                          normX,
                          normY,
                          point.strokeStart ? 1 : 0,
                          point.strokeEnd ? 1 : 0,
                          paperWidth,
                          paperHeight,
                          point.width,
                          (unsigned long)point.paperType,
                          point.pageId];
        [self sendEventWithName:@"PenData" body:data];
    }
}

@end
