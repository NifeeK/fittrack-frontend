import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import LogWorkout from './pages/LogWorkout'
import RunningProgress from './pages/RunningProgress'
import StrengthProgress from './pages/StrengthProgress'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/log" element={<PrivateRoute><LogWorkout /></PrivateRoute>} />
        <Route path="/running" element={<PrivateRoute><RunningProgress /></PrivateRoute>} />
        <Route path="/strength" element={<PrivateRoute><StrengthProgress /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App