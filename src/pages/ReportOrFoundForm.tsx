import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.ts'
import { useNavigate } from 'react-router-dom'
// Leaflet imports
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix for default Leaflet icon not appearing in React
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})
L.Marker.prototype.options.icon = DefaultIcon

export default function ReportItem() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false) 
  const [showMap, setShowMap] = useState(false) 
  const [user, setUser] = useState<any>(null)
  const [reportType, setReportType] = useState<'Lost' | 'Found'>('Lost')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isNotRobot, setIsNotRobot] = useState(false)
  
  const [position, setPosition] = useState<[number, number]>([12.6685, 123.8825])

  const [formData, setFormData] = useState({
    itemName: '',
    category: '',
    location: '',
    description: '',
    date: ''
  })

  const [mapDetails, setMapDetails] = useState({
    building: 'ICT Building',
    floor: 'Ground Floor',
    room: 'Computer Lab 1'
  })

  const campusData: any = {
    'ICT Building': {
      floors: ['Ground Floor', 'Second Floor'],
      rooms: ['Computer Lab 1', 'Computer Lab 2', 'IT Faculty', 'Server Room', 'ICT Hallway']
    },
    'Academic Building': {
      floors: ['Ground Floor', 'Second Floor', 'Third Floor'],
      rooms: ['Room 101', 'Room 102', 'Room 201', 'Room 202', 'Education Dept', 'General Hallway']
    },
    'Student Center': {
      floors: ['Ground Floor'],
      rooms: ['SSG Office', 'Student Lounge', 'Publication Office', 'Guidance Office']
    },
    'Library Building': {
      floors: ['Ground Floor', 'Second Floor'],
      rooms: ['Reading Area', 'E-Library Section', 'Circulation Desk', 'Reference Section']
    }
  }

  function LocationMarker() {
    useMapEvents({
      click(e) {
        setPosition([e.latlng.lat, e.latlng.lng])
      },
    })
    return <Marker position={position} />
  }

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) navigate('/login')
      setUser(user)
    }
    checkUser()
  }, [navigate])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isNotRobot) {
      alert('Please confirm you are not a robot.')
      return
    }
    setLoading(true)
    try {
      let imageUrl = ''
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `${user.id}/${fileName}`
        const { error: uploadError } = await supabase.storage
          .from('Item-Photos') 
          .upload(filePath, imageFile)
        if (uploadError) throw uploadError
        const { data: publicUrlData } = supabase.storage
          .from('Item-Photos')
          .getPublicUrl(filePath)
        imageUrl = publicUrlData.publicUrl
      }
      
      const finalLocation = `${formData.location}: ${mapDetails.building} - ${mapDetails.room} (${mapDetails.floor}) [GPS: ${position[0].toFixed(5)}, ${position[1].toFixed(5)}]`

      const { error } = await supabase.from('ReportedOrFound_Items').insert([{
        "Item_Name": formData.itemName,
        "Category": formData.category,
        "Location_Found": finalLocation,
        "Date_Found": formData.date,
        "Description": formData.description,
        "Status": reportType,
        "Image_Url": imageUrl,
        "Reporter_Id": user.id
      }])
      if (error) throw error
      setShowSuccess(true)
      setTimeout(() => {
        navigate('/dashboard')
      }, 3000)
    } catch (error: any) {
      alert(error.message)
      setLoading(false)
    }
  }

  const serifFont = { fontFamily: "'Merriweather', serif" };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 py-12 relative">
      
      {/* SMALLER MAP MODAL */}
      {showMap && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl rounded-xl overflow-hidden shadow-2xl p-5">
            <h2 style={serifFont} className="text-xl font-bold text-gray-800 mb-0.5">Pinpoint Item Location</h2>
            <p className="text-gray-500 text-[12px] mb-4">Select the building and floor, then drag the pin on the map to mark the exact spot.</p>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
              <div className="md:col-span-3 space-y-2">
                <div className="relative h-[260px] rounded-lg overflow-hidden border border-gray-200 shadow-inner group">
                  <div className="absolute top-2 left-2 right-2 z-[1000]">
                    <input type="text" placeholder="Search location..." className="w-full px-3 py-1.5 rounded border border-gray-200 shadow-sm text-[12px] outline-none" />
                  </div>
                  <MapContainer center={position} zoom={18} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <LocationMarker />
                  </MapContainer>
                </div>
                <div className="text-[10px] text-gray-400 leading-tight">
                  <p>Coordinates: {position[0].toFixed(5)}, {position[1].toFixed(5)}</p>
                  <p>Drag the pin to set the exact location.</p>
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 mb-1 block uppercase tracking-wider">Building</label>
                    <select 
                      value={mapDetails.building} 
                      onChange={(e) => setMapDetails({
                        ...mapDetails, 
                        building: e.target.value,
                        floor: campusData[e.target.value].floors[0],
                        room: campusData[e.target.value].rooms[0]
                      })} 
                      className="w-full p-1.5 border border-gray-200 rounded text-[13px] bg-white"
                    >
                      {Object.keys(campusData).map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 mb-1 block uppercase tracking-wider">Floor/Area</label>
                    <select 
                      value={mapDetails.floor} 
                      onChange={(e) => setMapDetails({...mapDetails, floor: e.target.value})} 
                      className="w-full p-1.5 border border-gray-200 rounded text-[13px] bg-white"
                    >
                      {campusData[mapDetails.building].floors.map((f: string) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-gray-500 mb-1 block uppercase tracking-wider">Room</label>
                    <select 
                      value={mapDetails.room} 
                      onChange={(e) => setMapDetails({...mapDetails, room: e.target.value})} 
                      className="w-full p-1.5 border border-gray-200 rounded text-[13px] bg-white"
                    >
                      {campusData[mapDetails.building].rooms.map((r: string) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>

                <div className="mt-4 p-2.5 bg-gray-50/50 rounded-lg border border-gray-100 space-y-1.5">
                  <h4 className="text-[10px] font-bold text-gray-700 uppercase tracking-tight">Confirmed Details</h4>
                  <div className="space-y-1 text-[10px] text-gray-600">
                    <div className="flex items-center gap-2">
                      <span className="text-red-500 text-[12px]">📍</span>
                      <p>Lat: {position[0].toFixed(2)}, Long: {position[1].toFixed(3)}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-blue-500 text-[12px]">🏢</span>
                      <p>SorSU {mapDetails.building}, {mapDetails.floor}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button onClick={() => setShowMap(false)} className="flex-1 py-1.5 border border-gray-200 rounded text-[12px] font-medium hover:bg-gray-50">Cancel</button>
                  <button onClick={() => setShowMap(false)} className="flex-[1.5] py-1.5 bg-[#800000] text-white rounded text-[12px] font-bold shadow-md hover:bg-[#600000]">Confirm Location</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm transition-all duration-500">
          <div className="text-center space-y-6">
            <div className="flex items-center justify-center w-24 h-24 mx-auto bg-green-100 rounded-full animate-bounce">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 style={serifFont} className="text-3xl font-bold text-gray-800">Thank you for submitting!</h2>
            <p className="text-gray-500 animate-pulse">Your report is now being processed...</p>
          </div>
        </div>
      )}

      {/* MAIN FORM - Updated width to max-w-6xl and added matching padding */}
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 p-8 md:p-16">
        <div className="text-center mb-10">
          <h1 style={serifFont} className="text-4xl font-black text-gray-800 mb-4 tracking-tight">Report a Lost or Found Item</h1>
          <p className="text-gray-500 text-sm">Provide detailed information to help our community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <p className="text-sm text-gray-600">I am reporting a</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button type="button" onClick={() => setReportType('Lost')} className={`flex items-center justify-start p-4 rounded-xl border-2 transition-all ${reportType === 'Lost' ? 'border-[#800000] bg-red-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${reportType === 'Lost' ? 'bg-[#800000] text-white' : 'bg-gray-100 text-gray-400'}`}>
                  <span className="font-bold">!</span>
                </div>
                <p className="font-bold text-sm text-gray-800">Lost Item</p>
              </button>
              <button type="button" onClick={() => setReportType('Found')} className={`flex items-center justify-start p-4 rounded-xl border-2 transition-all ${reportType === 'Found' ? 'border-green-600 bg-green-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${reportType === 'Found' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                  <span className="font-bold">✓</span>
                </div>
                <p className="font-bold text-sm text-gray-800">Found Item</p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Item name</label>
              <input type="text" required placeholder="e.g. Blue Backpack" className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-[#800000] outline-none" onChange={(e) => setFormData({...formData, itemName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Category</label>
              <select required className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-[#800000] outline-none bg-white" onChange={(e) => setFormData({...formData, category: e.target.value})}>
                <option value="">Select a category</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Documents">Documents</option>
                <option value="Valuables">Valuables</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-600">Detailed description</label>
            <textarea rows={3} required placeholder="Distinctive features, colors, etc." className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-[#800000] outline-none resize-none" onChange={(e) => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Location Area</label>
              <div className="flex gap-2">
                <select required className="flex-1 px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-[#800000] outline-none bg-white" onChange={(e) => setFormData({...formData, location: e.target.value})}>
                  <option value="">Select location</option>
                  <option value="Guard House">Guard House</option>
                  <option value="Student Center">Student Center</option>
                  <option value="Academic Building">Academic Building</option>
                  <option value="Campus Canteen">Campus Canteen</option>
                  <option value="Library">Library Building</option>
                  <option value="Gymnasium">Gymnasium</option>
                  <option value="Other">Other</option>
                </select>
                <button type="button" onClick={() => setShowMap(true)} className="px-4 border border-gray-200 rounded-lg text-sm text-gray-800 bg-white hover:border-gray-300 transition-colors flex items-center gap-2">
                  <span className="text-lg">📍</span>
                  <span className="hidden sm:inline">Pinpoint</span>
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-gray-600">Date</label>
              <input type="date" required className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:ring-1 focus:ring-[#800000] outline-none" onChange={(e) => setFormData({...formData, date: e.target.value})} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-600">Photos</label>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center transition-colors hover:border-[#800000]/30 relative">
              {imagePreview ? (
                <div className="relative w-full flex flex-col items-center">
                  <img src={imagePreview} alt="Preview" className="max-h-48 rounded-lg mb-4" />
                  <button type="button" onClick={() => {setImageFile(null); setImagePreview(null)}} className="text-red-600 text-xs font-bold underline">Remove and change</button>
                </div>
              ) : (
                <>
                  <svg className="w-10 h-10 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  <p className="text-sm text-gray-500"><span className="text-[#3572E3] font-bold cursor-pointer">Upload a file</span> or drag and drop</p>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input type="checkbox" id="robot-check" checked={isNotRobot} onChange={(e) => setIsNotRobot(e.target.checked)} className="w-4 h-4 border-gray-300 rounded focus:ring-[#800000]" />
            <label htmlFor="robot-check" className="text-sm text-gray-600">I am not a <span className="text-[#800000] font-bold uppercase">Robot</span></label>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 bg-[#800000] text-white font-bold rounded-lg shadow-xl hover:bg-[#600000] transition-all">
            {loading ? 'Submitting Report...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  )
}