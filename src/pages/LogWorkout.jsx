import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'

export default function LogWorkout() {
  const [workoutType, setWorkoutType] = useState('running')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const [runningForm, setRunningForm] = useState({
    run_type: 'easy',
    distance_km: '',
    duration_minutes: '',
    avg_heart_rate: '',
    max_heart_rate: '',
    notes: '',
  })

  const [strengthForm, setStrengthForm] = useState({
    exercise_name: '',
    sets: '',
    reps: '',
    weight_kg: '',
    notes: '',
  })

  const [calories, setCalories] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const payload = {
        workout_type: workoutType,
        calories_burned: calories ? parseFloat(calories) : null,
      }

      if (workoutType === 'running') {
        payload.notes = runningForm.notes || null
        payload.running_detail = {
          run_type: runningForm.run_type,
          distance_km: parseFloat(runningForm.distance_km),
          duration_minutes: parseInt(runningForm.duration_minutes),
          avg_heart_rate: runningForm.avg_heart_rate ? parseInt(runningForm.avg_heart_rate) : null,
          max_heart_rate: runningForm.max_heart_rate ? parseInt(runningForm.max_heart_rate) : null,
        }
      }

      if (workoutType === 'gym') {
        payload.notes = strengthForm.notes || null
        payload.gym_detail = {
          exercise_name: strengthForm.exercise_name,
          sets: parseInt(strengthForm.sets),
          reps: parseInt(strengthForm.reps),
          weight_kg: strengthForm.weight_kg ? parseFloat(strengthForm.weight_kg) : null,
        }
      }

      await client.post('/workouts/', payload)
      navigate('/')
    } catch (err) {
      setError('Failed to log workout. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">FitTrack</h1>
        <Link to="/" className="text-gray-400 hover:text-white text-sm transition">
          ← Back
        </Link>
      </nav>

      <div className="max-w-lg mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">Log Workout</h2>

        {/* Workout type selector */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setWorkoutType('running')}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${
              workoutType === 'running'
                ? 'bg-green-600 text-white'
                : 'bg-gray-900 text-gray-400 hover:text-white'
            }`}
          >
            🏃 Running
          </button>
          <button
            onClick={() => setWorkoutType('gym')}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${
              workoutType === 'gym'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-900 text-gray-400 hover:text-white'
            }`}
          >
            🏋️ Strength
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Running form */}
          {workoutType === 'running' && (
            <>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Run Type</label>
                <select
                  value={runningForm.run_type}
                  onChange={e => setRunningForm({ ...runningForm, run_type: e.target.value })}
                  className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="easy">Easy</option>
                  <option value="tempo">Tempo</option>
                  <option value="intervals">Intervals</option>
                  <option value="long run">Long Run</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Distance (km)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={runningForm.distance_km}
                    onChange={e => setRunningForm({ ...runningForm, distance_km: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="5.0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    value={runningForm.duration_minutes}
                    onChange={e => setRunningForm({ ...runningForm, duration_minutes: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="30"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Avg Heart Rate</label>
                  <input
                    type="number"
                    value={runningForm.avg_heart_rate}
                    onChange={e => setRunningForm({ ...runningForm, avg_heart_rate: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="145"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Max Heart Rate</label>
                  <input
                    type="number"
                    value={runningForm.max_heart_rate}
                    onChange={e => setRunningForm({ ...runningForm, max_heart_rate: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="165"
                  />
                </div>
              </div>
            </>
          )}

          {/* Strength form */}
          {workoutType === 'gym' && (
            <>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Exercise</label>
                <input
                  type="text"
                  value={strengthForm.exercise_name}
                  onChange={e => setStrengthForm({ ...strengthForm, exercise_name: e.target.value })}
                  className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Bench Press"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Sets</label>
                  <input
                    type="number"
                    value={strengthForm.sets}
                    onChange={e => setStrengthForm({ ...strengthForm, sets: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="4"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Reps</label>
                  <input
                    type="number"
                    value={strengthForm.reps}
                    onChange={e => setStrengthForm({ ...strengthForm, reps: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="10"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={strengthForm.weight_kg}
                    onChange={e => setStrengthForm({ ...strengthForm, weight_kg: e.target.value })}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="80"
                  />
                </div>
              </div>
            </>
          )}

          {/* Shared fields */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Calories Burned</label>
            <input
              type="number"
              value={calories}
              onChange={e => setCalories(e.target.value)}
              className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={workoutType === 'running' ? runningForm.notes : strengthForm.notes}
              onChange={e => {
                if (workoutType === 'running') {
                  setRunningForm({ ...runningForm, notes: e.target.value })
                } else {
                  setStrengthForm({ ...strengthForm, notes: e.target.value })
                }
              }}
              className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="How did it go?"
              rows={3}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-3 transition disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Workout'}
          </button>
        </form>
      </div>
    </div>
  )
}