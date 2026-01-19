import React from 'react';
import { Polygon, Circle, Polyline, Popup } from 'react-leaflet';
import { useDrawingStore } from '../store/drawingStore';
import { coordinatesToLatLng } from '../utils/helpers';

const FeatureRenderer: React.FC = () => {
  const { features, removeFeature } = useDrawingStore();

  const renderFeature = (feature: any) => {
    const { id, type, geometry, properties } = feature;
    const color = properties.color || '#ffffff';

    switch (type) {
      case 'polygon':
      case 'rectangle':
        const polygonCoords = geometry.coordinates[0].map((coord: [number, number]) => 
          coordinatesToLatLng(coord)
        );
        return (
          <Polygon
            key={id}
            positions={polygonCoords}
            pathOptions={{
              color: color,
              fillColor: color,
              fillOpacity: 0.2,
              weight: 2
            }}
          >
            <Popup>
              <div style={{ color: '#000' }}>
                <strong>{properties.name}</strong><br />
                Type: {type}<br />
                Created: {new Date(properties.createdAt).toLocaleString()}<br />
                <button 
                  onClick={() => removeFeature(id)}
                  style={{ 
                    marginTop: '8px', 
                    padding: '4px 8px',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </Popup>
          </Polygon>
        );

      case 'circle':
        const center = coordinatesToLatLng(geometry.coordinates as [number, number]);
        const radius = properties.radius || 100;
        return (
          <Circle
            key={id}
            center={center}
            radius={radius}
            pathOptions={{
              color: color,
              fillColor: color,
              fillOpacity: 0.2,
              weight: 2
            }}
          >
            <Popup>
              <div style={{ color: '#000' }}>
                <strong>{properties.name}</strong><br />
                Type: {type}<br />
                Radius: {Math.round(radius)}m<br />
                Created: {new Date(properties.createdAt).toLocaleString()}<br />
                <button 
                  onClick={() => removeFeature(id)}
                  style={{ 
                    marginTop: '8px', 
                    padding: '4px 8px',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </Popup>
          </Circle>
        );

      case 'linestring':
        const lineCoords = geometry.coordinates.map((coord: [number, number]) => 
          coordinatesToLatLng(coord)
        );
        return (
          <Polyline
            key={id}
            positions={lineCoords}
            pathOptions={{
              color: color,
              weight: 3,
              opacity: 0.8
            }}
          >
            <Popup>
              <div style={{ color: '#000' }}>
                <strong>{properties.name}</strong><br />
                Type: {type}<br />
                Points: {geometry.coordinates.length}<br />
                Created: {new Date(properties.createdAt).toLocaleString()}<br />
                <button 
                  onClick={() => removeFeature(id)}
                  style={{ 
                    marginTop: '8px', 
                    padding: '4px 8px',
                    backgroundColor: '#ff4444',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </Popup>
          </Polyline>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {features.map(renderFeature)}
    </>
  );
};

export default FeatureRenderer;