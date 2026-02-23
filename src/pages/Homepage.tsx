import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();
  const serifFont = { fontFamily: "'Merriweather', serif" };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow py-12 px-4 sm:px-6 flex items-center justify-center">
        <div className="w-full max-w-6xl rounded-xl shadow-2xl overflow-hidden">
          
          {/* Hero Section */}
          <section className="relative h-[400px] flex items-center justify-center text-center text-white px-8">
            <div 
              className="absolute inset-0 z-0 bg-cover bg-center"
              style={{ 
                backgroundImage: 'url("https://images.unsplash.com/photo-1541339907198-e08756ebafe3?q=80&w=2070&auto=format&fit=crop")',
                filter: 'brightness(0.3)' 
              }}
            />
            <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#800000]/90 via-[#800000]/70 to-[#8B8000]/70 mix-blend-multiply" />

            <div className="relative z-20 max-w-2xl">
              <h1 style={serifFont} className="text-3xl md:text-4xl font-black mb-4 tracking-tight leading-tight">
                Never Lose Your Belongings Again
              </h1>
              {/* Updated text to Sorsogon State University official lost and found tracking system */}
              <p className="text-base md:text-lg mb-8 font-light text-[#A2ECF5]">
                Sorsogon State University official lost and found tracking system.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button 
                  onClick={() => navigate('/report')}
                  className="bg-white text-[#800000] px-8 py-2.5 rounded font-bold text-sm hover:bg-gray-100 transition-all shadow-lg"
                >
                  Report an Item
                </button>
                <button 
                  onClick={() => navigate('/search-items')}
                  className="text-white px-8 py-2.5 rounded font-bold text-sm hover:underline transition-all"
                >
                  Search Items
                </button>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-16 px-8 md:px-12 bg-white">
            <div className="text-center mb-12">
              <span className="text-[#3C82F5] font-extrabold tracking-[0.2em] text-[14px] uppercase block mb-2">Features</span>
              <h2 style={serifFont} className="text-2xl font-bold text-[#19191F]">How It Works</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <FeatureCard 
                type="clock" 
                title="Report Lost Items" 
                desc="Quickly report lost items with detailed descriptions and photos for easier identification." 
              />
              <FeatureCard 
                type="check" 
                title="Found Something?" 
                desc="Submit found items to help reunite them with their owners through our matching system." 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-6">
              <FeatureCard 
                type="bell" 
                title="Instant Notifications" 
                desc="Get notified immediately when a match is found between lost and found reports." 
              />
              <FeatureCard 
                type="map" 
                title="Campus Location Tags" 
                desc="Pinpoint exact locations where items were lost or found using our interactive campus map." 
              />
              <FeatureCard 
                type="shield" 
                title="Secure Verification" 
                desc="Our identity verification system ensures items are returned to their rightful owners." 
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-12 max-w-5xl mx-auto">
              <StatBox val="1,254+" label="Items Reported" />
              <StatBox val="942" label="Successful Returns" />
              <StatBox val="87%" label="Matching Accuracy" />
              <StatBox val="24h" label="Avg. Return Time" />
            </div>
          </section>

          {/* Testimonials */}
          <section className="py-16 px-8 md:px-12 bg-gray-50 border-t border-gray-100">
            <div className="text-center mb-12">
              <span className="text-[#3C82F5] font-extrabold tracking-[0.2em] text-[14px] uppercase block mb-2">Testimonials</span>
              <h2 style={serifFont} className="text-2xl font-bold text-[#19191F]">What Our Users Say</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <TestimonialCard 
                name="Lovely Montano" 
                role="BSCS Student" 
                text="I lost my wallet in the library and got it back the same day thanks to the notification system. The photo verification made the claiming process super secure!" 
              />
              <TestimonialCard 
                name="Jomar Belardo" 
                role="Faculty Member" 
                text="The QR code stickers saved my tablet when I left it in the faculty room. The finder scanned it and I got an immediate notification. Brilliant system!" 
              />
              <TestimonialCard 
                name="Rashelle Grayda" 
                role="Campus Security" 
                text="This system has reduced the number of unclaimed items in our office by over 70%. The automated reports help us manage items efficiently." 
              />
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="bg-[#B97778] py-20 text-center px-8">
            <h2 style={serifFont} className="text-3xl font-bold text-white mb-4">
              Ready to find what you've lost?
            </h2>
            <p className="text-[#93C8EC] text-base md:text-lg mb-10 max-w-3xl mx-auto font-light">
              Join hundreds of students and faculty members who've successfully reunited with their belongings.
            </p>
            <div className="flex flex-row justify-center items-center gap-12">
              <button 
                onClick={() => navigate('/signup')}
                className="bg-white text-[#19191F] px-10 py-3 rounded-md font-semibold text-sm shadow-xl hover:bg-gray-50 transition-all"
              >
                Create Account
              </button>
              <button 
                onClick={() => navigate('/search-items')}
                className="text-white font-medium text-sm hover:underline transition-all"
              >
                Search Items
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

// Sub-components
const FeatureCard = ({ type, title, desc }: { type: string, title: string, desc: string }) => {
  const renderIcon = () => {
    const props = { className: "w-4 h-4 text-white", fill: "none", stroke: "currentColor", strokeWidth: "2.5", viewBox: "0 0 24 24" };
    switch (type) {
      case 'clock': return <svg {...props}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
      case 'check': return <svg {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
      case 'bell': return <svg {...props}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
      case 'map': return <svg {...props}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
      case 'shield': return <svg {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>;
      default: return null;
    }
  };

  return (
    <div className="p-6 bg-white border border-gray-100 rounded-lg hover:shadow-md transition-shadow text-left">
      <div className="w-8 h-8 bg-[#3C82F5] flex items-center justify-center rounded-md mb-4 shadow-md">
        {renderIcon()}
      </div>
      <h3 className="font-bold text-[#4B4B4B] mb-2 text-sm">{title}</h3>
      <p className="text-[#A1A2A5] text-[11px] leading-relaxed">{desc}</p>
    </div>
  );
};

const StatBox = ({ val, label }: { val: string, label: string }) => (
  <div className="text-center p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
    <div className="text-lg font-black text-[#3C82F5] mb-1">{val}</div>
    <div className="text-[9px] font-bold text-[#A1A2A5] uppercase tracking-wider">{label}</div>
  </div>
);

const TestimonialCard = ({ name, role, text }: { name: string, role: string, text: string }) => (
  <div className="p-6 bg-white border border-gray-100 rounded-lg shadow-sm">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
        <img src={`https://i.pravatar.cc/100?u=${name}`} alt={name} className="grayscale" />
      </div>
      <div>
        <div className="font-bold text-[12px] text-[#19191F]">{name}</div>
        <div className="text-[10px] text-[#A1A2A5]">{role}</div>
      </div>
    </div>
    <p className="text-[#19191F] text-[11px] leading-relaxed italic">"{text}"</p>
  </div>
);

export default HomePage;