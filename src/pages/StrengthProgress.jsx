import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import client from '../api/client'

export default function StrengthProgress() {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedExercise, setSelectedExercise] = useState(null)

  useEffect(() => {
    async function fetchWorkouts() {
      try {
        const response = await client.get('/workouts/')
        const strength = response.data
          .filter(w => w.workout_type === 'gym' && w.gym_detail)
          .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        setWorkouts(strength)

        const exercises = [...new Set(strength.map(w => w.gym_detail.exercise_name))]
        if (exercises.length > 0) setSelectedExercise(exercises[0])
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    fetchWorkouts()
  }, [])

  const exercises = [...new Set(workouts.map(w => w.gym_detail.exercise_name))]

  const chartData = workouts
    .filter(w => w.gym_detail.exercise_name === selectedExercise)
    .map(w => ({
      date: new Date(w.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      weight: w.gym_detail.weight_kg,
      sets: w.gym_detail.sets,
      reps: w.gym_detail.reps,
      volume: w.gym_detail.weight_kg * w.gym_detail.sets * w.gym_detail.reps,
    }))

  const selectedWorkouts = workouts.filter(w => w.gym_detail.exercise_name === selectedExercise)
  const bestWeight = selectedWorkouts.length
    ? Math.max(...selectedWorkouts.map(w => w.gym_detail.weight_kg || 0))
    : 0
  const totalSessions = selectedWorkouts.length

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-white">FitTrack</h1>
        <Link to="/" className="text-gray-400 hover:text-white text-sm transition">
          ← Back
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">🏋️ Strength Progress</h2>

        {loading && <p className="text-gray-400">Loading...</p>}

        {!loading && workouts.length === 0 && (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <p className="text-gray-400 mb-4">No strength workouts yet</p>
            <Link to="/log" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
              Log your first workout
            </Link>
          </div>
        )}

        {!loading && workouts.length > 0 && (
          <>
            {/* Exercise selector */}
            <div className="mb-6">
              <p className="text-sm text-gray-400 mb-2">Select Exercise</p>
              <div className="flex flex-wrap gap-2">
                {exercises.map(exercise => (
                  <button
                    key={exercise}
                    onClick={() => setSelectedExercise(exercise)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedExercise === exercise
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-900 text-gray-400 hover:text-white'
                    }`}
                  >
                    {exercise}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Best Weight</p>
                <p className="text-2xl font-bold">{bestWeight}kg</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Sessions</p>
                <p className="text-2xl font-bold">{totalSessions}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-4">
                <p className="text-gray-400 text-xs mb-1">Last Volume</p>
                <p className="text-2xl font-bold">
                  {chartData.length > 0 ? chartData[chartData.length - 1].volume : 0}kg
                </p>
              </div>
            </div>

            {/* Chart */}
            {chartData.length > 1 ? (
              <div className="bg-gray-900 rounded-xl p-6 mb-8">
                <p className="text-sm text-gray-400 mb-4">Weight lifted over time (kg)</p>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      stroke="#a855f7"
                      strokeWidth={2}
                      dot={{ fill: '#a855f7', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="bg-gray-900 rounded-xl p-6 mb-8 text-center">
                <p className="text-gray-400 text-sm">Log at least 2 sessions of {selectedExercise} to see your progress graph</p>
              </div>
            )}

            {/* Session history */}
            <h3 className="text-lg font-semibold mb-4">Session History</h3>
            <div className="space-y-2">
              {[...selectedWorkouts].reverse().map(w => (
                <div key={w.id} className="bg-gray-900 rounded-xl px-5 py-4 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-white">{w.gym_detail.exercise_name}</p>
                    <p className="text-sm text-gray-300">
                      {w.gym_detail.sets} sets × {w.gym_detail.reps} reps
                      {w.gym_detail.weight_kg ? ` · ${w.gym_detail.weight_kg}kg` : ''}
                    </p>
                    {w.notes && <p className="text-xs text-gray-500 mt-1">{w.notes}</p>}
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(w.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}