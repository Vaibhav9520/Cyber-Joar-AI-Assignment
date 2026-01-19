import { LatLng } from 'leaflet';

export type DrawingMode = 'polygon' | 'rectangle' | 'circle' | 'linestring' | null;

export interface Feature {
  id: string;
  type: 'polygon' | 'rectangle' | 'circle' | 'linestring';
  geometry: {
    type: string;
    coordinates: number[][] | number[][][];
  };
  properties: {
    name: string;
    color: string;
    createdAt: string;
  };
}

export interface CircleFeature extends Omit<Feature, 'geometry'> {
  type: 'circle';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: Feature['properties'] & {
    radius: number;
  };
}

export interface ShapeLimits {
  polygon: number;
  rectangle: number;
  circle: number;
  linestring: number;
}

export interface DrawingState {
  features: Feature[];
  drawingMode: DrawingMode;
  shapeLimits: ShapeLimits;
  isDrawing: boolean;
  currentPoints: LatLng[];
}