import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Ticket, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Users, 
  ShieldCheck, 
  Sparkles,
  Search
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export default function App() {
  const [status, setStatus] = useState({ totalSeats: 30, confirmed: 0, held: 0, available: 30 });
  const [seats, setSeats] = useState([]);
  const [email, setEmail] = useState('');
  const [reservation, setReservation] = useState(null); 
  const [timeLeft, setTimeLeft] = useState(null); 
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);


  const fetchState = useCallback(async () => {
    try {
      const [statusRes, seatsRes] = await Promise.all([
        fetch(`${API_BASE}/status`),
        fetch(`${API_BASE}/seats`)
      ]);

      if (statusRes.ok) {
        const data = await statusRes.json();
        setStatus(data);
      }

      if (seatsRes.ok) {
        const seatsData = await seatsRes.json();
        setSeats(seatsData);
      }
    } catch (err) {
      console.error('Failed to sync system status:', err);
    }
  }, []);

  
  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, [fetchState]);


  useEffect(() => {
    if (!reservation || reservation.status !== 'HELD' || !reservation.expiresAt) {
      setTimeLeft(null);
      return;
    }

    const updateTimer = () => {
      const diffMs = new Date(reservation.expiresAt).getTime() - new Date().getTime();
      const seconds = Math.max(0, Math.floor(diffMs / 1000));
      setTimeLeft(seconds);

      if (seconds <= 0) {
        setReservation(null);
        setErrorMsg('Your hold duration (2 minutes) has expired. The seat has been released.');
        fetchState();
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);
    return () => clearInterval(timerId);
  }, [reservation, fetchState]);


  const handleCheckEmail = async () => {
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/reservations?email=${encodeURIComponent(email)}`);
      const data = await res.json();

      if (!res.ok && res.status !== 404) {
        throw new Error(data.error || 'Failed to check reservation.');
      }

      if (data.reserved) {
        setReservation({
          holdId: data.holdId,
          expiresAt: data.expiresAt,
          status: data.status,
          seatNumber: data.seatNumber
        });
        setInfoMsg(`Reservation found for ${email} — Seat #${data.seatNumber} (${data.status})`);
      } else {
        setReservation(null);
        setInfoMsg(`No active reservation found for ${email}. You can reserve a seat below.`);
      }
      fetchState();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };


  const handleReserve = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address to reserve.');
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/reserve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Reservation request failed.');
      }

      setReservation({
        holdId: data.holdId,
        expiresAt: data.expiresAt,
        status: data.status || 'HELD',
        seatNumber: data.seatNumber
      });

      setInfoMsg('Seat hold placed successfully! Confirm within 2 minutes.');
      fetchState();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

 
  const handleConfirm = async () => {
    if (!reservation || !reservation.holdId) return;

    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ holdId: reservation.holdId })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Confirmation failed.');
      }

      setReservation(prev => ({
        ...prev,
        status: 'CONFIRMED'
      }));

      setInfoMsg('🎉 Ticket confirmed! See you at Concert X.');
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      fetchState();

      setTimeout(() => {
        window.location.reload();
      }, 2500);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  
  const handleReset = async () => {
    if (!window.confirm('Reset all 30 seats to AVAILABLE?')) return;
    try {
      await fetch(`${API_BASE}/reset`, { method: 'POST' });
      setReservation(null);
      setErrorMsg(null);
      setInfoMsg('All 30 seats have been reset to AVAILABLE.');
      fetchState();
    } catch (err) {
      setErrorMsg('Failed to reset system.');
    }
  };


  const formatTime = (totalSeconds) => {
    if (totalSeconds === null || totalSeconds === undefined) return '00:00';
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] antialiased selection:bg-white selection:text-black font-sans py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

     
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-dashed border-zinc-700 bg-zinc-950 text-xs font-medium text-zinc-400 backdrop-blur-md">
            <Sparkles size={13} className="text-zinc-200" /> Concert X Flash Sale
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Concert X Seat Reservation
          </h1>
          <p className="text-sm text-zinc-400 max-w-lg mx-auto">
            High-concurrency hard-rule reservation system • 30 Total Seats
          </p>
        </header>

    
        <section className="bg-zinc-950/60 border border-dashed border-zinc-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
            <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
              <Users size={18} className="text-zinc-400" /> Live Seat Inventory Status
            </h2>
            <span className="text-xs text-zinc-500 flex items-center gap-1.5 font-mono">
              <RefreshCw size={12} className="animate-spin text-zinc-400" /> Polling every 3s
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950">
              <div className="p-3 rounded-lg bg-black border border-dashed border-zinc-800 text-emerald-400">
                <Ticket size={20} />
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-white">{status.available}</div>
                <div className="text-xs text-zinc-400">Available Seats</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950">
              <div className="p-3 rounded-lg bg-black border border-dashed border-zinc-800 text-amber-400">
                <Clock size={20} />
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-white">{status.held}</div>
                <div className="text-xs text-zinc-400">Active Holds (2 min)</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950">
              <div className="p-3 rounded-lg bg-black border border-dashed border-zinc-800 text-zinc-300">
                <ShieldCheck size={20} />
              </div>
              <div>
                <div className="text-2xl font-bold font-mono text-white">{status.confirmed}</div>
                <div className="text-xs text-zinc-400">Confirmed Seats</div>
              </div>
            </div>
          </div>
        </section>

       
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

      
          <section className="lg:col-span-5 bg-zinc-950/60 border border-dashed border-zinc-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2 mb-6">
                <Ticket size={18} className="text-zinc-400" /> Reserve Your Seat
              </h2>

              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-950/20 border border-dashed border-red-900/60 text-red-300 text-xs flex items-center gap-2.5">
                  <AlertCircle size={16} className="shrink-0 text-red-400" /> 
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-zinc-950 border border-dashed border-zinc-700 text-zinc-300 text-xs flex items-center gap-2.5">
                  <Sparkles size={16} className="shrink-0 text-zinc-400" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {!reservation && (
                <form onSubmit={handleReserve} className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="email-input" className="block text-xs font-medium text-zinc-300">
                      Your Email Address
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="email-input"
                        type="email"
                        className="flex-1 bg-black border border-dashed border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-all"
                        placeholder="user@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={handleCheckEmail}
                        title="Check existing reservation status"
                        className="px-3.5 py-2.5 rounded-lg border border-dashed border-zinc-700 bg-black hover:bg-zinc-900 active:bg-zinc-950 text-zinc-200 transition-all duration-150 flex items-center justify-center cursor-pointer"
                      >
                        <Search size={16} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || status.available === 0}
                    className="w-full py-2.5 px-4 rounded-lg bg-black hover:bg-zinc-900 active:bg-zinc-950 text-white font-medium text-sm border border-dashed border-zinc-600 hover:border-zinc-400 transition-all duration-150 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                  >
                    {loading ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : status.available === 0 ? (
                      'Sold Out'
                    ) : (
                      'Reserve Seat (2-Min Hold)'
                    )}
                  </button>
                </form>
              )}

              {reservation && reservation.status === 'HELD' && (
                <div className="p-5 rounded-xl bg-black border border-dashed border-zinc-800 text-center space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wide uppercase">
                    <Clock size={14} /> Temporary Hold Active
                  </div>

                  <div className="text-4xl font-extrabold font-mono tracking-wider text-white">
                    {formatTime(timeLeft)}
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Seat is reserved for <strong className="text-zinc-200">{email || 'you'}</strong>. Complete confirmation before countdown ends.
                  </p>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-lg bg-black hover:bg-zinc-900 active:bg-zinc-950 text-white font-medium text-sm border border-dashed border-zinc-600 hover:border-zinc-400 transition-all duration-150 shadow-sm disabled:opacity-50 flex items-center justify-center cursor-pointer"
                  >
                    {loading ? <RefreshCw size={16} className="animate-spin" /> : 'Confirm Seat Now'}
                  </button>
                </div>
              )}

              {reservation && reservation.status === 'CONFIRMED' && (
                <div className="p-6 rounded-xl bg-black border border-dashed border-zinc-800 text-center space-y-3">
                  <CheckCircle2 size={40} className="text-emerald-400 mx-auto" />
                  <h3 className="text-xl font-bold text-zinc-100">Seat Confirmed!</h3>
                  <p className="text-xs text-zinc-400">
                    {reservation.seatNumber ? `Seat #${reservation.seatNumber} is booked for ` : 'Booked for '}
                    <strong className="text-zinc-200">{email}</strong>
                  </p>
                  <div className="text-[11px] font-mono bg-zinc-950 border border-dashed border-zinc-800 text-zinc-400 py-1.5 px-2.5 rounded-md inline-block max-w-full truncate">
                    Hold ID: {reservation.holdId}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-dashed border-zinc-800 text-center">
              <button
                onClick={handleReset}
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors underline decoration-dashed decoration-zinc-700 underline-offset-4 cursor-pointer"
              >
                [Demo Reset] Reset All 30 Seats
              </button>
            </div>
          </section>

          
          <section className="lg:col-span-7 bg-zinc-950/60 border border-dashed border-zinc-800 rounded-2xl p-6 backdrop-blur-xl shadow-2xl space-y-6">
            <h2 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
              <Ticket size={18} className="text-zinc-400" /> Concert Seat Grid (30 Total)
            </h2>

        
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {seats.length > 0 ? (
                seats.map((seat) => {
                  const isUserSeat = reservation && (
                    (seat.holdId && seat.holdId === reservation.holdId) ||
                    (seat.reservedByEmail && email && seat.reservedByEmail.toLowerCase() === email.toLowerCase()) ||
                    (reservation.seatNumber && Number(seat.seatNumber) === Number(reservation.seatNumber))
                  );

                 
                  let seatClasses = "bg-black text-white font-extrabold border-dashed border-zinc-700 hover:border-zinc-400";

                  if (seat.status === 'HELD') {
                    seatClasses = "bg-amber-950/40 border-dashed border-amber-500 text-amber-300 font-extrabold shadow-sm shadow-amber-500/20";
                  } else if (seat.status === 'CONFIRMED') {
                    seatClasses = "bg-emerald-950/60 border-dashed border-emerald-500 text-emerald-300 font-bold shadow-sm shadow-emerald-500/20";
                  }

               
                  if (isUserSeat) {
                    seatClasses = "bg-zinc-800 border-2 border-solid border-white text-white font-black scale-105 shadow-md shadow-white/30";
                  }

                  return (
                    <div
                      key={seat.seatNumber}
                      title={`Seat #${seat.seatNumber} (${seat.status})`}
                      className={`h-12 rounded-lg border text-sm font-mono flex items-center justify-center transition-all cursor-pointer ${seatClasses}`}
                    >
                      #{seat.seatNumber}
                    </div>
                  );
                })
              ) : (
                Array.from({ length: 30 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 rounded-lg border border-dashed border-zinc-700 bg-black text-white font-extrabold text-sm font-mono flex items-center justify-center"
                  >
                    #{i + 1}
                  </div>
                ))
              )}
            </div>

            
            <div className="flex items-center justify-center gap-6 pt-2 border-t border-dashed border-zinc-800 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white"></span> Available
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Held (2m)
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Confirmed
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}