import * as turf from '@turf/turf';
import { Feature } from '../types';
import { LatLng } from 'leaflet';

/**
 * Check if two polygonal features overlap
 * @param feature1 First feature to check
 * @param feature2 Second feature to check
 * @returns boolean indicating if features overlap
 */
export const checkPolygonOverlap = (feature1: Feature, feature2: Feature): boolean => {
  try {
    const geom1 = convertToTurfGeometry(feature1);
    const geom2 = convertToTurfGeometry(feature2);
    
    if (!geom1 || !geom2) return false;
    
    return turf.booleanOverlap(geom1, geom2) || turf.booleanContains(geom1, geom2) || turf.booleanContains(geom2, geom1);
  } catch (error) {
    console.warn('Error checking polygon overlap:', error);
    return false;
  }
};

/**
 * Check if one polygon fully encloses another
 * @param outer Potentially enclosing polygon
 * @param inner Potentially enclosed polygon
 * @returns boolean indicating if outer contains inner
 */
export const checkPolygonContainment = (outer: Feature, inner: Feature): boolean => {
  try {
    const outerGeom = convertToTurfGeometry(outer);
    const innerGeom = convertToTurfGeometry(inner);
    
    if (!outerGeom || !innerGeom) return false;
    
    return turf.booleanContains(outerGeom, innerGeom);
  } catch (error) {
    console.warn('Error checking polygon containment:', error);
    return false;
  }
};

/**
 * Remove overlapping areas from a new polygon against existing polygons
 * @param newFeature New polygon to trim
 * @param existingFeatures Existing polygonal features
 * @returns Trimmed feature or null if completely overlapped
 */
export const trimOverlappingPolygon = (newFeature: Feature, existingFeatures: Feature[]): Feature | null => {
  try {
    let trimmedGeometry = convertToTurfGeometry(newFeature);
    if (!trimmedGeometry) return null;

    // Remove overlapping areas with each existing polygonal feature
    for (const existing of existingFeatures) {
      if (isPolygonalFeature(existing)) {
        const existingGeom = convertToTurfGeometry(existing);
        if (existingGeom && turf.booleanOverlap(trimmedGeometry, existingGeom)) {
          try {
            const difference = turf.difference(trimmedGeometry, existingGeom);
            if (difference) {
              trimmedGeometry = difference;
            } else {
              // If difference results in null, the polygon is completely overlapped
              return null;
            }
          } catch (error) {
            console.warn('Error computing difference:', error);
            continue;
          }
        }
      }
    }

    // Convert back to our feature format
    return {
      ...newFeature,
      geometry: {
        type: trimmedGeometry.geometry.type,
        coordinates: trimmedGeometry.geometry.coordinates
      }
    };
  } catch (error) {
    console.warn('Error trimming polygon:', error);
    return newFeature;
  }
};

/**
 * Convert our feature format to Turf.js geometry
 */
const convertToTurfGeometry = (feature: Feature): turf.Feature<turf.Polygon> | null => {
  try {
    if (feature.type === 'circle') {
      // Convert circle to polygon for spatial operations
      const center = feature.geometry.coordinates as [number, number];
      const radius = (feature.properties as any).radius || 100; // meters
      return turf.circle(center, radius / 1000, { units: 'kilometers' }); // Convert to km
    }
    
    if (feature.type === 'rectangle' || feature.type === 'polygon') {
      return turf.polygon(feature.geometry.coordinates as number[][][]);
    }
    
    return null;
  } catch (error) {
    console.warn('Error converting to turf geometry:', error);
    return null;
  }
};

/**
 * Check if a feature is polygonal (subject to overlap rules)
 */
export const isPolygonalFeature = (feature: Feature): boolean => {
  return ['polygon', 'rectangle', 'circle'].includes(feature.type);
};

/**
 * Convert LatLng points to a polygon feature
 */
export const createPolygonFromPoints = (points: LatLng[], type: 'polygon' | 'rectangle'): Feature => {
  const coordinates = points.map(p => [p.lng, p.lat]);
  // Close the polygon by adding the first point at the end
  coordinates.push(coordinates[0]);
  
  return {
    id: '',
    type,
    geometry: {
      type: 'Polygon',
      coordinates: [coordinates]
    },
    properties: {
      name: '',
      color: '#ffffff',
      createdAt: new Date().toISOString()
    }
  };
};

/**
 * Create a circle feature from center point and radius
 */
export const createCircleFeature = (center: LatLng, radius: number): Feature => {
  return {
    id: '',
    type: 'circle',
    geometry: {
      type: 'Point',
      coordinates: [center.lng, center.lat]
    },
    properties: {
      name: '',
      color: '#ffffff',
      createdAt: new Date().toISOString(),
      radius
    }
  };
};

/**
 * Create a linestring feature from points
 */
export const createLineStringFeature = (points: LatLng[]): Feature => {
  const coordinates = points.map(p => [p.lng, p.lat]);
  
  return {
    id: '',
    type: 'linestring',
    geometry: {
      type: 'LineString',
      coordinates
    },
    properties: {
      name: '',
      color: '#ffffff',
      createdAt: new Date().toISOString()
    }
  };
};