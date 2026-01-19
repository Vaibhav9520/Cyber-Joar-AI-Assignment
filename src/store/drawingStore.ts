import { create } from 'zustand';
import { Feature, DrawingMode, ShapeLimits, DrawingState } from '../types';
import { generateId } from '../utils/helpers';

interface DrawingStore extends DrawingState {
  setDrawingMode: (mode: DrawingMode) => void;
  addFeature: (feature: Feature) => void;
  removeFeature: (id: string) => void;
  clearFeatures: () => void;
  setIsDrawing: (isDrawing: boolean) => void;
  setCurrentPoints: (points: any[]) => void;
  getFeaturesByType: (type: string) => Feature[];
  canAddFeature: (type: string) => boolean;
  updateShapeLimits: (limits: Partial<ShapeLimits>) => void;
}

export const useDrawingStore = create<DrawingStore>((set, get) => ({
  features: [],
  drawingMode: null,
  shapeLimits: {
    polygon: 10,
    rectangle: 5,
    circle: 8,
    linestring: 15
  },
  isDrawing: false,
  currentPoints: [],

  setDrawingMode: (mode) => set({ drawingMode: mode }),
  
  addFeature: (feature) => set((state) => ({
    features: [...state.features, { ...feature, id: generateId() }]
  })),
  
  removeFeature: (id) => set((state) => ({
    features: state.features.filter(f => f.id !== id)
  })),
  
  clearFeatures: () => set({ features: [] }),
  
  setIsDrawing: (isDrawing) => set({ isDrawing }),
  
  setCurrentPoints: (points) => set({ currentPoints: points }),
  
  getFeaturesByType: (type) => {
    const { features } = get();
    return features.filter(f => f.type === type);
  },
  
  canAddFeature: (type) => {
    const { features, shapeLimits } = get();
    const count = features.filter(f => f.type === type).length;
    return count < shapeLimits[type as keyof ShapeLimits];
  },
  
  updateShapeLimits: (limits) => set((state) => ({
    shapeLimits: { ...state.shapeLimits, ...limits }
  }))
}));