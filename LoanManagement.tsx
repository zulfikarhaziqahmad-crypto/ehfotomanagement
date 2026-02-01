
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storageService';
import { Loan, Staff, SystemConfig } from '../types';
import { History, CheckCircle2, Clock, AlertCircle, Search, Filter, Lock, MapPin, ShieldAlert, X, Navigation } from 'lucide-react';

const LoanManagement: React.FC = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'Dipinjam' | 'Dipulangkan'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [config, setConfig] = useState<SystemConfig>(storage.getConfig());

  // Return Verification State
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [selectedLoanForReturn, setSelectedLoanForReturn] = useState<Loan | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [distanceToOffice, setDistanceToOffice] = useState<number | null>(null);

  useEffect(() => {
    setLoans(storage.getLoans());
    setStaffList(storage.getStaff());
    setConfig(storage.getConfig());
  }, []);

  // --- Geolocation Logic ---
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180; // φ, λ in radians
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // in metres
  };

  const checkLocationAndReturn = () => {
    if (!config.office_lat || !config.office_lng) {
      setLocationError("Ralat: Lokasi pejabat belum ditetapkan oleh Admin.");
      return;
    }

    if (!navigator.geolocation) {
      setLocationError("Pelayar tidak menyokong Geolocation.");
      return;
    }

    setIsLocating(true);
    setLocationError('');
    setDistanceToOffice(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const currentLat = position.coords.latitude;
        const currentLng = position.coords.longitude;
        
        const distance = calculateDistance(
          currentLat, currentLng, 
          config.office_lat!, config.office_lng!
        );

        setDistanceToOffice(distance);

        const allowedRadius = config.office_radius || 100; // default 100m if not set

        if (distance <= allowedRadius) {
            // Success - Process Return
            processReturn(currentLat, currentLng);
        } else {
            setLocationError(`Anda berada ${Math.round(distance)} meter dari pejabat. Sila masuk ke kawasan pejabat (${allowedRadius}m radius) untuk memulangkan barang.`);
        }
      },
      (error) => {
        setIsLocating(false);
        console.error(error);
        setLocationError("Gagal mengesan lokasi. Pastikan GPS diaktifkan dan kebenaran diberikan.");
      },
      { enableHighAccuracy: true }
    );
  };

  const processReturn = (lat: number, lng: number) => {
    if (!selectedLoanForReturn) return;

    const updated = loans.map(l => l.id === selectedLoanForReturn.id ? { 
      ...l, 
      loan_status: 'Dipulangkan' as const,
      loan_return_location: `${lat},${lng}` 
    } : l);
    
    setLoans(updated);
    storage.saveLoans(updated);
    
    setIsVerifyModalOpen(false);
    setSelectedLoanForReturn(null);
    alert(`Berjaya! Item telah dipulangkan. Lokasi anda disahkan.`);
  };

  // --- Return Process Flow ---
  const initiateReturn = (loan: Loan) => {
    setSelectedLoanForReturn(loan);
    setLocationError('');
    setDistanceToOffice(null);
    setIsVerifyModalOpen(true);
  };

  const closeVerifyModal = () => {
    setIsVerifyModalOpen(false);
    setSelectedLoanForReturn(null);
  };

  const isOverdue = (returnDate: string, status: string) => {
    if (status === 'Dipulangkan') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dDate = new Date(returnDate);
    return dDate < today;
  };

  const filteredLoans = loans.filter(l => {
    const matchesFilter = filter === 'ALL' || l.loan_status === filter;
    const matchesSearch = l.loan_staff.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          l.loan_item.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Tracking Pinjaman Barang</h2>
          <p className="text-gray-400">Pantau status peralatan yang berada di tangan staff</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'Dipinjam', 'Dipulangkan'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${
                filter === s 
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/20' 
                : 'bg-[#1a1a2e] text-gray-400 border-[#2a2a4a] hover:text-white'
              }`}
            >
              {s === 'ALL' ? 'Semua' : s}
            </button>
          ))}
        </div>
      </header>

      {/* Policy Banner */}
      <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-indigo-400 font-black text-xs uppercase tracking-widest mb-1">Polisi Pemulangan Geofencing</h4>
          <p className="text-gray-400 text-xs">Pemulangan barang hanya boleh dilakukan apabila anda berada di <strong>dalam kawasan pejabat</strong>. Sila pastikan GPS peranti anda diaktifkan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Stats Summary */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card-dark rounded-2xl p-6 border-l-4 border-amber-500 shadow-xl">
            <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Belum Pulang</h3>
            <p className="text-3xl font-black text-white mt-1">{loans.filter(l => l.loan_status === 'Dipinjam').length}</p>
          </div>
          <div className="card-dark rounded-2xl p-6 border-l-4 border-red-500 shadow-xl">
            <h3 className="text-gray-400 text-[10px] font-black uppercase tracking-widest">Melebihi Tarikh (Overdue)</h3>
            <p className="text-3xl font-black text-white mt-1">
              {loans.filter(l => isOverdue(l.loan_return_date, l.loan_status)).length}
            </p>
          </div>
          
          <div className="card-dark rounded-2xl p-6 border border-[#2a2a4a]">
            <h3 className="text-white font-black text-xs uppercase mb-4 tracking-widest flex items-center gap-2">
              <Search className="w-4 h-4 text-indigo-400" /> Carian Pantas
            </h3>
            <input 
              type="text"
              placeholder="Cari nama staff / barang..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 rounded-xl input-dark text-sm font-medium"
            />
          </div>
        </div>

        {/* Main Table Area */}
        <div className="lg:col-span-3">
          <div className="card-dark rounded-2xl overflow-hidden shadow-2xl border border-[#2a2a4a]">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#1a1a2e] border-b border-[#2a2a4a]">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Staff & Item</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Tempoh Pinjaman</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2a4a]">
                  {filteredLoans.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-16 text-center text-gray-500 italic">
                        <div className="flex flex-col items-center gap-2">
                          <Filter className="w-10 h-10 opacity-20" />
                          <span>Tiada rekod pinjaman ditemui.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredLoans.slice().reverse().map(loan => {
                      const overdue = isOverdue(loan.loan_return_date, loan.loan_status);
                      return (
                        <tr key={loan.id} className="hover:bg-[#1a1a2e]/50 transition-colors group">
                          <td className="px-6 py-4">
                            <p className="text-white font-black text-sm uppercase tracking-tight">{loan.loan_staff}</p>
                            <p className="text-indigo-400 text-xs font-bold">{loan.loan_item}</p>
                            {loan.loan_purpose && (
                              <p className="text-[10px] text-gray-500 mt-1 italic">Event: {loan.loan_purpose}</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <p className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-2">
                                <Clock className="w-3 h-3 text-green-500" /> Pinjam: {loan.loan_date}
                              </p>
                              <p className={`text-[10px] font-bold uppercase flex items-center gap-2 ${overdue ? 'text-red-400' : 'text-gray-400'}`}>
                                <Clock className={`w-3 h-3 ${overdue ? 'text-red-500 animate-pulse' : 'text-amber-500'}`} /> Jangka: {loan.loan_return_date}
                                {overdue && <AlertCircle className="w-3 h-3" />}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                              loan.loan_status === 'Dipinjam' 
                              ? (overdue ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20') 
                              : 'bg-green-500/10 text-green-400 border-green-500/20'
                            }`}>
                              {overdue ? 'LEWAT (OVERDUE)' : loan.loan_status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {loan.loan_status === 'Dipinjam' ? (
                              <button 
                                onClick={() => initiateReturn(loan)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-900/20"
                              >
                                <MapPin className="w-3 h-3" /> Sah Pulang (GPS)
                              </button>
                            ) : (
                              <div className="flex items-center justify-end gap-2">
                                {loan.loan_return_location && (
                                  <div className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded text-[10px] font-bold border border-indigo-500/20 uppercase cursor-help" title={`Coords: ${loan.loan_return_location}`}>
                                    GPS OK
                                  </div>
                                )}
                                <div className="text-gray-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4 text-green-500" /> Dikembalikan
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Modal for Return (GPS) */}
      {isVerifyModalOpen && selectedLoanForReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in zoom-in-95">
          <div className="w-full max-w-md card-dark rounded-2xl p-6 border border-indigo-500/30 shadow-2xl relative">
             <button 
              onClick={closeVerifyModal}
              className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white transition-colors bg-[#1a1a2e] rounded-full border border-[#2a2a4a]"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-2 border border-indigo-500/20 animate-pulse">
                <MapPin className="w-6 h-6 text-indigo-500" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">Pengesahan Lokasi</h3>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Wajib berada di kawasan pejabat</p>
            </div>

            <div className="space-y-4">
              <div className="bg-[#0f0f1a] p-3 rounded-xl border border-[#2a2a4a] text-center">
                 <p className="text-xs text-gray-500 font-bold uppercase mb-1">Memulangkan:</p>
                 <p className="text-white font-black text-sm">{selectedLoanForReturn.loan_item}</p>
                 <p className="text-indigo-400 font-bold text-xs uppercase mt-1">Oleh: {selectedLoanForReturn.loan_staff}</p>
              </div>

              {distanceToOffice !== null && (
                  <div className={`p-3 rounded-xl border text-center ${locationError ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-green-500/10 border-green-500/30 text-green-400'}`}>
                      <p className="text-xs font-black uppercase">
                          {locationError ? 'Gagal Disahkan' : 'Lokasi Disahkan'}
                      </p>
                      <p className="text-[10px] font-bold mt-1">Jarak: {Math.round(distanceToOffice)} meter</p>
                  </div>
              )}

              {locationError && distanceToOffice === null && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                      <p className="text-xs text-red-400 font-bold">{locationError}</p>
                  </div>
              )}

              <button 
                onClick={checkLocationAndReturn}
                disabled={isLocating}
                className="w-full py-4 rounded-xl bg-indigo-600 text-white font-black uppercase text-xs tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2"
              >
                <Navigation className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
                {isLocating ? 'Mengesan Lokasi...' : 'Semak Lokasi & Pulang'}
              </button>
              
              <p className="text-[9px] text-gray-500 text-center italic">*Pastikan GPS telefon diaktifkan.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanManagement;
