import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import VideoDetail from './pages/VideoDetail'
import SeriesDetail from './pages/SeriesDetail'
import AdminDashboard from './pages/AdminDashboard'
import AdminUpload from './pages/AdminUpload'
import AdminUsers from './pages/AdminUsers'
import AdminSeries from './pages/AdminSeries'
import AdminEpisodes from './pages/AdminEpisodes'
import AdminRoute from './components/AdminRoute'
import History from './pages/History'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-900 flex flex-col">
          <Navbar />
          <div className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/video/:id" element={<VideoDetail />} />
              <Route path="/series/:id" element={<SeriesDetail />} />
              <Route path="/history" element={<History />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute />}>
                <Route index element={<AdminDashboard />} />
                <Route path="upload" element={<AdminUpload />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="series" element={<AdminSeries />} />
                <Route path="series/:seriesId/episodes" element={<AdminEpisodes />} />
              </Route>
            </Routes>
          </div>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App





