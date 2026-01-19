# OpenStreetMap Drawing Application

A React.js + TypeScript web application that renders OpenStreetMap tiles and allows users to draw and manage geometrical features with spatial constraints.

## Features

- **Map Rendering**: OpenStreetMap free tiles with smooth zooming and panning
- **Drawing Tools**: Polygon, Rectangle, Circle, and Line String drawing capabilities
- **Spatial Constraints**: Non-overlapping polygonal features with auto-trimming
- **Export Functionality**: Export all features as GeoJSON
- **Dynamic Configuration**: Configurable limits for each shape type
- **Black & White Theme**: Clean monochrome UI design

## Setup & Run Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd openstreetmap-drawing-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
```

## Usage

### Drawing Features

1. **Select a drawing tool** from the left toolbar
2. **Click on the map** to start drawing:
   - **Polygon**: Click to add points, click near the first point to close
   - **Rectangle**: Click for first corner, click again for opposite corner
   - **Circle**: Click for center, click again to set radius
   - **Line String**: Click to add points, double-click to finish

3. **Press ESC** to cancel current drawing operation

### Feature Management

- **View feature details**: Click on any feature to see its popup with information
- **Delete features**: Use the delete button in feature popups
- **Export all features**: Click "Export GeoJSON" button in the toolbar
- **Clear all features**: Click "Clear All" button in the toolbar

## Polygon Overlap Logic

The application implements sophisticated spatial constraints for polygonal features (Polygon, Rectangle, Circle):

### Non-Overlapping Rules

1. **Overlap Detection**: Uses Turf.js library for precise geometric calculations
2. **Auto-Trimming**: When overlap is detected, the new polygon is automatically trimmed to remove overlapping areas
3. **Containment Prevention**: Prevents creating polygons that fully enclose existing polygons
4. **Line String Exemption**: Line strings can freely cross or overlap any features

### Implementation Details

- **Spatial Operations**: Located in `src/utils/spatialOperations.ts`
- **Turf.js Integration**: Converts features to Turf.js format for geometric operations
- **Circle Handling**: Circles are converted to polygons for overlap calculations
- **Error Handling**: Graceful fallbacks when geometric operations fail

### Algorithm Flow

1. User completes drawing a polygonal feature
2. System checks for overlaps with existing polygonal features
3. If overlap detected:
   - Calculate difference geometry using Turf.js
   - Replace original with trimmed geometry
   - If result is empty, reject the feature
4. If containment detected, reject the feature with error message

## Dynamic Configuration

Shape limits are easily configurable in `src/store/drawingStore.ts`:

```typescript
shapeLimits: {
  polygon: 10,    // Maximum 10 polygons
  rectangle: 5,   // Maximum 5 rectangles
  circle: 8,      // Maximum 8 circles
  linestring: 15  // Maximum 15 line strings
}
```

## Sample GeoJSON Export

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[-0.1, 51.5], [-0.05, 51.5], [-0.05, 51.52], [-0.1, 51.52], [-0.1, 51.5]]]
      },
      "properties": {
        "name": "Rectangle 1",
        "color": "#ffffff",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "featureType": "rectangle"
      }
    },
    {
      "type": "Feature",
      "geometry": {
        "type": "Point",
        "coordinates": [-0.09, 51.505]
      },
      "properties": {
        "name": "Circle 1",
        "color": "#cccccc",
        "createdAt": "2024-01-15T10:35:00.000Z",
        "featureType": "circle",
        "radius": 500
      }
    }
  ]
}
```

## Technology Stack

- **React.js 18** - UI framework
- **TypeScript** - Type safety
- **Leaflet** - Map rendering
- **React-Leaflet** - React integration for Leaflet
- **Turf.js** - Geospatial analysis
- **Zustand** - State management
- **OpenStreetMap** - Map tiles

## Project Structure

```
src/
├── components/          # React components
│   ├── Toolbar.tsx     # Drawing tools and controls
│   ├── MapContainer.tsx # Map wrapper component
│   ├── DrawingHandler.tsx # Drawing interaction logic
│   └── FeatureRenderer.tsx # Feature display component
├── store/              # State management
│   └── drawingStore.ts # Zustand store
├── types/              # TypeScript definitions
│   └── index.ts        # Feature and state types
├── utils/              # Utility functions
│   ├── spatialOperations.ts # Polygon overlap logic
│   ├── geoJsonExport.ts    # Export functionality
│   └── helpers.ts          # General utilities
└── App.tsx             # Main application component
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License