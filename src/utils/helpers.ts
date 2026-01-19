import { LatLng } from 'leaflet';

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

export const latLngToCoordinates = (latLng: LatLng): [number, number] => {
  return [latLng.lng, latLng.lat];
};

export const coordinatesToLatLng = (coordinates: [number, number]): LatLng => {
  return new LatLng(coordinates[1], coordinates[0]);
};

export const formatFeatureName = (type: string, index: number): string => {
  const typeNames = {
    polygon: 'Polygon',
    rectangle: 'Rectangle', 
    circle: 'Circle',
    linestring: 'Line'
  };
  return `${typeNames[type as keyof typeof typeNames]} ${index + 1}`;
};

export const getRandomColor = (): string => {
  const colors = ['#ffffff', '#cccccc', '#999999', '#666666'];
  return colors[Math.floor(Math.random() * colors.length)];
};