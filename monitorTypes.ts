export type PoolMonitorLogEntry = {
  id: string;
  timestamp: string;
  cameraId: string;
  cameraName: string;
  waterColorLabel: string;
  waterLevelIndex: number;
  debrisIndex: number;
  cleanerMovedThisInterval: boolean | null;
  cleanerHasMovedToday: boolean;
  cleanerStationaryAllDay: boolean;
  streamOk: boolean;
  errorMessage?: string;
};

export type DriveAggregateFileV1 = {
  version: 1;
  updatedAt: string;
  cameras: Record<
    string,
    {
      cameraName: string;
      logs: PoolMonitorLogEntry[];
    }
  >;
};
