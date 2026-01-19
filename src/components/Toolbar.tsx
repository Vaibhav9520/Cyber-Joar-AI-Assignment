import React from 'react';
import { useDrawingStore } from '../store/drawingStore';
import { DrawingMode } from '../types';
import { exportToGeoJSON, downloadGeoJSON } from '../utils/geoJsonExport';
import './Toolbar.css';

const Toolbar: React.FC = () => {
  const {
    drawingMode,
    setDrawingMode,
    features,
    clearFeatures,
    shapeLimits,
    getFeaturesByType,
    canAddFeature
  } = useDrawingStore();

  const tools: { mode: DrawingMode; label: string; icon: string }[] = [
    { mode: 'polygon', label: 'Polygon', icon: '⬟' },
    { mode: 'rectangle', label: 'Rectangle', icon: '▭' },
    { mode: 'circle', label: 'Circle', icon: '○' },
    { mode: 'linestring', label: 'Line', icon: '〰' }
  ];

  const handleToolClick = (mode: DrawingMode) => {
    if (mode && !canAddFeature(mode)) {
      alert(`Maximum ${shapeLimits[mode]} ${mode}s allowed`);
      return;
    }
    setDrawingMode(drawingMode === mode ? null : mode);
  };

  const handleExport = () => {
    if (features.length === 0) {
      alert('No features to export');
      return;
    }
    
    const geoJson = exportToGeoJSON(features);
    downloadGeoJSON(geoJson, `map-features-${Date.now()}.geojson`);
  };

  const handleClear = () => {
    if (features.length === 0) return;
    if (window.confirm('Clear all features?')) {
      clearFeatures();
    }
  };

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <h3>Drawing Tools</h3>
        <div className="tool-buttons">
          {tools.map(({ mode, label, icon }) => {
            const count = getFeaturesByType(mode!).length;
            const limit = shapeLimits[mode!];
            const isDisabled = !canAddFeature(mode!);
            
            return (
              <button
                key={mode}
                className={`tool-button ${drawingMode === mode ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
                onClick={() => handleToolClick(mode)}
                disabled={isDisabled}
                title={`${label} (${count}/${limit})`}
              >
                <span className="tool-icon">{icon}</span>
                <span className="tool-label">{label}</span>
                <span className="tool-count">{count}/{limit}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="toolbar-section">
        <h3>Actions</h3>
        <div className="action-buttons">
          <button 
            className="action-button export"
            onClick={handleExport}
            disabled={features.length === 0}
          >
            📥 Export GeoJSON
          </button>
          <button 
            className="action-button clear"
            onClick={handleClear}
            disabled={features.length === 0}
          >
            🗑 Clear All
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h3>Features</h3>
        <div className="feature-count">
          <div>Total: {features.length}</div>
          {tools.map(({ mode, label }) => (
            <div key={mode}>
              {label}: {getFeaturesByType(mode!).length}/{shapeLimits[mode!]}
            </div>
          ))}
        </div>
      </div>

      {drawingMode && (
        <div className="drawing-hint">
          <p>Drawing: {drawingMode}</p>
          <p>Click ESC to cancel</p>
        </div>
      )}
    </div>
  );
};

export default Toolbar;