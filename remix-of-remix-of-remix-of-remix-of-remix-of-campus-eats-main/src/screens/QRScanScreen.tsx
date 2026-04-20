import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useApp } from '@/context/AppContext';
import { Year, Department } from '@/types';
import collegeLogo from '@/assets/college-logo.png';
import { Camera, CheckCircle2, XCircle, Loader2, ArrowLeft } from 'lucide-react';

export default function QRScanScreen() {
  const { setUser, setCurrentScreen } = useApp();
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'error' | 'loading'>('idle');
  const [message, setMessage] = useState('');
  const [scannedValue, setScannedValue] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    const startScanner = async () => {
      try {
        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1,
          },
          async (decodedText) => {
            if (processingRef.current || !mounted) return;
            processingRef.current = true;

            const studentId = decodedText.replace(/\D/g, '').trim();
            setScannedValue(studentId);
            setStatus('loading');
            setMessage('Looking up student...');

            console.log('[QR Scan] Scanned studentId:', studentId);

            try {
              await scanner.stop().catch(() => {});

              const apiUrl = `https://script.google.com/macros/s/AKfycbx6FU0HQjEc9PYKD6qKsYFmqVI_llK6Hb1H50Wjr02yNVTXjb-1-PFPEIV53XdOEIEU/exec?id=${encodeURIComponent(studentId)}`;
              const response = await fetch(apiUrl);
              const data = await response.json();

              console.log('[QR Scan] API response:', JSON.stringify(data));

              if (!mounted) return;

              if (!data || !data.success) {
                setStatus('error');
                setMessage('Invalid ID — Access Denied');
                setTimeout(() => {
                  if (mounted) {
                    processingRef.current = false;
                    setStatus('idle');
                    startScanner();
                  }
                }, 2500);
                return;
              }

              console.log('[QR Scan] Student found:', data.name, data.department);
              setStatus('success');
              setMessage(`Welcome, ${data.name}!`);

              const userId = `${(data.name || 'user').toLowerCase().replace(/\s+/g, '_')}_${data.department}_${Date.now()}`;

              setTimeout(() => {
                if (!mounted) return;
                setUser({
                  id: userId,
                  fullName: data.name || '',
                  email: data.email || '',
                  year: (data.year || '1st Year') as Year,
                  department: (data.department || 'CSE') as Department,
                  role: (data.role || 'student') as 'student' | 'staff',
                });
                setCurrentScreen('menu');
              }, 1500);
            } catch (err: any) {
              if (!mounted) return;
              console.error('[QR Scan] Error:', err);
              setStatus('error');
              setMessage(err.message || 'Network error');
              setTimeout(() => {
                if (mounted) {
                  processingRef.current = false;
                  setStatus('idle');
                  startScanner();
                }
              }, 2500);
            }
          },
          () => {} // ignore scan failures
        );

        if (mounted) {
          setStatus('scanning');
          setMessage('Point camera at your ID card QR code');
        }
      } catch (err: any) {
        console.error('[QR Scanner] Camera error:', err);
        if (mounted) {
          setStatus('error');
          setMessage('Camera access denied. Please allow camera permission and refresh.');
        }
      }
    };

    startScanner();

    return () => {
      mounted = false;
      const s = scannerRef.current;
      if (s && s.isScanning) {
        s.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-primary text-white px-4 py-4 flex items-center gap-3">
        <button onClick={() => setCurrentScreen('login')} className="p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <img src={collegeLogo} alt="Logo" className="w-8 h-8 rounded-full bg-white p-0.5" />
        <div>
          <h1 className="text-lg font-bold leading-tight">QR Login</h1>
          <p className="text-xs opacity-80">Scan your ID card</p>
        </div>
      </div>

      {/* Scanner area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-sm">
          <div className="relative rounded-2xl overflow-hidden border-2 border-primary/30 bg-black aspect-square mb-6">
            <div id="qr-reader" className="w-full h-full" />
            {status === 'idle' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white">
                <Camera className="w-12 h-12 mb-3 animate-pulse" />
                <p className="text-sm">Starting camera...</p>
              </div>
            )}
          </div>

          <div className="text-center space-y-3">
            {status === 'scanning' && (
              <div className="flex items-center justify-center gap-2 text-primary">
                <Camera className="w-5 h-5 animate-pulse" />
                <span className="text-sm font-medium">{message}</span>
              </div>
            )}
            {status === 'loading' && (
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">{message}</span>
              </div>
            )}
            {status === 'success' && (
              <div className="flex items-center justify-center gap-2 text-green-600">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-base font-bold">{message}</span>
              </div>
            )}
            {status === 'error' && (
              <div className="flex items-center justify-center gap-2 text-destructive">
                <XCircle className="w-5 h-5" />
                <span className="text-sm font-medium">{message}</span>
              </div>
            )}

            {scannedValue && (
              <p className="text-xs text-muted-foreground bg-muted px-3 py-2 rounded-lg font-mono">
                Scanned: {scannedValue}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
