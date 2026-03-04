import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import FocusDashboard from './pages/FocusDashboard';
import PremiumSub from './pages/PremiumSub';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[var(--color-dark-bg)] text-white">
        <header className="flex justify-between items-center p-6 border-b border-[var(--color-dark-panel-border)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold">FA</div>
            <h1 className="text-xl font-semibold tracking-tight">Focus AI</h1>
          </div>
          <nav className="flex items-center gap-6">
            <Link to="/" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
            <Link to="/premium" className="px-4 py-2 rounded-full bg-[var(--color-dark-panel)] border font-medium border-purple-500/30 text-purple-400 hover:bg-purple-500/10 transition-colors">Deepwork Quest</Link>
          </nav>
        </header>

        <main className="max-w-7xl mx-auto p-6 md:p-8">
          <Routes>
            <Route path="/" element={<FocusDashboard />} />
            <Route path="/premium" element={<PremiumSub />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
