import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import DatasetList from './pages/DatasetList';
import DatasetDetail from './pages/DatasetDetail';
import ChartBuilder from './pages/ChartBuilder';
import SavedCharts from './pages/SavedCharts';
import ChatPanel from './pages/ChatPanel';
import FRBSFDemo from './pages/FRBSFDemo';
import ChartCloner from './pages/ChartCloner';
import './App.css';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="nav">
      <div className="nav-container">
        <div className="nav-brand">
          <span className="nav-logo">🔮☕</span>
          <div>
            <div className="nav-title">CHAI: Chart AI</div>
            <div className="nav-tagline">Insights served like chai</div>
          </div>
        </div>
        <ul className="nav-links">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              <span className="nav-icon">📁</span>
              <span>Datasets</span>
            </Link>
          </li>
          <li>
            <Link to="/chart-cloner" className={location.pathname === '/chart-cloner' ? 'active' : ''}>
              <span className="nav-icon">🎨</span>
              <span>Chart Cloner</span>
            </Link>
          </li>
          <li>
            <Link to="/saved-charts" className={location.pathname === '/saved-charts' ? 'active' : ''}>
              <span className="nav-icon">💾</span>
              <span>Saved Charts</span>
            </Link>
          </li>
          <li>
            <Link to="/frbsf-demo" className={location.pathname === '/frbsf-demo' ? 'active' : ''}>
              <span className="nav-icon">🏦</span>
              <span>FRBSF Template</span>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      
      <Routes>
        <Route path="/" element={<DatasetList />} />
        <Route path="/dataset/:id" element={<DatasetDetail />} />
        <Route path="/chart-builder/:id" element={<ChartBuilder />} />
        <Route path="/chart-cloner" element={<ChartCloner />} />
        <Route path="/saved-charts" element={<SavedCharts />} />
        <Route path="/chat/:id" element={<ChatPanel />} />
        <Route path="/frbsf-demo" element={<FRBSFDemo />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
