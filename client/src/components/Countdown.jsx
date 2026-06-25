import { useEffect, useState } from 'react';

function getRemaining(targetDate) {
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default function Countdown({ targetDate }) {
  const [remaining, setRemaining] = useState(() => getRemaining(targetDate));

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining(targetDate)), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (!remaining) return <p className="text-gold">Acara sedang berlangsung!</p>;

  return (
    <div className="flex gap-3 text-center">
      {[
        ['Hari', remaining.days],
        ['Jam', remaining.hours],
        ['Menit', remaining.minutes],
        ['Detik', remaining.seconds],
      ].map(([label, value]) => (
        <div key={label} className="card px-3 py-2 min-w-[60px]">
          <div className="text-2xl font-bold text-gold">{String(value).padStart(2, '0')}</div>
          <div className="text-xs opacity-70">{label}</div>
        </div>
      ))}
    </div>
  );
}
