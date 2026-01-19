import React, { useEffect, useRef, useState } from 'react';
import { useMapEvents } from 'react-leaflet';
import { LatLng } from 'leaflet';
import { useDrawingStore } from '../store/drawingStore';
import { 
  createPolygonFromPoints, 
  createCircleFeature, 
  createLineStringFeature,
  checkPolygonOverlap,
  checkPolygonContainment,
  trimOverlappingPolygon,
  isPolygonalFeature
} from '../utils/spatialOperations';
import { formatFeatureName, getRandomColor } from '../utils/helpers';

const DrawingHandler: React.FC = () => {
  const {
    drawingMode,
    addFeature,
    setDrawingMode,
    features,
    getFeaturesByType,
    canAddFeature
  } = useDrawingStore();

  const [currentPoints, setCurrentPoints] = useState<LatLng[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const startPointRef = useRef<LatLng | null>(null);

  const map = useMapEvents({
    click: (e) => {
      if (!drawingMode || !canAddFeature(drawingMode)) return;

      const clickPoint = e.latlng;

      switch (drawingMode) {
        case 'polygon':
          handlePolygonClick(clickPoint);
          break;
        case 'rectangle':
          handleRectangleClick(clickPoint);
          break;
        case 'circle':
          handleCircleClick(clickPoint);
          break;
        case 'linestring':
          handleLineStringClick(clickPoint);
          break;
      }
    },

    mousemove: (e) => {
      if (!isDrawing || !startPointRef.current) return;

      if (drawingMode === 'rectangle') {
        const start = startPointRef.current;
        const current = e.latlng;
        const rectanglePoints = [
          start,
          new LatLng(start.lat, current.lng),
          current,
          new LatLng(current.lat, start.lng)
        ];
        setCurrentPoints(rectanglePoints);
      }
    }
  });

  const handlePolygonClick = (point: LatLng) => {
    if (!isDrawing) {
      // Start drawing
      setIsDrawing(true);
      setCurrentPoints([point]);
    } else {
      // Continue drawing
      const newPoints = [...currentPoints, point];
      
      // Check for double-click to finish (if clicking near the first point)
      if (newPoints.length >= 3) {
        const firstPoint = newPoints[0];
        const distance = point.distanceTo(firstPoint);
        
        if (distance < 50) { // 50 meters threshold for closing
          finishPolygon(newPoints.slice(0, -1)); // Remove the duplicate closing point
          return;
        }
      }
      
      setCurrentPoints(newPoints);
    }
  };

  const handleRectangleClick = (point: LatLng) => {
    if (!isDrawing) {
      // Start drawing rectangle
      setIsDrawing(true);
      startPointRef.current = point;
      setCurrentPoints([point]);
    } else {
      // Finish rectangle
      const start = startPointRef.current!;
      const rectanglePoints = [
        start,
        new LatLng(start.lat, point.lng),
        point,
        new LatLng(point.lat, start.lng)
      ];
      finishPolygon(rectanglePoints, 'rectangle');
    }
  };

  const handleCircleClick = (point: LatLng) => {
    if (!isDrawing) {
      // Start drawing circle
      setIsDrawing(true);
      startPointRef.current = point;
      setCurrentPoints([point]);
    } else {
      // Finish circle
      const center = startPointRef.current!;
      const radius = center.distanceTo(point);
      finishCircle(center, radius);
    }
  };

  const handleLineStringClick = (point: LatLng) => {
    if (!isDrawing) {
      // Start drawing line
      setIsDrawing(true);
      setCurrentPoints([point]);
    } else {
      const newPoints = [...currentPoints, point];
      setCurrentPoints(newPoints);
      
      // Double-click to finish (check if clicking near the last point)
      if (newPoints.length >= 2) {
        const lastPoint = newPoints[newPoints.length - 2];
        const distance = point.distanceTo(lastPoint);
        
        if (distance < 20) { // 20 meters threshold for finishing
          finishLineString(newPoints.slice(0, -1)); // Remove the duplicate point
          return;
        }
      }
    }
  };

  const finishPolygon = (points: LatLng[], type: 'polygon' | 'rectangle' = 'polygon') => {
    if (points.length < 3) {
      resetDrawing();
      return;
    }

    const existingFeatures = getFeaturesByType(type);
    let newFeature = createPolygonFromPoints(points, type);
    
    // Set feature properties
    newFeature.properties.name = formatFeatureName(type, existingFeatures.length);
    newFeature.properties.color = getRandomColor();

    // Check for overlaps with existing polygonal features
    const polygonalFeatures = features.filter(isPolygonalFeature);
    
    // Check if new polygon fully encloses any existing polygon
    for (const existing of polygonalFeatures) {
      if (checkPolygonContainment(newFeature, existing)) {
        alert(`Cannot create ${type} that fully encloses another polygon`);
        resetDrawing();
        return;
      }
    }

    // Check for overlaps and trim if necessary
    let hasOverlap = false;
    for (const existing of polygonalFeatures) {
      if (checkPolygonOverlap(newFeature, existing)) {
        hasOverlap = true;
        break;
      }
    }

    if (hasOverlap) {
      const trimmedFeature = trimOverlappingPolygon(newFeature, polygonalFeatures);
      if (!trimmedFeature) {
        alert(`${type} completely overlaps with existing features`);
        resetDrawing();
        return;
      }
      newFeature = trimmedFeature;
    }

    addFeature(newFeature);
    resetDrawing();
  };

  const finishCircle = (center: LatLng, radius: number) => {
    if (radius < 10) { // Minimum radius of 10 meters
      resetDrawing();
      return;
    }

    const existingFeatures = getFeaturesByType('circle');
    let newFeature = createCircleFeature(center, radius);
    
    // Set feature properties
    newFeature.properties.name = formatFeatureName('circle', existingFeatures.length);
    newFeature.properties.color = getRandomColor();

    // Check for overlaps with existing polygonal features
    const polygonalFeatures = features.filter(isPolygonalFeature);
    
    // Check if new circle fully encloses any existing polygon
    for (const existing of polygonalFeatures) {
      if (checkPolygonContainment(newFeature, existing)) {
        alert('Cannot create circle that fully encloses another polygon');
        resetDrawing();
        return;
      }
    }

    // Check for overlaps and trim if necessary
    let hasOverlap = false;
    for (const existing of polygonalFeatures) {
      if (checkPolygonOverlap(newFeature, existing)) {
        hasOverlap = true;
        break;
      }
    }

    if (hasOverlap) {
      const trimmedFeature = trimOverlappingPolygon(newFeature, polygonalFeatures);
      if (!trimmedFeature) {
        alert('Circle completely overlaps with existing features');
        resetDrawing();
        return;
      }
      newFeature = trimmedFeature;
    }

    addFeature(newFeature);
    resetDrawing();
  };

  const finishLineString = (points: LatLng[]) => {
    if (points.length < 2) {
      resetDrawing();
      return;
    }

    const existingFeatures = getFeaturesByType('linestring');
    const newFeature = createLineStringFeature(points);
    
    // Set feature properties
    newFeature.properties.name = formatFeatureName('linestring', existingFeatures.length);
    newFeature.properties.color = getRandomColor();

    addFeature(newFeature);
    resetDrawing();
  };

  const resetDrawing = () => {
    setIsDrawing(false);
    setCurrentPoints([]);
    startPointRef.current = null;
    setDrawingMode(null);
  };

  // Reset drawing when drawing mode changes
  useEffect(() => {
    if (!drawingMode) {
      resetDrawing();
    }
  }, [drawingMode]);

  return null;
};

export default DrawingHandler;