import React, { useState, useEffect } from 'react';
import { ShieldCheck, RotateCcw, LogOut, CheckCircle2, Activity, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Utility to handle the API URL dynamically (Local vs Production)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminDashboard() {
  const [slots, setSlots] = useState([]);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  // New Slot Form State
  const [newSlot, setNewSlot] = useState({
    time: '09:00 AM - 11:00 AM',
    period: 'morning',
    capacity: 5,
    isEco: false,
    surge: 1.0
  });

  const fetchSlots = () => {
    // 1. Updated fetch URL
    fetch(`${API_URL}/api/slots`)
      .then(res => res.json())
      .then(data => setSlots(data));
  };

  useEffect(() => {
    fetchSlots();
    const intervalId = setInterval(fetchSlots, 2500);
    return () => clearInterval(intervalId);
  }, []);

  const handleResetSlot = async (slotId) => {
    // 2. Updated reset URL
    await fetch(`${API_URL}/api/admin/reset/${slotId}`, { method: 'POST' });
    fetchSlots();
    showNotification("Slot capacity completely renewed.");
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    // 3. Updated add slot URL
    const response = await fetch(`${API_URL}/api/admin/slots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSlot)
    });
    
    if(response.ok) {
      fetchSlots();
      showNotification("New fulfillment slot injected into network.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-sans p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <ShieldCheck className="w-8 h-8 text-orange-500" />
              <h1 className="text-3xl font-black text-zinc-100">Admin Control Center</h1>
            </div>
            <div className="flex items-center space-x-2 text-zinc-400 font-medium">
              <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
              <p>Live Database Sync Active</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center justify-center space-x-2 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-300 hover:text-red-400 px-5 py-2.5 rounded-xl transition-all shadow-md">
            <LogOut className="w-4 h-4" />
            <span className="font-bold text-sm">Terminate Session</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT: Add New Slot Form */}
          <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl h-fit">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center space-x-2">
              <Plus className="w-5 h-5 text-orange-500" />
              <span>Inject New Slot</span>
            </h2>
            
            <form onSubmit={handleAddSlot} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Time Window</label>
                <input type="text" required value={newSlot.time} onChange={e => setNewSlot({...newSlot, time: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none" placeholder="e.g., 08:00 PM - 10:00 PM" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Period</label>
                  <select value={newSlot.period} onChange={e => setNewSlot({...newSlot, period: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white outline-none">
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Capacity</label>
                  <input type="number" min="1" required value={newSlot.capacity} onChange={e => setNewSlot({...newSlot, capacity: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white outline-none" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                <label className="text-sm font-medium text-zinc-300">Eco-Friendly Route</label>
                <input type="checkbox" checked={newSlot.isEco} onChange={e => setNewSlot({...newSlot, isEco: e.target.checked})} className="w-4 h-4 accent-emerald-500" />
              </div>

              <button type="submit" className="w-full bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-orange-900/20">
                Deploy to Matrix
              </button>
            </form>
          </div>

          {/* RIGHT: Slot Management Table */}
          <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-zinc-950/50 text-xs uppercase tracking-wider text-zinc-500 font-bold border-b border-zinc-800">
                  <tr>
                    <th className="px-6 py-4">Time Window</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Load</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {slots.map(slot => (
                    <tr key={slot.id} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="px-6 py-4 font-bold text-zinc-300">{slot.time}</td>
                      <td className="px-6 py-4">
                        {slot.booked >= slot.capacity ? (
                          <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded text-xs font-bold">Depleted</span>
                        ) : (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded text-xs font-bold">Active</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium w-8">{slot.booked}/{slot.capacity}</span>
                          <div className="w-20 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                             <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${(slot.booked / slot.capacity) * 100}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleResetSlot(slot.id)} disabled={slot.booked === 0} className={`flex items-center space-x-2 ml-auto px-4 py-2 rounded-lg text-xs font-bold transition-all ${slot.booked === 0 ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' : 'bg-zinc-100 text-zinc-900 hover:bg-orange-500 hover:text-zinc-950 active:scale-95'}`}>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Renew</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {notification && (
          <div className="fixed bottom-6 right-6 bg-zinc-800 border border-zinc-700 text-white px-5 py-3.5 rounded-2xl flex items-center space-x-3 shadow-2xl animate-slide-up">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-semibold">{notification}</span>
          </div>
        )}
      </div>
    </div>
  );
}