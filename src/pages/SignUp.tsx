import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.ts'

export default function SignUp() {
  const [isAdmin, setIsAdmin] = useState(false) 

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [sorsuId, setSorsuId] = useState('')
  const [role, setRole] = useState('Student')
  const [adminRole, setAdminRole] = useState('')
  const [adminKey, setAdminKey] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Security Configurations
  const SECRET_ADMIN_KEY = "SorSU_LaF@2026"; 
  const ALLOWED_DOMAIN = "@sorsu.edu.ph";

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (!agree) {
      setError('You must agree to the Terms of Service & Privacy Policy')
      return
    }
    
    setLoading(true)
    setError(null)

    // --- SECURITY LOGIC FOR ADMINS ---
    if (isAdmin) {
      if (!email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
        setError(`Admin registration requires a ${ALLOWED_DOMAIN} email.`);
        setLoading(false);
        return;
      }

      if (adminKey !== SECRET_ADMIN_KEY) {
        setError("Invalid Admin Key.");
        setLoading(false);
        return;
      }

      const { data: whitelist, error: whitelistError } = await supabase
        .from('authorized_admins')
        .select('email')
        .eq('email', email.toLowerCase())
        .single();

      if (whitelistError || !whitelist) {
        setError("This email is not authorized for Admin access.");
        setLoading(false);
        return;
      }
    }

    const userData: any = {
      full_name: fullName,
      sorsu_id: sorsuId,
      role: isAdmin ? 'admin' : role, 
    }

    if (isAdmin && adminRole) {
      userData.admin_role = adminRole
    }

    // 1. Authenticate & Create User
    // Note: The database trigger 'handle_new_user' will automatically 
    // create the profile row using the userData provided below.
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
        emailRedirectTo: window.location.origin + '/',
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    // 2. Success Check
    // We removed the manual 'profiles' insert here to prevent conflicts with the trigger.
    if (data.user) {
      setSuccess(true)
    } else {
      setError('An unexpected error occurred. Please try again.')
    }

    setLoading(false)
  }

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        window.location.href = isAdmin ? '/admin' : '/'
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [success, isAdmin])

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" style={{ fontFamily: "'Lato', sans-serif" }}>
        <div className="bg-green-50 border border-green-200 text-green-800 p-8 rounded-xl max-w-md w-full text-center shadow-lg">
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: "'Merriweather', serif" }}>
             Check your email!
          </h2>
          <p className="text-lg">
            We sent a confirmation link to <strong>{email}</strong>.
          </p>
        </div>
      </div>
    )
  }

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
          
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            
            <div className="flex border-b mb-6 text-sm">
              <button
                type="button"
                onClick={() => setIsAdmin(false)}
                className={`flex-1 py-2 font-bold transition-all ${!isAdmin ? 'border-b-2 border-[#800000] text-[#800000]' : 'text-gray-400'}`}
              >
                User Signup
              </button>
              <button
                type="button"
                onClick={() => setIsAdmin(true)}
                className={`flex-1 py-2 font-bold transition-all ${isAdmin ? 'border-b-2 border-[#800000] text-[#800000]' : 'text-gray-400'}`}
              >
                Admin Signup
              </button>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-[#800000] mb-8 text-center" style={{ fontFamily: "'Merriweather', serif" }}>
              SorSU Lost and Found System
            </h1>

            <form onSubmit={handleSignUp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" placeholder="Enter your full name" required />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" placeholder="Enter your email" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">SorSU ID Number</label>
                  <input type="text" value={sorsuId} onChange={e => setSorsuId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded outline-none text-sm" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      {isAdmin ? 'Admin Role' : 'I am'}
                    </label>
                    {isAdmin ? (
                        <select 
                          value={adminRole} 
                          onChange={e => setAdminRole(e.target.value)} 
                          className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-sm outline-none appearance-none"
                          required
                        >
                          <option value="">Select role</option>
                          <option value="Developer">Developer</option>
                          <option value="Manager">Manager</option>
                        </select>
                    ) : (
                        <select value={role} onChange={e => setRole(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-sm outline-none appearance-none">
                            <option value="Student">Student</option>
                            <option value="Teacher">Teacher</option>
                            <option value="Campus Security">Campus Security</option>
                        </select>
                    )}
                </div>
              </div>

              {isAdmin && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Admin Key</label>
                  <input 
                    type="password" 
                    value={adminKey} 
                    onChange={e => setAdminKey(e.target.value)} 
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-gray-400 outline-none text-sm" 
                    placeholder="Enter admin key"
                    required 
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded text-sm outline-none" placeholder="Enter password" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Confirm Password</label>
                  <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded text-sm outline-none" placeholder="Confirm password" required />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="h-3 w-3 accent-[#800000]" id="terms" />
                <label htmlFor="terms" className="text-[10px] text-gray-600">
                  I agree to the <span className="text-[#800000] font-bold">Terms of Service</span> & <span className="text-[#800000] font-bold">Privacy Policy</span>
                </label>
              </div>

              {error && <p className="text-red-600 text-[10px] text-center font-bold">{error}</p>}

              <button type="submit" disabled={loading || !agree} className="w-full py-2.5 bg-[#800000] text-white font-bold rounded hover:bg-[#600000] transition-all disabled:opacity-50 text-sm uppercase tracking-wider">
                {loading ? 'Processing...' : 'Signup'}
              </button>
            </form>

            <p className="mt-4 text-center text-[11px] text-gray-500">
              Already have an account? <a href="/login" className="text-gray-800 font-bold hover:underline">Sign in</a>
            </p>
          </div>

          <div className="hidden md:block md:w-1/2 relative">
            <img 
              src="/images/signup.png" 
              alt="SorSU Lost & Found Signboard" 
              className="absolute inset-0 w-full h-full object-cover"
              style={{ objectPosition: 'center' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}