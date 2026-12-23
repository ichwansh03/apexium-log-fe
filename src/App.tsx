import { Routes, Route } from 'react-router-dom'
import './App.css'
import Sidebar from './components/layout/Sidebar/Sidebar'
import LogList from './components/logs/LogList/LogList'
import TraceManagement from './components/trace/TraceManagement/TraceManagement'
import ActiveUsers from './components/metadata/ActiveUsers/ActiveUsers'
import ActiveClasses from './components/metadata/ActiveClasses/ActiveClasses'
import ActiveTriggers from './components/metadata/ActiveTriggers/ActiveTriggers'
import ActiveVisualforce from './components/metadata/ActiveVisualforce/ActiveVisualforce'
import ActiveReports from './components/metadata/ActiveReports/ActiveReports'
import ActiveDebugLevels from './components/metadata/ActiveDebugLevels/ActiveDebugLevels'
import DiffPage from './components/diff/DiffPage/DiffPage'

function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-container">
        <main className="main-content">
          <Routes>
            <Route path="/" element={<LogList />} />
            <Route path="/traces" element={<TraceManagement />} />
            <Route path="/active-users" element={<ActiveUsers />} />
            <Route path="/active-classes" element={<ActiveClasses />} />
            <Route path="/active-triggers" element={<ActiveTriggers />} />
            <Route path="/active-visualforce" element={<ActiveVisualforce />} />
            <Route path="/active-reports" element={<ActiveReports />} />
            <Route path="/debug-levels" element={<ActiveDebugLevels />} />
            <Route path="/compare/:entityType/:entityId" element={<DiffPage />} />
          </Routes>
        </main>
        <footer className="app-footer">
          <div className="ticks"></div>
          <p>© 2026 Ichwan Sholihin</p>
        </footer>
      </div>
    </div>
  )
}

export default App
