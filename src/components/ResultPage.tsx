import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Home, Terminal, ShieldCheck, ShieldAlert, Sparkles, Pencil } from 'lucide-react';
import type { TestResultItem } from './TestPage';
import type { ComputedStats } from '../utils/stats';
import type { TranslationSet } from '../utils/i18n';

interface ResultPageProps {
  results: TestResultItem[];
  timeTaken: number;
  stats: ComputedStats;
  t: TranslationSet;
  onRetry: () => void;
  onEdit: () => void;
  onGoHome: () => void;
}

export default function ResultPage({
  results,
  timeTaken,
  stats,
  t,
  onRetry,
  onEdit,
  onGoHome,
}: ResultPageProps) {
  const [score, setScore] = useState(0);
  const [showXpGain, setShowXpGain] = useState(false);

  const correctCount = results.filter((r) => r.isCorrect).length;
  const totalCount = results.length;
  const targetScore = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const xpGained = correctCount * 25;
  const realLevelPct = Math.round((stats.xpInCurrentLevel / stats.xpPerLevel) * 100);
  const avgSecPerWord = totalCount > 0 ? (timeTaken / totalCount).toFixed(1) : '0.0';

  useEffect(() => {
    setScore(0);
    setShowXpGain(false);
    if (targetScore === 0) {
      setShowXpGain(true);
      return;
    }
    let currentScore = 0;
    const scoreInterval = setInterval(() => {
      if (currentScore < targetScore) {
        currentScore += 1;
        setScore(currentScore);
      } else {
        clearInterval(scoreInterval);
        setShowXpGain(true);
      }
    }, 15);

    return () => clearInterval(scoreInterval);
  }, [targetScore]);

  const correctWords = results.filter((r) => r.isCorrect);
  const incorrectWords = results.filter((r) => !r.isCorrect);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
  };

  const wordItemVariants = {
    hidden: { opacity: 0, x: -30 },
    show: { opacity: 1, x: 0, transition: { type: 'spring' as const, damping: 20 } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, filter: 'brightness(0)' }}
      animate={{ opacity: 1, scale: 1, filter: 'brightness(1)' }}
      exit={{ opacity: 0, filter: 'blur(20px)' }}
      transition={{ duration: 0.6 }}
      style={{
        padding: '72px 20px 30px',
        maxWidth: '1100px',
        width: '100%',
        margin: '0 auto',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
      }}
    >
      {/* Top Banner Dashboard */}
      <div style={{ display: 'grid', gap: '30px' }} className="dashboard-grid">
        {/* Left Card: Main diagnostics sync percentage */}
        <div
          className="glass-panel"
          style={{
            padding: '25px',
            display: 'flex',
            alignItems: 'center',
            gap: '30px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            border: `1px solid ${
              targetScore >= 50 ? 'rgba(0, 255, 170, 0.25)' : 'rgba(255, 0, 85, 0.25)'
            }`,
          }}
        >
          <div
            className="hud-corner-tl"
            style={{ borderColor: targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)' }}
          ></div>
          <div
            className="hud-corner-tr"
            style={{ borderColor: targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)' }}
          ></div>
          <div
            className="hud-corner-bl"
            style={{ borderColor: targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)' }}
          ></div>
          <div
            className="hud-corner-br"
            style={{ borderColor: targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)' }}
          ></div>

          {/* Radial score circle */}
          <div style={{ position: 'relative', width: '130px', height: '130px' }}>
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle cx="65" cy="65" r="54" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
              <motion.circle
                cx="65"
                cy="65"
                r="54"
                stroke={targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)'}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="339.29"
                initial={{ strokeDashoffset: 339.29 }}
                animate={{ strokeDashoffset: 339.29 - (339.29 * score) / 100 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                strokeLinecap="round"
                style={{
                  transform: 'rotate(-90deg)',
                  transformOrigin: '50% 50%',
                  filter: `drop-shadow(0 0 5px ${
                    targetScore >= 50 ? 'var(--neon-success)' : 'var(--neon-magenta)'
                  })`,
                }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-hud)',
                lineHeight: 1,
              }}
            >
              <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fff' }}>{score}%</span>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {t.scoreLabel}
              </span>
            </div>
          </div>

          {/* Telemetry Report Details */}
          <div
            style={{
              flex: 1,
              minWidth: '220px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <div
              style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                fontFamily: 'var(--font-hud)',
                color: '#fff',
                marginBottom: '4px',
              }}
            >
              {t.resultCompleteTitle}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.totalAnalyzedLabel}</span>
              <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalCount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.timeTakenLabel}</span>
              <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>{formatTime(timeTaken)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.correctCountLabel}</span>
              <span style={{ color: 'var(--neon-success)', fontWeight: 'bold' }}>{correctCount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.wrongCountLabel}</span>
              <span style={{ color: 'var(--neon-magenta)', fontWeight: 'bold' }}>
                {totalCount - correctCount}
              </span>
            </div>
          </div>
        </div>

        {/* Right Card: Real Cumulative Progression */}
        <div
          className="glass-panel"
          style={{ padding: '25px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}
        >
          <div className="hud-corner-tl" style={{ borderColor: 'var(--neon-cyan)' }}></div>
          <div className="hud-corner-tr" style={{ borderColor: 'var(--neon-cyan)' }}></div>
          <div className="hud-corner-bl" style={{ borderColor: 'var(--neon-cyan)' }}></div>
          <div className="hud-corner-br" style={{ borderColor: 'var(--neon-cyan)' }}></div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-hud)',
              fontSize: '0.9rem',
              color: 'var(--neon-cyan)',
              fontWeight: 'bold',
            }}
          >
            <Terminal size={14} /> {t.progressTitle}
          </div>

          <AnimatePresence>
            {showXpGain && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: 'var(--neon-success)',
                  fontFamily: 'var(--font-hud)',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                }}
              >
                <Sparkles size={16} /> <span>{t.xpGainedLabel(xpGained)}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.avgSpeedLabel}</span>
              <span style={{ color: '#fff', fontWeight: 'bold' }}>
                {avgSecPerWord} {t.secPerWord}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>{t.overallAvgLabel}</span>
              <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>{stats.avgAccuracy}%</span>
            </div>
          </div>

          {/* Real XP Progress Bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div
              style={{
                height: '8px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(0,240,255,0.1)',
                borderRadius: '4px',
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${realLevelPct}%` }}
                transition={{ duration: 1.0, ease: 'easeOut' }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--neon-blue), var(--neon-cyan))',
                  boxShadow: '0 0 10px var(--neon-cyan)',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>{t.levelLabel(stats.level)}</span>
              <span>
                {stats.xpInCurrentLevel} / {stats.xpPerLevel} XP
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Split screen node diagnostics */}
      <div style={{ display: 'flex', gap: '30px', flex: 1, flexWrap: 'wrap' }}>
        {/* Left Column: Correct Answers */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '15px' }}
        >
          <div
            style={{
              borderBottom: '1px solid var(--neon-success)',
              paddingBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ShieldCheck size={18} color="var(--neon-success)" />
            <h2
              style={{
                fontFamily: 'var(--font-hud)',
                color: 'var(--neon-success)',
                fontSize: '1.05rem',
                letterSpacing: '1px',
                margin: 0,
              }}
            >
              {t.correctSectionTitle} ({correctWords.length})
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {correctWords.map((res, i) => (
              <motion.div
                key={`${res.word.id}-${i}`}
                variants={wordItemVariants}
                className="glass-panel"
                style={{
                  padding: '14px 20px',
                  borderLeft: '4px solid var(--neon-success)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'rgba(0, 255, 170, 0.02)',
                }}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#fff' }}>
                  {res.promptWord}
                </span>
                <span style={{ color: 'var(--neon-success)', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                  {res.expectedAnswer}
                </span>
              </motion.div>
            ))}
            {correctWords.length === 0 && (
              <div
                className="glass-panel"
                style={{
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                  padding: '20px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {t.noCorrectWords}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Column: Incorrect Answers */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '15px' }}
        >
          <div
            style={{
              borderBottom: '1px solid var(--neon-magenta)',
              paddingBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ShieldAlert size={18} color="var(--neon-magenta)" />
            <h2
              style={{
                fontFamily: 'var(--font-hud)',
                color: 'var(--neon-magenta)',
                fontSize: '1.05rem',
                letterSpacing: '1px',
                margin: 0,
              }}
            >
              {t.wrongSectionTitle} ({incorrectWords.length})
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {incorrectWords.map((res, i) => (
              <motion.div
                key={`${res.word.id}-${i}`}
                variants={wordItemVariants}
                className="glass-panel scanline-pulse"
                style={{
                  padding: '16px 20px',
                  borderLeft: '4px solid var(--neon-magenta)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  position: 'relative',
                  overflow: 'hidden',
                  background: 'rgba(255, 0, 85, 0.015)',
                }}
              >
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,0,85,0.02)', pointerEvents: 'none' }} />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    zIndex: 1,
                    position: 'relative',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                  }}
                >
                  <span style={{ color: '#fff' }}>{res.promptWord}</span>
                  <span
                    style={{
                      color: 'var(--neon-magenta)',
                      fontFamily: 'var(--font-hud)',
                      fontSize: '0.8rem',
                      letterSpacing: '1px',
                    }}
                  >
                    {t.mismatchTag}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    zIndex: 1,
                    position: 'relative',
                    fontSize: '0.9rem',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    paddingTop: '8px',
                    marginTop: '4px',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <div style={{ color: 'var(--text-secondary)' }}>
                    {t.submittedValueLabel}{' '}
                    <span style={{ color: 'var(--neon-magenta)', textDecoration: 'line-through' }}>
                      {res.userAnswer || t.emptyAnswer}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    {t.correctSolutionLabel}{' '}
                    <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>
                      {res.expectedAnswer}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
            {incorrectWords.length === 0 && (
              <div
                className="glass-panel"
                style={{
                  color: 'var(--neon-success)',
                  textAlign: 'center',
                  padding: '25px',
                  fontWeight: 'bold',
                  fontFamily: 'var(--font-hud)',
                  border: '1px dashed var(--neon-success)',
                }}
              >
                {t.allCorrectBanner}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Command Buttons: Retry, Re-Edit, Home */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', gap: '16px', flexWrap: 'wrap' }}>
        <motion.button
          onClick={onRetry}
          className="cyber-btn"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            flex: 1,
            padding: '16px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.9rem',
            minWidth: '200px',
          }}
        >
          <RotateCcw size={16} /> {t.retryBtn}
        </motion.button>

        <motion.button
          onClick={onEdit}
          className="glass-panel"
          whileHover={{
            scale: 1.02,
            background: 'rgba(255, 170, 0, 0.14)',
            borderColor: 'rgba(255, 170, 0, 0.7)',
            boxShadow: '0 0 20px rgba(255, 170, 0, 0.25)',
          }}
          whileTap={{ scale: 0.98 }}
          style={{
            flex: 1,
            padding: '16px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.9rem',
            minWidth: '200px',
            border: '1px solid rgba(255, 170, 0, 0.5)',
            background: 'rgba(255, 170, 0, 0.05)',
            color: '#ffaa00',
            fontFamily: 'var(--font-hud)',
            fontWeight: 700,
            letterSpacing: '2px',
            cursor: 'pointer',
          }}
        >
          <Pencil size={16} /> {t.reEditBtn}
        </motion.button>

        <motion.button
          onClick={onGoHome}
          className="cyber-btn cyber-btn-magenta"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            flex: 1,
            padding: '16px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.9rem',
            minWidth: '200px',
          }}
        >
          <Home size={16} /> {t.goHomeBtn}
        </motion.button>
      </div>
    </motion.div>
  );
}
