export type LineStopPoint = {
  id: string;
  name: string;
  lat: number;
  lon: number;
};

export type StopPointSequence = {
  lineId: string;
  lineName: string;
  direction: string;
  branchId: number;
  stopPoint: LineStopPoint[];
};

export type LineResponse = {
  stopPointSequences: StopPointSequence[];
};
