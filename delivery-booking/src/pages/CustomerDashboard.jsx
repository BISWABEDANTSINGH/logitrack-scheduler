import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, AlertCircle, CheckCircle2, 
  Leaf, Zap, Sparkles, Filter, SlidersHorizontal, 
  ArrowRight, TrendingUp, Package, ShieldCheck,
  Sun, Moon
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Utility to handle the API URL dynamically (Local vs Production)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function CustomerDashboard() {
  const [slots, setSlots] = useState([]);
  const [filter, setFilter] = useState('all');
  const [smartOptimize, setSmartOptimize] = useState(false);
  const [notification, setNotification] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [isDark, setIsDark] = useState(true);

  // 1. Fetch data from backend using dynamic API_URL
  useEffect(() => {
    fetch(`${API_URL}/api/slots`)
      .then(res => res.json())
      .then(data => setSlots(data))
      .catch(err => console.error("Failed to fetch slots:", err));
  }, []);

  const metrics = useMemo(() => {
    if (slots.length === 0) return { utilization: 0, ecoAvailable: 0, availableCount: 0 };
    const totalCapacity = slots.reduce((acc, s) => acc + s.capacity, 0);
    const totalBooked = slots.reduce((acc, s) => acc + s.booked, 0);
    const ecoAvailable = slots.filter(s => s.isEco && s.booked < s.capacity).length;
    return {
      utilization: Math.round((totalBooked / totalCapacity) * 100),
      ecoAvailable,
      availableCount: totalCapacity - totalBooked
    };
  }, [slots]);

  const nextBestSlot = useMemo(() => {
    if (smartOptimize) {
      return slots.find(s => s.isEco && s.booked < s.capacity && s.surge === 1.0) || 
             slots.find(s => s.booked < s.capacity);
    }
    return slots.find(s => s.booked < s.capacity);
  }, [slots, smartOptimize]);

  const filteredSlots = useMemo(() => {
    return slots.filter(slot => {
      if (filter === 'all') return true;
      if (filter === 'eco') return slot.isEco;
      return slot.period === filter;
    });
  }, [slots, filter]);

  // 2. Update booking endpoint dynamically
  const handleBookSlot = async (slotId) => {
    try {
      const response = await fetch(`${API_URL}/api/book/${slotId}`, { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        // 3. Fetch fresh data dynamically
        const freshData = await fetch(`${API_URL}/api/slots`).then(res => res.json());
        setSlots(freshData);
        showNotification("Slot successfully confirmed in database!");
        setSelectedSlotId(null);
      } else {
        showNotification("Error: Slot may be full.");
      }
    } catch (error) {
      console.error("Booking failed:", error);
    }
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 4000);
  };

  const theme = {
    bg: isDark ? 'bg-zinc-950' : 'bg-slate-50/50',
    textMain: isDark ? 'text-zinc-100' : 'text-slate-900',
    textMuted: isDark ? 'text-zinc-400' : 'text-slate-500',
    card: isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/80',
    accent: isDark ? 'orange' : 'indigo',
    primaryBg: isDark ? 'bg-orange-500 hover:bg-orange-600 text-zinc-950' : 'bg-indigo-600 hover:bg-indigo-700 text-white',
    primaryText: isDark ? 'text-orange-500' : 'text-indigo-600',
    gradientTop: isDark ? 'from-orange-500/10 via-amber-500/5' : 'from-indigo-500/10 via-sky-500/5',
  };

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-500 ${theme.bg} ${isDark ? 'text-zinc-200 selection:bg-orange-500/30' : 'text-slate-800 selection:bg-indigo-500/30'}`}>
      <div className={`absolute top-0 left-0 right-0 h-80 bg-gradient-to-b ${theme.gradientTop} to-transparent -z-10 pointer-events-none transition-colors duration-700`} />

      <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-8">
        
        {/* Navigation & Brand Header */}
        <header className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b transition-colors duration-500 ${isDark ? 'border-zinc-800' : 'border-slate-200/80'}`}>
          <div className="space-y-1 flex-1">
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm transition-colors duration-500 ${isDark ? 'bg-orange-500 text-zinc-950' : 'bg-indigo-600 text-white'}`}>
                Enterprise v2.4
              </span>
            </div>
            <h1 className={`text-3xl font-black tracking-tight sm:text-4xl transition-colors duration-500 ${theme.textMain}`}>
              LogiTrack <span className={`font-extrabold transition-colors duration-500 ${theme.primaryText}`}>Scheduler</span>
            </h1>
            <p className={`font-medium transition-colors duration-500 ${theme.textMuted}`}>Algorithmic capacity management and fulfillment matrix.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Link to Admin */}
            <Link to="/admin" className={`text-xs font-bold px-4 py-3 rounded-2xl border transition-all ${isDark ? 'border-zinc-700 text-zinc-400 hover:text-orange-400 hover:border-orange-500/50' : 'border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50'}`}>
              Admin Portal
            </Link>

            <button
              onClick={() => setIsDark(!isDark)}
              className={`p-3.5 rounded-2xl border transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                isDark 
                  ? 'bg-zinc-900 border-zinc-700 text-orange-400 hover:bg-zinc-800 hover:border-orange-500/50 shadow-lg shadow-orange-900/20' 
                  : 'bg-white border-slate-200 text-indigo-600 hover:bg-slate-50 hover:border-indigo-300 shadow-sm'
              }`}
            >
              {isDark ? <Sun className="w-5 h-5 animate-spin-slow" /> : <Moon className="w-5 h-5" />}
            </button>

            <button 
              onClick={() => setSmartOptimize(!smartOptimize)}
              className={`flex items-center space-x-3 px-5 py-3 rounded-2xl border transition-all duration-300 transform active:scale-98 ${
                smartOptimize 
                  ? (isDark ? 'bg-zinc-100 border-zinc-100 text-zinc-900 shadow-lg shadow-white/10' : 'bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-900/20')
                  : `${theme.card} ${theme.textMain} hover:border-${theme.accent}-500/30 shadow-sm`
              }`}
            >
              <div className={`p-1.5 rounded-lg transition-colors ${smartOptimize ? (isDark ? 'bg-orange-500 text-zinc-900' : 'bg-indigo-500 text-white') : (isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-500')}`}>
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold opacity-80 uppercase tracking-wider">AI Recommendation</p>
                <p className="text-sm font-semibold">{smartOptimize ? 'Eco-Optimizer Active' : 'Enable Smart Sorting'}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Executive Analytics Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className={`${theme.card} p-5 rounded-2xl shadow-sm transition-all duration-500 hover:shadow-md hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
              <p className={`text-sm font-semibold uppercase tracking-wider ${theme.textMuted}`}>System Allocation</p>
              <TrendingUp className={`w-5 h-5 ${theme.primaryText}`} />
            </div>
            <p className={`text-3xl font-bold mt-2 ${theme.textMain}`}>{metrics.utilization}%</p>
            <div className={`w-full h-2 rounded-full mt-3 overflow-hidden ${isDark ? 'bg-zinc-800' : 'bg-slate-100'}`}>
              <div className={`h-full rounded-full transition-all duration-1000 ${isDark ? 'bg-orange-500' : 'bg-indigo-600'}`} style={{ width: `${metrics.utilization}%` }} />
            </div>
          </div>
          
          <div className={`${theme.card} p-5 rounded-2xl shadow-sm transition-all duration-500 hover:shadow-md hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
              <p className={`text-sm font-semibold uppercase tracking-wider ${theme.textMuted}`}>Green Clusters</p>
              <Leaf className="w-5 h-5 text-emerald-500" />
            </div>
            <p className={`text-3xl font-bold mt-2 ${theme.textMain}`}>{metrics.ecoAvailable} Open</p>
            <p className="text-xs text-emerald-500 font-medium mt-3 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Direct neighborhood route matches
            </p>
          </div>

          <div className={`${theme.card} p-5 rounded-2xl shadow-sm transition-all duration-500 hover:shadow-md hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
              <p className={`text-sm font-semibold uppercase tracking-wider ${theme.textMuted}`}>Net Availability</p>
              <Package className={`w-5 h-5 ${isDark ? 'text-amber-500' : 'text-amber-500'}`} />
            </div>
            <p className={`text-3xl font-bold mt-2 ${theme.textMain}`}>{metrics.availableCount} Slots</p>
            <p className={`text-xs font-medium mt-3 ${theme.textMuted}`}>Dynamic cross-region capacities</p>
          </div>
        </section>

        {/* Matrix Management Section */}
        <div className="space-y-4">
          
          <div className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl shadow-sm transition-colors duration-500 ${theme.card}`}>
            <div className={`flex items-center space-x-2 px-2 ${theme.textMuted}`}>
              <Filter className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Matrix Filters</span>
            </div>
            
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'All Windows', value: 'all' },
                { label: '🌱 Eco-Optimized', value: 'eco' },
                { label: 'Morning', value: 'morning' },
                { label: 'Afternoon', value: 'afternoon' },
                { label: 'Evening', value: 'evening' },
              ].map(tab => (
                <button
                  key={tab.value}
                  onClick={() => setFilter(tab.value)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap border ${
                    filter === tab.value 
                      ? (isDark ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-indigo-50 text-indigo-700 border-indigo-200')
                      : `border-transparent ${isDark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-slate-600 hover:bg-slate-50'}`
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            {filteredSlots.length > 0 ? (
              filteredSlots.map(slot => {
                const isFull = slot.booked >= slot.capacity;
                const available = slot.capacity - slot.booked;
                const isSelected = selectedSlotId === slot.id;
                
                let rowStyles = '';
                if (isFull) {
                  rowStyles = isDark ? 'bg-zinc-900/50 border-zinc-800/50 opacity-60' : 'bg-slate-50/80 border-slate-200 opacity-60';
                } else if (isSelected) {
                  rowStyles = isDark ? 'bg-zinc-900 border-orange-500 shadow-lg ring-1 ring-orange-500/20 translate-x-1' : 'bg-white border-indigo-500 shadow-lg ring-1 ring-indigo-500/20 translate-x-1';
                } else {
                  rowStyles = isDark ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 hover:shadow-md' : 'bg-white border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300';
                }
                
                return (
                  <div key={slot.id} className={`relative overflow-hidden p-5 rounded-2xl border transition-all duration-300 ${rowStyles}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      
                      <div className="flex items-start space-x-4">
                        <div className={`p-3.5 rounded-xl border mt-0.5 transition-colors ${
                          isFull 
                            ? (isDark ? 'bg-zinc-800/50 border-zinc-700/50 text-zinc-600' : 'bg-slate-100 border-slate-200 text-slate-400') 
                            : (isDark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-slate-50 border-slate-200/60 text-slate-700')
                        }`}>
                          <Clock className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className={`font-bold text-lg tracking-tight ${isFull ? (isDark ? 'text-zinc-600' : 'text-slate-500') : theme.textMain}`}>
                              {slot.time}
                            </h3>
                            
                            {slot.isEco && (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md border uppercase ${isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'}`}>
                                <Leaf className="w-2.5 h-2.5" /> Eco-Match
                              </span>
                            )}
                            {slot.surge > 1.0 && !isFull && (
                              <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md border uppercase ${isDark ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-amber-50 text-amber-700 border-amber-200/60'}`}>
                                <Zap className="w-2.5 h-2.5 animate-pulse" /> Surge (x{slot.surge})
                              </span>
                            )}
                          </div>
                          
                          <p className={`text-sm font-medium ${theme.textMuted}`}>
                            {isFull ? (
                              <span className={`${isDark ? 'text-red-400' : 'text-rose-600'} font-semibold`}>Capacity Threshold Cleared</span>
                            ) : (
                              <span> Fulfill Matrix Capacity: <strong className={theme.textMain}>{slot.booked}/{slot.capacity}</strong> slots claimed</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className={`flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 ${isDark ? 'border-zinc-800' : 'border-slate-100'}`}>
                        <div className="hidden lg:flex flex-col items-end space-y-1 w-28">
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>Load Multiplier</span>
                          <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-zinc-800' : 'bg-slate-100'}`}>
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                isFull ? (isDark ? 'bg-zinc-600' : 'bg-slate-300') : slot.booked / slot.capacity > 0.7 ? 'bg-amber-500' : (isDark ? 'bg-orange-500' : 'bg-indigo-600')
                              }`}
                              style={{ width: `${(slot.booked / slot.capacity) * 100}%` }}
                            />
                          </div>
                        </div>

                        {isSelected ? (
                          <div className="flex items-center space-x-2 w-full md:w-auto animate-fade-in">
                            <button 
                              onClick={() => setSelectedSlotId(null)}
                              className={`px-3 py-2 text-xs font-bold rounded-xl transition-all ${isDark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-slate-500 hover:bg-slate-100'}`}
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => handleBookSlot(slot.id)}
                              className={`flex-1 md:flex-none font-bold py-2 px-4 rounded-xl text-xs transition-all shadow-md active:scale-95 ${theme.primaryBg}`}
                            >
                              Confirm Booking
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => isFull ? null : setSelectedSlotId(slot.id)}
                            disabled={isFull}
                            className={`w-full md:w-32 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 text-center ${
                              isFull 
                                ? (isDark ? 'bg-zinc-800/50 text-zinc-600 border border-zinc-700/50 cursor-not-allowed' : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed')
                                : (isDark ? 'bg-zinc-100 text-zinc-900 hover:bg-white active:scale-95 shadow-md shadow-black' : 'bg-slate-900 text-white hover:bg-slate-800 active:scale-95 shadow-md shadow-slate-900/5')
                            }`}
                          >
                            {isFull ? 'Depleted' : 'Select Slot'}
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })
            ) : (
              <div className={`border border-dashed rounded-2xl p-12 text-center max-w-md mx-auto space-y-3 ${isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-300'}`}>
                <div className={`p-3 rounded-full w-12 h-12 mx-auto flex items-center justify-center ${isDark ? 'bg-zinc-800 text-zinc-500' : 'bg-slate-50 text-slate-400'}`}>
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <h4 className={`font-bold ${theme.textMain}`}>No matching windows found</h4>
                <p className={`text-sm ${theme.textMuted}`}>Try widening your filters parameters to capture cross-region options.</p>
              </div>
            )}
          </div>

        </div>

        {notification && (
          <div className={`fixed bottom-6 right-6 px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3 max-w-md animate-slide-up z-50 border ${isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-900 border-slate-800 text-white'}`}>
            <div className="p-1 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold">{notification}</span>
          </div>
        )}
      </div>
    </div>
  );
}