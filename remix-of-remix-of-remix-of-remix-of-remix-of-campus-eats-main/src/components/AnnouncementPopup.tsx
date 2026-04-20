import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import popupBanner from '@/assets/popup-banner.webp';

export default function AnnouncementPopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Show popup after a short delay
    const timer = setTimeout(() => setShow(true), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative max-w-lg w-full rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <button
          onClick={() => setShow(false)}
          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <img src={popupBanner} alt="CKCET is now Autonomous 2025-26 to 2034-35" className="w-full h-auto" />
      </div>
    </div>
  );
}
