// src/pages/AdminDashboard.tsx
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.ts';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, BarChart, Bar 
} from 'recharts';

interface Stats {
  totalReports: number;
  totalUsers: number;
  successRate: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalReports: 0,
    totalUsers: 0,
    successRate: '0%',
  });
  const [loading, setLoading] = useState(true);

  const locationData = [
    { name: 'ICT Building', count: 12 },
    { name: 'Academic', count: 18 },
    { name: 'Student Ctr', count: 7 },
    { name: 'Library', count: 5 },
    { name: 'Gymnasium', count: 9 },
  ];

  const statusData = [
    { name: 'Lost', value: 45 },
    { name: 'Found', value: 32 },
    { name: 'Claimed', value: 23 },
  ];

  const COLORS = ['#800000', '#0BDA0B', '#3C82F5'];
  const serifFont = { fontFamily: "'Merriweather', serif" };

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      try {
        const { count: reportCount } = await supabase
          .from('items') 
          .select('*', { count: 'exact', head: true });

        const { count: userCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        const { count: claimedCount } = await supabase
          .from('items')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'Claimed');

        const rate = reportCount ? Math.round(((claimedCount || 0) / reportCount) * 100) : 0;

        setStats({
          totalReports: reportCount || 0,
          totalUsers: userCount || 0,
          successRate: `${rate}%`,
        });
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen p-4 py-12 relative">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 p-8 md:p-16 animate-fadeIn">
        
        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start border-b border-gray-100 pb-8">
          <div className="text-left">
            <h1 style={{ ...serifFont, color: '#171A1F' }} className="text-4xl font-black mb-2 tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-gray-500 text-sm font-medium">
              System Overview & Management Control Center
            </p>
          </div>
          
          <div className="mt-4 md:mt-0 text-right">
            <span className="text-[10px] text-gray-400 font-bold block tracking-widest">
              Security Key
            </span>
            <span className="text-[11px] text-[#800000] font-black">
              SorSU_LAF@2026
            </span>
          </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Total Reports', value: stats.totalReports },
            { label: 'Registered Users', value: stats.totalUsers },
            { label: 'Recovery Success Rate', value: stats.successRate }
          ].map((stat, i) => (
            <div key={i} className="bg-gray-50/50 p-8 rounded-xl border border-gray-100 transition-all hover:border-[#800000]/20">
              <p className="text-[10px] font-black text-gray-400 mb-1 tracking-tight">{stat.label}</p>
              <p className="text-4xl font-black text-[#171A1F]">
                {loading ? <span className="animate-pulse">...</span> : stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-12">
          <div className="p-6 bg-white border border-gray-100 rounded-xl shadow-sm">
            <h3 style={serifFont} className="text-[11px] font-black text-gray-400 mb-6 tracking-widest">Campus Location Hotspots</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{fill: '#F9FAFB'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="count" fill="#800000" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 bg-white border border-gray-100 rounded-xl shadow-sm">
            <h3 style={serifFont} className="text-[11px] font-black text-gray-400 mb-6 tracking-widest">Item Status Breakdown</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {statusData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Management Section - Red highlight only on point */}
        <div className="mt-auto pt-10 border-t border-gray-100">
          <div className="flex items-center gap-4 mb-8">
            <h3 style={serifFont} className="text-xl font-bold text-[#171A1F] whitespace-nowrap">Quick Management</h3>
            <div className="h-[1px] w-full bg-gray-100"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              "Manage Reports", 
              "Manage Users", 
              "Manage Categories", 
              "Manage Locations", 
              "Claim Requests", 
              "System Audit"
            ].map((text) => (
              <button 
                key={text}
                className="py-4 px-4 border-2 border-gray-100 text-[#171A1F] rounded-lg font-bold transition-all text-[11px] tracking-widest hover:bg-[#800000] hover:text-white hover:border-[#800000] hover:shadow-lg active:scale-95"
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}