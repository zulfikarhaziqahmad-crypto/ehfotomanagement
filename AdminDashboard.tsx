
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storageService';
import { Users, FileText, Package, Clock, TrendingUp, Zap, Calendar, ArrowRight, BellRing, ClipboardList, Banknote, AlertOctagon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { JobStatus } from '../types';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({ 
    staff: 0, 
    invoices: 0, 
    inventory: 0, 
    loans: 0, 
    unpaidInvoices: 0,
    pendingAssignments: 0,
    pendingPayroll: 0
  });
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    
    const staff = storage.getStaff();
    const invoices = storage.getInvoices();
    const inventory = storage.getInventory();
    const loans = storage.getLoans().filter(l => l.loan_status === 'Dipinjam');
    
    // Unpaid Invoices
    const unpaid = invoices.filter(i => i.invoice_status === 'Belum Dibayar').length;

    // Pending Assignments (Jobs with no photographer or editor)
    const pendingAssign = invoices.filter(i => !i.invoice_photographer || !i.invoice_editor).length;

    // Pending Payroll (Completed jobs not paid)
    let pendingPay = 0;
    invoices.forEach(inv => {
      if (inv.invoice_photographer && inv.invoice_photo_status === JobStatus.COMPLETED && !inv.invoice_photo_paid) pendingPay++;
      if (inv.invoice_editor && inv.invoice_edit_status === JobStatus.COMPLETED && !inv.invoice_edit_paid) pendingPay++;
    });

    setStats({
      staff: staff.length,
      invoices: invoices.length,
      inventory: inventory.length,
      loans: loans.length,
      unpaidInvoices: unpaid,
      pendingAssignments: pendingAssign,
      pendingPayroll: pendingPay
    });

    setRecentInvoices(invoices.slice(-5).reverse());
    setActiveLoans(loans.slice(0, 5));

    return () => clearInterval(timer);
  }, []);

  const cards = [
    { label: 'Jumlah Staff', value: stats.staff, icon: Users, color: 'bg-indigo-500/20 text-indigo-400', border: 'border-indigo-500/30' },
    { label: 'Jumlah Invois', value: stats.invoices, icon: FileText, color: 'bg-green-500/20 text-green-400', border: 'border-green-500/30' },
    { label: 'Item Inventori', value: stats.inventory, icon: Package, color: 'bg-amber-500/20 text-amber-400', border: 'border-amber-500/30' },
    { label: 'Pinjaman Aktif', value: stats.loans, icon: Clock, color: 'bg-purple-500/20 text-purple-400', border: 'border-purple-500/30' },
  ];

  return (
    <div className="p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Ringkasan Eksekutif</h2>
          <div className="flex items-center gap-2 text-gray-500 font-bold text-xs uppercase tracking-widest mt-1">
            <Calendar className="w-3 h-3 text-indigo-500" />
            {currentTime.toLocaleDateString('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            <span className="mx-2 text-gray-700">|</span>
            <Clock className="w-3 h-3 text-indigo-500" />
            {currentTime.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
        
        <div className="flex gap-3">
          <Link to="/invoices" className="px-4 py-2 rounded-xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">
            Urus Invois
          </Link>
          <Link to="/settings" className="px-4 py-2 rounded-xl bg-[#1a1a2e] text-gray-400 border border-[#2a2a4a] text-[10px] font-black uppercase tracking-widest hover:text-white transition-all">
            Tetapan Sistem
          </Link>
        </div>
      </header>

      {/* Reminder Tracking Section */}
      <div className="bg-[#0f0f1a] border border-indigo-500/30 rounded-2xl p-5 flex flex-col xl:flex-row items-center justify-between gap-6 shadow-2xl shadow-indigo-500/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <BellRing className="w-32 h-32 text-indigo-400" />
        </div>
        
        <div className="flex items-center gap-5 z-10">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
                 <BellRing className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
                <h3 className="text-white font-black text-lg uppercase tracking-tight">Status & Tindakan</h3>
                <p className="text-xs text-gray-400 font-medium">Ringkasan tugasan yang memerlukan perhatian segera.</p>
            </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full xl:w-auto z-10">
            {/* Item 1: Invoice */}
            <Link to="/invoices" className="flex-1 flex items-center gap-4 px-5 py-3 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl hover:border-red-500/50 hover:bg-red-500/5 transition-all group/item">
                 <div className="relative">
                    <div className="p-2 rounded-lg bg-[#0a0a14] group-hover/item:bg-red-500/10 transition-colors">
                        <AlertOctagon className="w-5 h-5 text-gray-400 group-hover/item:text-red-400 transition-colors" />
                    </div>
                    {stats.unpaidInvoices > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#1a1a2e]"></span>}
                 </div>
                 <div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest group-hover/item:text-red-400 transition-colors">Invois Unpaid</p>
                    <p className="text-xl font-black text-white">{stats.unpaidInvoices}</p>
                 </div>
            </Link>
            
            {/* Item 2: Assignment */}
            <Link to="/jobs" className="flex-1 flex items-center gap-4 px-5 py-3 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl hover:border-amber-500/50 hover:bg-amber-500/5 transition-all group/item">
                 <div className="relative">
                    <div className="p-2 rounded-lg bg-[#0a0a14] group-hover/item:bg-amber-500/10 transition-colors">
                        <ClipboardList className="w-5 h-5 text-gray-400 group-hover/item:text-amber-400 transition-colors" />
                    </div>
                    {stats.pendingAssignments > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full border-2 border-[#1a1a2e]"></span>}
                 </div>
                 <div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest group-hover/item:text-amber-400 transition-colors">Assign Job</p>
                    <p className="text-xl font-black text-white">{stats.pendingAssignments}</p>
                 </div>
            </Link>
            
            {/* Item 3: Payroll */}
            <Link to="/payroll" className="flex-1 flex items-center gap-4 px-5 py-3 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl hover:border-green-500/50 hover:bg-green-500/5 transition-all group/item">
                 <div className="relative">
                    <div className="p-2 rounded-lg bg-[#0a0a14] group-hover/item:bg-green-500/10 transition-colors">
                        <Banknote className="w-5 h-5 text-gray-400 group-hover/item:text-green-400 transition-colors" />
                    </div>
                    {stats.pendingPayroll > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#1a1a2e]"></span>}
                 </div>
                 <div>
                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest group-hover/item:text-green-400 transition-colors">Gaji Pending</p>
                    <p className="text-xl font-black text-white">{stats.pendingPayroll} <span className="text-[10px] text-gray-600 font-bold">Job</span></p>
                 </div>
            </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className={`card-dark rounded-2xl p-6 border-b-4 ${card.border} hover:scale-[1.02] transition-all shadow-xl`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest leading-none">{card.label}</p>
            <p className="text-4xl font-black text-white mt-2 tracking-tighter">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-dark rounded-3xl p-8 shadow-2xl border border-[#2a2a4a]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-tight">
              <Clock className="w-5 h-5 text-amber-400" /> Log Pinjaman Aktif
            </h3>
            <Link to="/loans" className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:underline">Lihat Semua</Link>
          </div>
          <div className="space-y-4">
            {activeLoans.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-600 opacity-20">
                <Package className="w-12 h-12 mb-2" />
                <p className="text-xs font-black uppercase tracking-widest">Tiada rekod</p>
              </div>
            ) : (
              activeLoans.map(loan => (
                <div key={loan.id} className="flex items-center justify-between p-4 bg-[#0f0f1a] rounded-2xl border border-[#2a2a4a] hover:border-amber-500/30 transition-all">
                  <div>
                    <p className="text-white font-black text-sm uppercase">{loan.loan_staff}</p>
                    <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">{loan.loan_item}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 font-bold uppercase">Pulang Pada:</p>
                    <p className="text-xs font-black text-amber-500 uppercase tracking-tighter">{loan.loan_return_date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-dark rounded-3xl p-8 shadow-2xl border border-[#2a2a4a]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-tight">
              <TrendingUp className="w-5 h-5 text-indigo-400" /> Aliran Invois Terkini
            </h3>
            <Link to="/invoices" className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:underline">Lihat Semua</Link>
          </div>
          <div className="space-y-4">
            {recentInvoices.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-600 opacity-20">
                <FileText className="w-12 h-12 mb-2" />
                <p className="text-xs font-black uppercase tracking-widest">Tiada rekod</p>
              </div>
            ) : (
              recentInvoices.map(inv => (
                <div key={inv.id} className="flex items-center justify-between p-4 bg-[#0f0f1a] rounded-2xl border border-[#2a2a4a] hover:border-indigo-500/30 transition-all">
                  <div>
                    <p className="text-white font-black text-sm uppercase">{inv.invoice_number}</p>
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">{inv.invoice_client}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-green-400 tracking-tighter">RM {inv.invoice_total.toLocaleString()}</p>
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${inv.invoice_status === 'Dibayar' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {inv.invoice_status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
