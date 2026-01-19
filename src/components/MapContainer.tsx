import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { Map as LeafletMap } from 'leaflet';
import DrawingHandler from './DrawingHandler';
import FeatureRenderer from './FeatureRenderer';
import { useDrawingStore } from '../store/drawingStore';
import './MapContainer.css';

const MapContainerComponent: React.FC = () => {
  const mapRef = useRef<LeafletMap>(null);
  const { setDrawingMode } = useDrawingStore();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawingMode(null);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [setDrawingMode]);

  return (
    <div className="map-wrapper">
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        className="map-container"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <DrawingHandler />
        <FeatureRenderer />
      </MapContainer>
    </div>
  );
};

export default MapContainerComponent;