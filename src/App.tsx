import React from 'react';
import Toolbar from './components/Toolbar';
import MapContainer from './components/MapContainer';
import './App.css';

const App: React.FC = () => {
  return (
    <div className="app">
      <Toolbar />
      <MapContainer />
    </div>
  );
};

export default App;