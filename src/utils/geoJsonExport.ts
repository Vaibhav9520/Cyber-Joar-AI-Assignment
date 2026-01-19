import { Feature } from '../types';

/**
 * Export all features as a GeoJSON FeatureCollection
 * @param features Array of features to export
 * @returns GeoJSON string
 */
export const exportToGeoJSON = (features: Feature[]): string => {
  const geoJsonFeatures = features.map(feature => {
    // Handle circle features specially since they're not native GeoJSON
    if (feature.type === 'circle') {
      return {
        type: 'Feature',
        geometry: feature.geometry,
        properties: {
          ...feature.properties,
          featureType: 'circle',
          radius: (feature.properties as any).radius
        }
      };
    }
    
    return {
      type: 'Feature',
      geometry: feature.geometry,
      properties: {
        ...feature.properties,
        featureType: feature.type
      }
    };
  });

  const geoJson = {
    type: 'FeatureCollection',
    features: geoJsonFeatures
  };

  return JSON.stringify(geoJson, null, 2);
};

/**
 * Download GeoJSON as a file
 * @param geoJsonString GeoJSON string to download
 * @param filename Name of the file to download
 */
export const downloadGeoJSON = (geoJsonString: string, filename: string = 'features.geojson'): void => {
  const blob = new Blob([geoJsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};