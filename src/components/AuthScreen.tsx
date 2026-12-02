import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, Terminal, ShieldAlert, Cpu, Activity, Database, Radio } from 'lucide-react';

interface AuthScreenProps {
  onUnlock: () => void;
}

export default function AuthScreen({ onUnlock }: AuthScreenProps) {
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "SYS_INIT: Booting AI Vocabulary Mainframe...",
    "SEC_CHECK: Neural bridge inactive. Firewall secure.",
    "ACTION REQUIRED: Provide biometric index or bypass key."
  ]);
  const [bypassInput, setBypassInput] = useState("");
  const [bypassStatus, setBypassStatus] = useState<"idle" | "decrypting" | "failed" | "success">("idle");
  const scanIntervalRef = useRef<any>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const predefinedLogs = [
    "DIAGNOSTIC: Analyzing core systems... 100%",
    "MODULE_LOAD: Loading Vocabulary nodes... SUCCESS",
    "NET_EST: Handshake established with Firestore DB server",
    "SEC_ALERT: Unidentified cyber-organism detected on interface",
    "DECRYPT: Commencing RSA-4096 signature check...",
    "DEC_LOG: Neural pathways aligned. Ready for biometric scan."
  ];

  // Randomly add background system logs to look alive
  useEffect(() => {
    const logInterval = setInterval(() => {
      if (bypassStatus === "decrypting" || isScanning) return;
      const randomLog = predefinedLogs[Math.floor(Math.random() * predefinedLogs.length)];
      setTerminalLogs(prev => [...prev.slice(-15), `SYS_LOG: ${randomLog}`]);
    }, 4500);

    return () => clearInterval(logInterval);
  }, [isScanning, bypassStatus]);

  // Scroll terminal logs to bottom
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  const startScanning = () => {
    setIsScanning(true);
    setTerminalLogs(prev => [
      ...prev,
      "BIO_SCAN: Commencing biometric fingerprint diagnostics...",
      "SCANNER: Analyzing print pattern geometry..."
    ]);

    scanIntervalRef.current = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(scanIntervalRef.current!);
          handleScanSuccess();
          return 100;
        }
        
        // Add log messages at specific intervals
        const next = prev + 5;
        if (next === 25) {
          setTerminalLogs(l => [...l, "BIO_SCAN: Index fingerprint layout aligned. 25%"]);
        } else if (next === 55) {
          setTerminalLogs(l => [...l, "BIO_SCAN: Matching ridge count with encrypted vault... 55%"]);
        } else if (next === 85) {
          setTerminalLogs(l => [...l, "BIO_SCAN: Access code correlation successful. 85%"]);
        }
        return next;
      });
    }, 100);
  };

  const stopScanning = () => {
    if (scanProgress < 100) {
      setIsScanning(false);
      setScanProgress(0);
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
      setTerminalLogs(prev => [...prev, "BIO_SCAN: ERROR - Scanning interrupted. Signal lost."]);
    }
  };

  const handleScanSuccess = () => {
    setTerminalLogs(prev => [
      ...prev,
      "BIO_SCAN: Biometric identity matches owner database. 100%",
      "ACCESS: DECRYPTING USER PROFILE DATA...",
      "SUCCESS: Access Granted. Initializing dashboard..."
    ]);
    setTimeout(() => {
      onUnlock();
    }, 1200);
  };

  const handleBypassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bypassInput.trim() || bypassStatus === "decrypting") return;

    setBypassStatus("decrypting");
    setTerminalLogs(prev => [
      ...prev,
      `BYPASS_ENG: Attempting brute force injection with key: [${bypassInput}]`,
      "BYPASS_ENG: Intercepting firewall handshakes...",
      "BYPASS_ENG: Injecting malicious memory buffer..."
    ]);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step === 1) {
        setTerminalLogs(l => [...l, "BYPASS_ENG: Overflowing buffer registry... 35%"]);
      } else if (step === 2) {
        setTerminalLogs(l => [...l, "BYPASS_ENG: Corrupting authorization tokens... 70%"]);
      } else if (step === 3) {
        const isBypassKeyValid = bypassInput.toLowerCase() === "bypass" || bypassInput.length >= 4;
        
        if (isBypassKeyValid) {
          setBypassStatus("success");
          setTerminalLogs(l => [
            ...l,
            "BYPASS_ENG: Security keys bypassed! Vulnerability exploited.",
            "SUCCESS: Access Granted via terminal console. Initializing dashboard..."
          ]);
          clearInterval(interval);
          setTimeout(() => {
            onUnlock();
          }, 1200);
        } else {
          setBypassStatus("failed");
          setTerminalLogs(l => [
            ...l,
            "BYPASS_ENG: INJECTION FAILED. Encryption key rejected.",
            "SEC_ALERT: Threat detected. Logging console IP address."
          ]);
          clearInterval(interval);
        }
      }
    }, 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95, filter: "blur(20px)" }}
      transition={{ duration: 0.8 }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100vw',
        padding: '30px 20px',
        position: 'relative',
        zIndex: 10,
        overflow: 'auto',
        background: '#020205'
      }}
    >
      <div className="scanline-overlay"></div>
      <div className="sweeper-line"></div>

      <div style={{ maxWidth: '950px', width: '100%', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Main Terminal Frame */}
        <div className="glass-panel" style={{ padding: '30px', display: 'grid', gridTemplateColumns: '1fr', gap: '30px', position: 'relative' }}>
          
          <div className="hud-corner-tl"></div>
          <div className="hud-corner-tr"></div>
          <div className="hud-corner-bl"></div>
          <div className="hud-corner-br"></div>

          {/* HUD Top bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0, 240, 255, 0.2)', paddingBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldAlert color="var(--neon-magenta)" size={20} className="glow-text" />
              <span style={{ fontFamily: 'var(--font-hud)', fontWeight: 'bold', letterSpacing: '2px', color: 'var(--neon-cyan)', fontSize: '0.9rem' }}>
                SECURITY PROTOCOL: AI_MEM_LOCK v4.9
              </span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Cpu size={12} /> CORE: ONLINE</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Database size={12} /> FIRESTORE: LINKED</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Activity size={12} className="glow-text" style={{ color: 'var(--neon-success)' }} /> SECURE</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }} className="dashboard-grid">
            
            {/* Left Column: Biometric scanner & prompt */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 10px', gap: '20px' }}>
              <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                <h1 className="glitch-text" data-text="AI MEMORY SYSTEM" style={{ fontSize: '2.2rem', fontWeight: 900, letterSpacing: '3px', marginBottom: '8px' }}>
                  AI MEMORY SYSTEM
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontFamily: 'var(--font-hud)', letterSpacing: '1px' }}>
                  NEURAL BRIDGE IDENTIFICATION REQUIREMENT
                </p>
              </div>

              {/* Holographic scanner component */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '200px', height: '200px' }}>
                {isScanning && <div className="scanner-wave"></div>}
                
                {/* Rotating holographic rings */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  border: '1px solid rgba(0, 240, 255, 0.08)',
                  borderRadius: '50%',
                  transform: 'scale(1.15)',
                  boxShadow: isScanning ? '0 0 15px rgba(0, 240, 255, 0.08)' : 'none'
                }}></div>
                
                <motion.div 
                  className="biometric-scanner"
                  style={{
                    borderColor: isScanning ? 'var(--neon-cyan)' : 'rgba(0, 240, 255, 0.3)',
                    boxShadow: isScanning ? '0 0 30px rgba(0, 240, 255, 0.25), inset 0 0 20px rgba(0, 240, 255, 0.15)' : 'none',
                    background: isScanning ? 'rgba(0, 240, 255, 0.03)' : 'rgba(0, 0, 0, 0.4)'
                  }}
                  onMouseDown={startScanning}
                  onMouseUp={stopScanning}
                  onMouseLeave={stopScanning}
                  onTouchStart={startScanning}
                  onTouchEnd={stopScanning}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Fingerprint 
                    size={64} 
                    style={{
                      color: isScanning ? 'var(--neon-cyan)' : 'rgba(0, 240, 255, 0.5)',
                      filter: isScanning ? 'drop-shadow(0 0 10px var(--neon-cyan))' : 'none',
                      transition: 'all 0.3s ease'
                    }} 
                  />
                </motion.div>

                {/* Scanning sweep bar */}
                {isScanning && (
                  <motion.div
                    initial={{ top: '25%' }}
                    animate={{ top: '75%' }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut', repeatType: 'reverse' }}
                    style={{
                      position: 'absolute',
                      left: '20%',
                      width: '60%',
                      height: '2px',
                      background: 'var(--neon-cyan)',
                      boxShadow: '0 0 10px var(--neon-cyan)',
                      zIndex: 10,
                      pointerEvents: 'none'
                    }}
                  />
                )}
              </div>

              {/* Scanner Status */}
              <div style={{ textAlign: 'center', height: '40px' }}>
                {isScanning ? (
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Radio size={16} className="glow-text" style={{ animation: 'pulse 1s infinite' }} /> SCANNING BIOMETRICS: {scanProgress}%
                  </span>
                ) : (
                  <span style={{ fontFamily: 'var(--font-hud)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    FINGERPRINT SCANNER: [HOLD SCANNED CORE]
                  </span>
                )}
              </div>
            </div>

            {/* Right Column: Interactive terminal logs & Bypass option */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div 
                className="glass-panel" 
                style={{ 
                  flex: 1, 
                  background: 'rgba(2, 3, 7, 0.9)', 
                  border: '1px solid rgba(0, 240, 255, 0.1)',
                  padding: '15px', 
                  fontFamily: 'var(--font-mono)', 
                  fontSize: '0.85rem', 
                  minHeight: '200px', 
                  maxHeight: '260px', 
                  overflowY: 'auto',
                  boxShadow: 'inset 0 0 15px rgba(0,0,0,0.9)',
                  color: 'rgba(0, 240, 255, 0.85)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(0, 240, 255, 0.15)', paddingBottom: '8px', marginBottom: '10px' }}>
                  <Terminal size={14} /> <span>LOG DIAGNOSTICS</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {terminalLogs.map((log, index) => (
                    <div key={index} style={{ 
                      color: log.includes("SUCCESS") || log.includes("Granted") 
                        ? 'var(--neon-success)' 
                        : log.includes("ERROR") || log.includes("FAILED") || log.includes("ALERT")
                        ? 'var(--neon-magenta)' 
                        : log.includes("BIO_SCAN") 
                        ? 'var(--neon-cyan)'
                        : 'rgba(0, 240, 255, 0.7)',
                      textShadow: log.includes("SUCCESS") || log.includes("Granted") ? '0 0 5px rgba(0, 255, 170, 0.3)' : 'none'
                    }}>
                      &gt; {log}
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </div>

              {/* Console Bypass Form */}
              <form onSubmit={handleBypassSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ fontSize: '0.85rem', fontFamily: 'var(--font-hud)', color: 'var(--text-secondary)' }}>
                  TERMINAL BYPASS PROTOCOL (ADMIN ACCESS)
                </label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    className="glass-input"
                    placeholder="ENTER OVERRIDE PASSCODE (e.g. bypass)"
                    value={bypassInput}
                    onChange={(e) => setBypassInput(e.target.value)}
                    disabled={bypassStatus === "decrypting" || bypassStatus === "success"}
                    style={{ flex: 1, padding: '12px 15px', fontSize: '0.9rem', textTransform: 'uppercase' }}
                  />
                  <button
                    type="submit"
                    className="cyber-btn"
                    disabled={bypassStatus === "decrypting" || bypassStatus === "success"}
                    style={{ padding: '12px 20px', fontSize: '0.85rem' }}
                  >
                    {bypassStatus === "decrypting" ? "DECRYPTING" : "BYPASS"}
                  </button>
                </div>
                {bypassStatus === "failed" && (
                  <span style={{ color: 'var(--neon-magenta)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                    [!] ACCESS DENIED: PASSWORD INVALID. FIREWALL REINFORCED.
                  </span>
                )}
                {bypassStatus === "success" && (
                  <span style={{ color: 'var(--neon-success)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                    [+] DECRYPTION CODE ACCEPTED. LOADING CENTRAL NERVE SYSTEM.
                  </span>
                )}
              </form>
            </div>
            
          </div>
        </div>

        {/* Cinematic instructions below */}
        <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
          DECRYPT ALGORITHM IN OPERATION // TOUCH TO OVERLAY NEURAL MATRIX // SOZ_YODLASH MAIN ENGINE
        </div>
      </div>
    </motion.div>
  );
}
