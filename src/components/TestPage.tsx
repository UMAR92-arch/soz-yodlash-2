import { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Timer,
  ShieldAlert,
  Cpu,
  Activity,
  Trophy,
  Maximize2,
  Star,
  Layers,
} from 'lucide-react';
import type { WordPair } from '../utils/vocabularyParser';
import { isMatch } from '../utils/fuzzyMatch';
import type { TranslationSet } from '../utils/i18n';
import type { SavedList } from '../App';
import type { ListPerformanceAnalysis } from '../utils/stats';

export interface TestResultItem {
  word: WordPair;
  promptWord: string;
  expectedAnswer: string;
  isCorrect: boolean;
  userAnswer: string;
}

interface TestPageProps {
  words: WordPair[];
  swapProbability: number;
  activeList: SavedList | null;
  activeOrderLabel?: string;
  isLargest: boolean;
  isBestResult: boolean;
  currentAnalysis?: ListPerformanceAnalysis;
  topBestListName?: string;
  t: TranslationSet;
  onFinish: (results: TestResultItem[], timeTaken: number) => void;
}

export default function TestPage({
  words,
  swapProbability,
  activeList,
  activeOrderLabel,
  isLargest,
  isBestResult,
  currentAnalysis,
  topBestListName,
  t,
  onFinish,
}: TestPageProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Live Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Swap word <-> meaning once per test initialization using configured probability (0-100%)
  const testItems = useMemo(() => {
    return words.map((word) => {
      const hasTarget = Boolean(word.target && word.target.trim() !== '');
      const swapped =
        hasTarget &&
        (swapProbability >= 100 ||
          (swapProbability > 0 && Math.random() < swapProbability / 100));
      return {
        ...word,
        displayWord: swapped ? word.target : word.source,
        correctAnswer: swapped ? word.source : word.target,
      };
    });
  }, [words, swapProbability]);

  // Progress Bar calculation
  useEffect(() => {
    if (testItems.length === 0) {
      setProgress(0);
      return;
    }
    const answeredCount = Object.values(answers).filter((v) => v.trim() !== '').length;
    setProgress((answeredCount / testItems.length) * 100);
  }, [answers, testItems.length]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCheck = () => {
    const results: TestResultItem[] = testItems.map((item) => {
      const userAnswer = answers[item.id] || '';
      const isCorrect = isMatch(userAnswer, item.correctAnswer);
      const originalWord = words.find((w) => w.id === item.id) || {
        id: item.id,
        source: item.source,
        target: item.target,
      };
      return {
        word: originalWord,
        promptWord: item.displayWord,
        expectedAnswer: item.correctAnswer,
        isCorrect,
        userAnswer,
      };
    });
    onFinish(results, secondsElapsed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Enter') {
      if (e.ctrlKey) {
        e.preventDefault();
        handleCheck();
      } else {
        e.preventDefault();
        const next = inputRefs.current[idx + 1];
        if (next) {
          next.focus();
          next.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.96, rotateX: 10 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      rotateX: 0,
      transition: { type: 'spring' as const, damping: 20, stiffness: 140 },
    },
  };

  return (
    <div
      style={{
        padding: '72px 20px 30px',
        maxWidth: '900px',
        width: '100%',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        gap: '30px',
      }}
    >
      {/* Side Edge Telemetry HUD (shows tags, consecutive streak, and leader during test) */}
      <motion.aside
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-panel test-side-hud"
        style={{
          padding: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          border: '1px solid rgba(0, 240, 255, 0.25)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(0, 240, 255, 0.15)',
            paddingBottom: '6px',
            fontFamily: 'var(--font-hud)',
            fontSize: '0.75rem',
            color: 'var(--neon-cyan)',
            fontWeight: 'bold',
          }}
        >
          <span>{t.testHudTitle}</span>
          {activeOrderLabel && (
            <span
              style={{
                padding: '1px 7px',
                borderRadius: '3px',
                background: 'rgba(0, 240, 255, 0.15)',
                border: '1px solid rgba(0, 240, 255, 0.4)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
              }}
            >
              #{activeOrderLabel}
            </span>
          )}
        </div>

        {activeList && (
          <div
            style={{
              fontFamily: 'var(--font-cyber)',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              color: '#fff',
              wordBreak: 'break-word',
            }}
          >
            {activeList.name}
          </div>
        )}

        {/* Tags row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {isBestResult && (
            <span className="gold-best-badge">
              <Trophy size={10} /> {t.bestResultBadge}
            </span>
          )}
          {isLargest && (
            <span className="green-largest-badge">
              <Maximize2 size={10} /> {t.largestBadge}
            </span>
          )}
          {activeList?.isStarred && (
            <span className="cosmic-star-badge">
              <Star size={10} fill="#e9d5ff" /> {t.starredBadge}
            </span>
          )}
          {activeList?.isMerged && (
            <span className="merged-badge">
              <Layers size={10} /> {t.mergedBadge}
            </span>
          )}
          {!isBestResult && !isLargest && !activeList?.isStarred && !activeList?.isMerged && (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'var(--text-secondary)',
              }}
            >
              {t.noActiveTags}
            </span>
          )}
        </div>

        {/* Consecutive streak & scores */}
        {currentAnalysis && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              paddingTop: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ color: '#ffd700' }}>
              {t.streakLabel(currentAnalysis.consecutiveHighCount)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t.lastScoreTag}:</span>
              <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>
                {currentAnalysis.lastScore}%
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t.bestScoreTag}:</span>
              <span style={{ color: 'var(--neon-success)', fontWeight: 'bold' }}>
                {currentAnalysis.bestScore}%
              </span>
            </div>
          </div>
        )}

        {topBestListName && !isBestResult && (
          <div
            style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              paddingTop: '6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ color: '#ffd700', display: 'block' }}>{t.topLeaderLabel}</span>
            <span style={{ color: '#fff' }}>{topBestListName}</span>
          </div>
        )}
      </motion.aside>

      {/* Top Simulation HUD Bar */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-panel"
        style={{ padding: '20px 30px', display: 'flex', flexDirection: 'column', gap: '15px' }}
      >
        <div className="hud-corner-tl"></div>
        <div className="hud-corner-tr"></div>
        <div className="hud-corner-bl"></div>
        <div className="hud-corner-br"></div>

        {/* Telemetry metrics */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <span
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
              <Cpu size={16} /> {t.testHeaderTitle}
            </span>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
              }}
            >
              <Timer size={14} /> {t.elapsedLabel}{' '}
              <span style={{ color: '#fff', fontWeight: 'bold' }}>{formatTime(secondsElapsed)}</span>
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.9rem',
              color: 'var(--neon-magenta)',
            }}
          >
            <Activity size={14} style={{ animation: 'pulse 1s infinite alternate' }} />
            {t.progressLabel}{' '}
            <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Dynamic bar loader */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div
            style={{
              flex: 1,
              height: '6px',
              background: 'rgba(0,240,255,0.08)',
              border: '1px solid rgba(0,240,255,0.15)',
              borderRadius: '3px',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut', duration: 0.3 }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--neon-blue), var(--neon-cyan))',
                boxShadow: '0 0 10px var(--neon-cyan)',
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Words nodes list */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        style={{ display: 'flex', flexDirection: 'column', gap: '15px', flex: 1 }}
      >
        {testItems.map((item, idx) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
            className="glass-panel"
            whileHover={{
              scale: 1.02,
              rotateX: -1.5,
              rotateY: 1.5,
              borderColor: 'rgba(0, 240, 255, 0.35)',
              boxShadow: '0 0 20px rgba(0, 240, 255, 0.1)',
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '18px 25px',
              gap: '20px',
              flexWrap: 'wrap',
              perspective: '1000px',
            }}
          >
            {/* Holographic word index and text */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1, minWidth: '200px' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  color: 'var(--neon-cyan)',
                  border: '1px solid rgba(0,240,255,0.2)',
                  padding: '2px 8px',
                  borderRadius: '2px',
                  background: 'rgba(0,240,255,0.02)',
                }}
              >
                {t.nodePrefix}_{String(idx + 1).padStart(3, '0')}
              </span>
              <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#fff', letterSpacing: '0.5px' }}>
                {item.displayWord}
              </span>
            </div>

            {/* Input field */}
            <div style={{ flex: 1.2, minWidth: '250px', position: 'relative' }}>
              <input
                type="text"
                autoComplete="off"
                className={`glass-input ${answers[item.id] ? 'success-pulse' : ''}`}
                placeholder={t.inputPlaceholder}
                value={answers[item.id] || ''}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                onChange={(e) => setAnswers({ ...answers, [item.id]: e.target.value })}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                style={{
                  fontSize: '1rem',
                  padding: '12px 15px',
                  width: '100%',
                  borderColor: answers[item.id] ? 'rgba(0,255,170,0.4)' : 'rgba(0,240,255,0.15)',
                  boxShadow: answers[item.id] ? '0 0 10px rgba(0,255,170,0.1)' : 'none',
                }}
              />
              {answers[item.id] && (
                <div
                  style={{
                    position: 'absolute',
                    right: '15px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    color: 'var(--neon-success)',
                  }}
                >
                  <CheckCircle2 size={16} />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Bottom Check Executor Bar */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        style={{
          marginTop: '10px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          {t.shortcutHint}
        </span>
        <motion.button
          className="cyber-btn"
          onClick={handleCheck}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          style={{
            width: '100%',
            maxWidth: '450px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '12px',
            fontSize: '1rem',
          }}
        >
          <ShieldAlert size={18} /> {t.submitTestBtn}
        </motion.button>
      </motion.div>
    </div>
  );
}
