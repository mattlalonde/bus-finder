export type PlaceLine = {
  id: string;
};

export type Place = {
  id: string;
  lines: PlaceLine[];
};

export type PlaceResponse = {
  places: Place[];
};
