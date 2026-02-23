// src/pages/Login.tsx
import { useState } from 'react'
import { supabase } from '../lib/supabase.ts'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [recoverySent, setRecoverySent] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    const userRole = data.user?.user_metadata?.role?.toLowerCase()

    if (isAdmin && userRole !== 'admin') {
      await supabase.auth.signOut()
      setError("Access Denied: This account does not have Admin privileges.")
      setLoading(false)
      return
    }

    if (isAdmin) {
      navigate('/admin')
    } else {
      navigate('/dashboard')
    }
    
    setLoading(false)
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    })

    if (error) {
      setError(error.message)
    } else {
      setRecoverySent(true)
    }
    setLoading(false)
  }

  const serifFont = { fontFamily: "'Merriweather', serif" };

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed flex items-center justify-center"
      style={{
        backgroundImage: `url('/images/sorsu-building.png')`,
        fontFamily: "'Lato', sans-serif"
      }}
    >
      <div className="w-full max-w-5xl bg-white rounded-lg shadow-2xl overflow-hidden m-4">
        <div className="flex flex-col md:flex-row min-h-[600px]">
          
          <div className="w-full md:w-1/2 bg-[#800000] p-10 md:p-14 text-white flex flex-col justify-center items-center text-center">
            <h1 style={serifFont} className="text-3xl md:text-4xl font-black mb-6 leading-tight">
              SorSU Lost and Found System
            </h1>
            <p className="text-base md:text-lg opacity-90 font-light max-w-xs">
              Helping our community connect with their lost belongings.
            </p>
          </div>

          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white">
            
            {!showRecovery && (
              <div className="flex border-b border-gray-100 mb-8 text-sm">
                <button
                  type="button"
                  onClick={() => { setIsAdmin(false); setError(null); }}
                  className={`flex-1 py-3 font-bold transition-all ${!isAdmin ? 'border-b-2 border-[#800000] text-[#800000]' : 'text-gray-400'}`}
                >
                  User Login
                </button>
                <button
                  type="button"
                  onClick={() => { setIsAdmin(true); setError(null); }}
                  className={`flex-1 py-3 font-bold transition-all ${isAdmin ? 'border-b-2 border-[#800000] text-[#800000]' : 'text-gray-400'}`}
                >
                  Admin Login
                </button>
              </div>
            )}

            {showRecovery ? (
              <div className="animate-fadeIn">
                <h2 style={serifFont} className="text-2xl font-bold text-gray-800 mb-4">Account Recovery</h2>
                <p className="text-gray-500 text-sm mb-6">Enter your registered email address below.</p>

                {recoverySent ? (
                  <div className="text-center py-4">
                    <p className="text-green-600 font-medium mb-4">✅ Reset link sent!</p>
                    <button onClick={() => {setShowRecovery(false); setRecoverySent(false)}} className="text-[#800000] font-bold hover:underline">
                      Back to Login
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePasswordReset} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1 tracking-wider">Email Address</label>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" placeholder="Enter your email" required />
                    </div>
                    {error && <p className="text-red-600 text-[10px] font-bold">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full py-2.5 bg-[#800000] text-white font-bold rounded hover:bg-[#600000] transition-all text-sm tracking-wider">
                      {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                    <button type="button" onClick={() => setShowRecovery(false)} className="w-full text-gray-500 text-[11px] hover:text-[#800000] mt-2 font-bold">
                      Back to Login
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="animate-fadeIn">
                <h2 style={serifFont} className="text-2xl font-bold text-[#800000] mb-8 text-center">
                  {isAdmin ? 'Login to your Admin Account' : 'Login to your Account'}
                </h2>

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 tracking-wider">Email Address</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" placeholder="Enter your email" required />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1 tracking-wider">Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" placeholder="Enter your password" required />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center text-[10px] text-gray-600 cursor-pointer font-bold">
                      <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="mr-2 accent-[#800000]" />
                      Remember me
                    </label>
                    <button type="button" onClick={() => setShowRecovery(true)} className="text-[10px] text-[#800000] font-bold hover:underline">
                      Forgot Password?
                    </button>
                  </div>

                  {error && <p className="text-red-600 text-[10px] text-center font-bold bg-red-50 py-2 rounded">{error}</p>}

                  <button type="submit" disabled={loading} className="w-full py-2.5 bg-[#800000] text-white font-bold rounded hover:bg-[#600000] transition-all text-sm tracking-wider shadow-md">
                    {loading ? 'Verifying...' : 'Login'}
                  </button>
                </form>

                <div className="text-center mt-10">
                  <p className="text-[11px] text-gray-500 tracking-tight">
                    Don't have an account?{' '}
                    <a href="/signup" className="text-[#800000] font-black hover:underline">
                      Register Now
                    </a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}