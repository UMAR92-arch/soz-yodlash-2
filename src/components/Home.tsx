import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Trash2,
  Play,
  BookOpen,
  Pencil,
  Cpu,
  ShieldCheck,
  Activity,
  Award,
  Sparkles,
  Terminal,
  Type,
  Check,
  Layers,
  X,
  Star,
  Search,
  Trophy,
  Maximize2,
  Clock,
} from 'lucide-react';
import type { SavedList } from '../App';
import { formatCreatedAt } from '../utils/stats';
import type { ComputedStats, ListPerformanceAnalysis } from '../utils/stats';
import type { Language, TranslationSet } from '../utils/i18n';
import SwapControl from './SwapControl';

type TagFilter = 'best' | 'largest' | 'starred';

interface HomeProps {
  onStart: () => void;
  savedLists: SavedList[];
  onSelectSavedList: (list: SavedList) => void;
  onDeleteList: (id: string) => void;
  onEditList: (list: SavedList) => void;
  onRenameList: (id: string, newName: string) => void;
  onMergeLists: (lists: SavedList[]) => Promise<void> | void;
  onToggleStar: (id: string, nextStarred: boolean) => void;
  largestListIds: Set<string>;
  bestListIds: Set<string>;
  analysisMap: Record<string, ListPerformanceAnalysis>;
  orderLabels: Record<string, string>;
  lang: Language;
  swapProbability: number;
  onChangeSwapProbability: (val: number) => void;
  stats: ComputedStats;
  firestoreStatus: 'syncing' | 'active' | 'error';
  t: TranslationSet;
}

export default function Home({
  onStart,
  savedLists,
  onSelectSavedList,
  onDeleteList,
  onEditList,
  onRenameList,
  onMergeLists,
  onToggleStar,
  largestListIds,
  bestListIds,
  analysisMap,
  orderLabels,
  lang,
  swapProbability,
  onChangeSwapProbability,
  stats,
  firestoreStatus,
  t,
}: HomeProps) {
  const [phraseIndex, setPhraseIndex] = useState<number>(-1);
  const [activeTab, setActiveTab] = useState<'databases' | 'diagnostics'>('databases');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTagFilters, setActiveTagFilters] = useState<TagFilter[]>([]);

  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => savedLists.some((l) => l.id === id)),
    [selectedIds, savedLists]
  );

  const selectedLists = useMemo(
    () => savedLists.filter((l) => validSelectedIds.includes(l.id)),
    [savedLists, validSelectedIds]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(displayedLists.map((l) => l.id));
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleMergeSelected = async () => {
    const listsToMerge = [...selectedLists];
    if (listsToMerge.length < 2) return;
    setSelectedIds([]);
    await onMergeLists(listsToMerge);
  };

  const toggleTagFilter = (tag: TagFilter) => {
    setActiveTagFilters((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  // Sort starred lists first, then apply search query & multi-tag filters
  const displayedLists = useMemo(() => {
    const sorted = [...savedLists].sort((a, b) => {
      const aStar = a.isStarred ? 1 : 0;
      const bStar = b.isStarred ? 1 : 0;
      return bStar - aStar;
    });

    const q = searchQuery.trim().toLowerCase();

    return sorted.filter((list) => {
      const orderNum = orderLabels[list.id] || '';
      const matchesQuery =
        q === '' ||
        list.name.toLowerCase().includes(q) ||
        orderNum.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (activeTagFilters.length === 0) return true;

      return activeTagFilters.some((tag) => {
        if (tag === 'best') return bestListIds.has(list.id);
        if (tag === 'largest') return largestListIds.has(list.id);
        if (tag === 'starred') return Boolean(list.isStarred);
        return false;
      });
    });
  }, [savedLists, searchQuery, activeTagFilters, orderLabels, bestListIds, largestListIds]);

  const totalWords = useMemo(
    () => savedLists.reduce((sum, list) => sum + list.words.length, 0),
    [savedLists]
  );

  const aiPhrases = useMemo(
    () => [
      t.aiStatusMsg(totalWords, savedLists.length, stats.totalTests),
      t.aiAccuracyMsg(stats.avgAccuracy),
      t.aiTipSwap,
      t.aiTipDaily,
    ],
    [t, totalWords, savedLists.length, stats.totalTests, stats.avgAccuracy]
  );

  useEffect(() => {
    const aiInterval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % aiPhrases.length);
    }, 8000);
    return () => clearInterval(aiInterval);
  }, [aiPhrases.length]);

  const aiMessage = phraseIndex < 0 ? t.aiInitial : aiPhrases[phraseIndex % aiPhrases.length];

  const gaugeColor =
    stats.totalTests === 0
      ? 'var(--neon-cyan)'
      : stats.avgAccuracy >= 75
      ? 'var(--neon-success)'
      : stats.avgAccuracy >= 45
      ? 'var(--neon-cyan)'
      : 'var(--neon-magenta)';

  const todaySummary =
    stats.todayTests > 0
      ? t.todayActivityActive(stats.todayTests, stats.todayWords, stats.todayAccuracy)
      : stats.totalTests > 0 && stats.lastScore !== null
      ? t.todayActivityIdle(stats.lastScore)
      : t.todayActivityEmpty;

  const firestoreBadgeColor =
    firestoreStatus === 'active'
      ? 'var(--neon-success)'
      : firestoreStatus === 'syncing'
      ? 'var(--neon-cyan)'
      : 'var(--neon-magenta)';

  const firestoreLabel =
    firestoreStatus === 'active'
      ? t.firestoreActive
      : firestoreStatus === 'syncing'
      ? t.firestoreSyncing
      : t.firestoreError;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98, filter: 'blur(15px)' }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: '100%',
        padding: '72px 20px 30px',
        position: 'relative',
        zIndex: 10,
        overflowY: 'auto',
        maxWidth: '1200px',
        margin: '0 auto',
      }}
    >
      {/* Floating HUD Header */}
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, delay: 0.1 }}
        className="glass-panel"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '15px 30px',
          marginBottom: '30px',
          borderRadius: '4px',
          borderBottom: '1px solid rgba(0, 240, 255, 0.2)',
          flexWrap: 'wrap',
          gap: '15px',
        }}
      >
        <div className="hud-corner-tl"></div>
        <div className="hud-corner-tr"></div>
        <div className="hud-corner-bl"></div>
        <div className="hud-corner-br"></div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <BrainCircuit
              size={28}
              color="var(--neon-cyan)"
              style={{ filter: 'drop-shadow(0 0 5px var(--neon-cyan))' }}
            />
          </motion.div>
          <span
            style={{
              fontFamily: 'var(--font-hud)',
              fontWeight: 'bold',
              fontSize: '1.2rem',
              letterSpacing: '2px',
              color: '#fff',
            }}
          >
            {t.brandMain}
            <span style={{ color: 'var(--neon-cyan)' }}>{t.brandAccent}</span>
          </span>
        </div>

        {/* HUD Sub-Indicators (real data) */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              color: 'rgba(0, 240, 255, 0.85)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <Cpu size={14} /> {t.avgAccuracyHeader}:{' '}
            {stats.totalTests > 0 ? `${stats.avgAccuracy}%` : '—'}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              color: firestoreBadgeColor,
              fontFamily: 'var(--font-mono)',
            }}
          >
            <ShieldCheck size={14} /> {firestoreLabel}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
              color: 'var(--neon-magenta)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <Activity size={14} style={{ animation: 'pulse 1.2s infinite alternate' }} /> {t.signalOnline}
          </div>
        </div>
      </motion.header>

      {/* Main Grid: Split Layout */}
      <div className="dashboard-grid" style={{ flex: 1 }}>
        {/* Left Area: Vocabulary databases / lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Main Action Hub */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="glass-panel scanline-pulse"
            style={{
              padding: '40px 30px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '220px',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              boxShadow: '0 0 25px rgba(0, 240, 255, 0.05), inset 0 0 15px rgba(0, 240, 255, 0.03)',
            }}
          >
            <div className="hud-corner-tl"></div>
            <div className="hud-corner-tr"></div>
            <div className="hud-corner-bl"></div>
            <div className="hud-corner-br"></div>

            <h1
              className="glitch-text"
              data-text={t.heroTitle}
              style={{ fontSize: '2.3rem', fontWeight: 900, marginBottom: '10px', letterSpacing: '2px' }}
            >
              {t.heroTitle}
            </h1>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-hud)',
                fontSize: '0.88rem',
                marginBottom: '25px',
                letterSpacing: '1px',
              }}
            >
              {t.heroSubtitle}
            </p>

            <motion.button
              onClick={onStart}
              className="cyber-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ fontSize: '1rem', padding: '16px 40px' }}
            >
              {t.newTestBtn}
            </motion.button>
          </motion.div>

          {/* Word <-> Meaning Swap Probability Control (pre-test on Home) */}
          <SwapControl
            value={swapProbability}
            onChange={onChangeSwapProbability}
            t={t}
            compact
          />

          {/* Tab Selector */}
          <div
            style={{
              display: 'flex',
              gap: '10px',
              borderBottom: '1px solid rgba(250,250,250,0.05)',
              paddingBottom: '10px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={() => setActiveTab('databases')}
              style={{
                background: 'transparent',
                border: 'none',
                color: activeTab === 'databases' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-hud)',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: '5px 15px',
                borderBottom:
                  activeTab === 'databases' ? '2px solid var(--neon-cyan)' : '2px solid transparent',
                transition: 'all 0.3s ease',
              }}
            >
              {t.tabDatabases} ({savedLists.length})
            </button>
            <button
              onClick={() => setActiveTab('diagnostics')}
              style={{
                background: 'transparent',
                border: 'none',
                color: activeTab === 'diagnostics' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-hud)',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                padding: '5px 15px',
                borderBottom:
                  activeTab === 'diagnostics' ? '2px solid var(--neon-cyan)' : '2px solid transparent',
                transition: 'all 0.3s ease',
              }}
            >
              {t.tabDiagnostics}
            </button>
          </div>

          {/* List Database contents */}
          <AnimatePresence mode="wait">
            {activeTab === 'databases' ? (
              <motion.div
                key="databases"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
              >
                {/* Search & Multi-Tag Filter Bar */}
                {savedLists.length > 0 && (
                  <div
                    className="glass-panel"
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      border: '1px solid rgba(0, 240, 255, 0.16)',
                    }}
                  >
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <Search
                        size={15}
                        color="var(--neon-cyan)"
                        style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }}
                      />
                      <input
                        type="text"
                        className="glass-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.searchPlaceholder}
                        style={{
                          width: '100%',
                          padding: '9px 36px 9px 36px',
                          fontSize: '0.88rem',
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label={t.clearFiltersBtn}
                          style={{
                            position: 'absolute',
                            right: '10px',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() => toggleTagFilter('best')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: activeTagFilters.includes('best')
                            ? '1px solid #ffd700'
                            : '1px solid rgba(255, 215, 0, 0.28)',
                          background: activeTagFilters.includes('best')
                            ? 'rgba(255, 215, 0, 0.2)'
                            : 'rgba(255, 215, 0, 0.04)',
                          color: activeTagFilters.includes('best') ? '#fff6c9' : '#ffd700',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: activeTagFilters.includes('best') ? 'bold' : 'normal',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: activeTagFilters.includes('best')
                            ? '0 0 12px rgba(255, 215, 0, 0.35)'
                            : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Trophy size={12} /> {t.filterBestResult}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTagFilter('largest')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: activeTagFilters.includes('largest')
                            ? '1px solid #00ff99'
                            : '1px solid rgba(0, 255, 153, 0.28)',
                          background: activeTagFilters.includes('largest')
                            ? 'rgba(0, 255, 153, 0.2)'
                            : 'rgba(0, 255, 153, 0.04)',
                          color: activeTagFilters.includes('largest') ? '#caffea' : 'var(--neon-success)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: activeTagFilters.includes('largest') ? 'bold' : 'normal',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: activeTagFilters.includes('largest')
                            ? '0 0 12px rgba(0, 255, 153, 0.35)'
                            : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Maximize2 size={12} /> {t.filterLargest}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTagFilter('starred')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          border: activeTagFilters.includes('starred')
                            ? '1px solid rgba(167, 139, 250, 0.95)'
                            : '1px solid rgba(139, 92, 246, 0.35)',
                          background: activeTagFilters.includes('starred')
                            ? 'linear-gradient(135deg, rgba(76, 29, 149, 0.75), rgba(15, 76, 129, 0.75))'
                            : 'rgba(139, 92, 246, 0.06)',
                          color: activeTagFilters.includes('starred') ? '#ede9fe' : '#c4b5fd',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: activeTagFilters.includes('starred') ? 'bold' : 'normal',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: activeTagFilters.includes('starred')
                            ? '0 0 14px rgba(139, 92, 246, 0.45)'
                            : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <Star size={12} fill={activeTagFilters.includes('starred') ? '#e9d5ff' : 'none'} />{' '}
                        {t.filterStarred}
                      </button>

                      {(activeTagFilters.length > 0 || searchQuery.trim() !== '') && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTagFilters([]);
                            setSearchQuery('');
                          }}
                          style={{
                            marginLeft: 'auto',
                            padding: '5px 10px',
                            borderRadius: '4px',
                            border: '1px solid rgba(255, 255, 255, 0.14)',
                            background: 'rgba(0, 0, 0, 0.3)',
                            color: 'var(--text-secondary)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <X size={12} /> {t.clearFiltersBtn}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Selection Toolbar (visible when 1+ lists are checked) */}
                <AnimatePresence>
                  {validSelectedIds.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="glass-panel"
                      style={{
                        padding: '12px 18px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        border: '1px solid rgba(0, 240, 255, 0.35)',
                        background: 'rgba(0, 240, 255, 0.06)',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-hud)',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          color: 'var(--neon-cyan)',
                        }}
                      >
                        {t.selectedCountLabel(validSelectedIds.length)}
                      </span>

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {validSelectedIds.length < displayedLists.length && (
                          <button
                            type="button"
                            onClick={handleSelectAll}
                            style={{
                              padding: '7px 14px',
                              border: '1px solid rgba(0, 240, 255, 0.35)',
                              background: 'rgba(0, 240, 255, 0.08)',
                              color: 'var(--neon-cyan)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.8rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <Check size={13} /> {t.selectAllBtn}
                          </button>
                        )}

                        {validSelectedIds.length >= 2 && (
                          <button
                            type="button"
                            onClick={handleMergeSelected}
                            style={{
                              padding: '7px 14px',
                              border: '1px solid rgba(189, 0, 255, 0.5)',
                              background: 'rgba(189, 0, 255, 0.14)',
                              color: '#e599ff',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <Layers size={13} /> {t.mergeBtn} ({validSelectedIds.length})
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={handleClearSelection}
                          style={{
                            padding: '7px 14px',
                            border: '1px solid rgba(255, 255, 255, 0.18)',
                            background: 'rgba(0, 0, 0, 0.35)',
                            color: 'var(--text-secondary)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.8rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <X size={13} /> {t.cancelSelectionBtn}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {savedLists.length === 0 ? (
                  <div
                    className="glass-panel"
                    style={{
                      padding: '30px',
                      textAlign: 'center',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {t.emptyLists}
                  </div>
                ) : displayedLists.length === 0 ? (
                  <div
                    className="glass-panel"
                    style={{
                      padding: '28px',
                      textAlign: 'center',
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {t.noSearchResults}
                  </div>
                ) : (
                  displayedLists.map((list) => {
                    const isSelected = validSelectedIds.includes(list.id);
                    const isBest = bestListIds.has(list.id);
                    const isLargest = largestListIds.has(list.id);
                    const orderNum = orderLabels[list.id] || '01';
                    const createdLabel = formatCreatedAt(list.createdAt, lang);
                    const perf = analysisMap[list.id];
                    const nameHasPrefix = list.name.startsWith(`${orderNum} `);

                    return (
                      <motion.div
                        key={list.id}
                        className="glass-panel"
                        onClick={() => toggleSelect(list.id)}
                        style={{
                          padding: '16px 20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          border: isSelected
                            ? '1px solid var(--neon-cyan)'
                            : list.isStarred
                            ? '1px solid rgba(139, 92, 246, 0.45)'
                            : '1px solid rgba(0, 240, 255, 0.15)',
                          background: isSelected
                            ? 'rgba(0, 240, 255, 0.06)'
                            : list.isStarred
                            ? 'rgba(76, 29, 149, 0.08)'
                            : undefined,
                          position: 'relative',
                          flexWrap: 'wrap',
                          gap: '15px',
                          cursor: 'pointer',
                        }}
                        whileHover={{
                          scale: 1.01,
                          borderColor: 'rgba(0, 240, 255, 0.45)',
                          boxShadow: '0 0 20px rgba(0, 240, 255, 0.12)',
                        }}
                      >
                        {/* Left: Checkbox + Star + word list title, tags & metadata */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            flex: 1,
                            minWidth: '220px',
                          }}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            aria-label={list.name}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelect(list.id);
                            }}
                            style={{
                              width: '22px',
                              height: '22px',
                              minWidth: '22px',
                              borderRadius: '4px',
                              border: isSelected
                                ? '2px solid var(--neon-cyan)'
                                : '2px solid rgba(0, 240, 255, 0.35)',
                              background: isSelected
                                ? 'var(--neon-cyan)'
                                : 'rgba(0, 0, 0, 0.35)',
                              color: '#02040a',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              boxShadow: isSelected ? '0 0 10px rgba(0, 240, 255, 0.4)' : 'none',
                            }}
                          >
                            {isSelected && <Check size={14} strokeWidth={3} />}
                          </button>

                          {/* Star / Favorite Toggle Button */}
                          <button
                            type="button"
                            title={t.starBtnTitle}
                            aria-label={t.starBtnTitle}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleStar(list.id, !list.isStarred);
                            }}
                            style={{
                              background: list.isStarred
                                ? 'linear-gradient(135deg, rgba(76, 29, 149, 0.55), rgba(15, 76, 129, 0.55))'
                                : 'rgba(0, 0, 0, 0.25)',
                              border: list.isStarred
                                ? '1px solid rgba(167, 139, 250, 0.8)'
                                : '1px solid rgba(255, 255, 255, 0.12)',
                              borderRadius: '6px',
                              width: '30px',
                              height: '30px',
                              minWidth: '30px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: list.isStarred ? '#e9d5ff' : 'var(--text-secondary)',
                              boxShadow: list.isStarred
                                ? '0 0 12px rgba(139, 92, 246, 0.5)'
                                : 'none',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <Star
                              size={15}
                              fill={list.isStarred ? '#c4b5fd' : 'none'}
                              color={list.isStarred ? '#e9d5ff' : 'var(--text-secondary)'}
                            />
                          </button>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                            {/* Title Row */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <BookOpen size={16} color="var(--neon-cyan)" />
                              {!nameHasPrefix && (
                                <span
                                  style={{
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.78rem',
                                    fontWeight: 'bold',
                                    color: 'var(--neon-cyan)',
                                    background: 'rgba(0, 240, 255, 0.1)',
                                    border: '1px solid rgba(0, 240, 255, 0.3)',
                                    padding: '1px 7px',
                                    borderRadius: '3px',
                                  }}
                                >
                                  {orderNum}
                                </span>
                              )}
                              <span
                                style={{
                                  fontSize: '1.1rem',
                                  fontWeight: 'bold',
                                  letterSpacing: '0.5px',
                                  color: '#fff',
                                  fontFamily: 'var(--font-cyber)',
                                }}
                              >
                                {list.name}
                              </span>
                            </div>

                            {/* Tags Row (Best Result gold first, Largest green, Starred cosmic, Merged) */}
                            {(isBest || isLargest || list.isStarred || list.isMerged) && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                                {isBest && (
                                  <motion.span
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="gold-best-badge"
                                  >
                                    <Trophy size={11} />
                                    {t.bestResultBadge}
                                  </motion.span>
                                )}
                                {isLargest && (
                                  <motion.span
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="green-largest-badge"
                                  >
                                    <Maximize2 size={11} />
                                    {t.largestBadge}
                                  </motion.span>
                                )}
                                {list.isStarred && (
                                  <motion.span
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="cosmic-star-badge"
                                  >
                                    <Star size={11} fill="#e9d5ff" />
                                    {t.starredBadge}
                                  </motion.span>
                                )}
                                {list.isMerged && (
                                  <motion.span
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="merged-badge"
                                  >
                                    <Layers size={11} />
                                    {t.mergedBadge}
                                  </motion.span>
                                )}
                              </div>
                            )}

                            {/* Bottom Metadata Row (Word count, CreatedAt timestamp, Scores, Streak) */}
                            <div
                              style={{
                                display: 'flex',
                                gap: '12px',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                color: 'var(--text-secondary)',
                                fontSize: '0.8rem',
                                fontFamily: 'var(--font-mono)',
                              }}
                            >
                              <span>[ {t.wordsCount(list.words.length)} ]</span>
                              {createdLabel && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', opacity: 0.85 }}>
                                  <Clock size={11} /> {createdLabel}
                                </span>
                              )}
                              {typeof list.lastScore === 'number' && (
                                <span style={{ color: 'var(--neon-cyan)' }}>
                                  {t.lastScoreTag}: {list.lastScore}%
                                </span>
                              )}
                              {typeof list.bestScore === 'number' && (
                                <span style={{ color: 'var(--neon-success)' }}>
                                  {t.bestScoreTag}: {list.bestScore}%
                                </span>
                              )}
                              {typeof list.attemptsCount === 'number' && list.attemptsCount > 0 && (
                                <span>
                                  {t.runsTag}: {list.attemptsCount}
                                </span>
                              )}
                              {perf && perf.consecutiveHighCount >= 2 && (
                                <span style={{ color: '#ffd700' }}>
                                  ★ {t.streakLabel(perf.consecutiveHighCount)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Controls */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          {/* Play button (always visible) */}
                          <motion.button
                            className="glass-panel cyber-btn"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            style={{
                              padding: '8px 14px',
                              background: 'rgba(0, 240, 255, 0.05)',
                              borderColor: 'rgba(0, 240, 255, 0.3)',
                              color: 'var(--neon-cyan)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.82rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              cursor: 'pointer',
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectSavedList(list);
                            }}
                          >
                            <Play size={12} fill="var(--neon-cyan)" /> {t.playBtn}
                          </motion.button>

                          {/* Action buttons shown ONLY when this card's checkbox is selected */}
                          {isSelected && (
                            <>
                              {/* Edit button */}
                              <motion.button
                                className="glass-panel"
                                whileHover={{
                                  scale: 1.05,
                                  background: 'rgba(255, 170, 0, 0.1)',
                                  borderColor: 'rgba(255, 170, 0, 0.5)',
                                }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                  padding: '8px 12px',
                                  border: '1px solid rgba(255, 170, 0, 0.25)',
                                  background: 'rgba(255, 170, 0, 0.03)',
                                  color: '#ffaa00',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.82rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  cursor: 'pointer',
                                  borderRadius: '4px',
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditList(list);
                                }}
                              >
                                <Pencil size={12} /> {t.editBtn}
                              </motion.button>

                              {/* Rename button */}
                              <motion.button
                                className="glass-panel"
                                whileHover={{
                                  scale: 1.05,
                                  background: 'rgba(50, 205, 50, 0.1)',
                                  borderColor: 'rgba(50, 205, 50, 0.5)',
                                }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                  padding: '8px 12px',
                                  border: '1px solid rgba(50, 205, 50, 0.25)',
                                  background: 'rgba(50, 205, 50, 0.03)',
                                  color: '#32cd32',
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.82rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  cursor: 'pointer',
                                  borderRadius: '4px',
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const newName = prompt(t.renamePrompt, list.name);
                                  if (newName && newName.trim() !== '') {
                                    onRenameList(list.id, newName.trim());
                                  }
                                }}
                              >
                                <Type size={12} /> {t.renameBtn}
                              </motion.button>

                              {/* Merge button (shown when 2+ lists are selected) */}
                              {validSelectedIds.length >= 2 && (
                                <motion.button
                                  className="glass-panel"
                                  whileHover={{
                                    scale: 1.05,
                                    background: 'rgba(189, 0, 255, 0.15)',
                                    borderColor: 'rgba(189, 0, 255, 0.6)',
                                  }}
                                  whileTap={{ scale: 0.95 }}
                                  style={{
                                    padding: '8px 12px',
                                    border: '1px solid rgba(189, 0, 255, 0.4)',
                                    background: 'rgba(189, 0, 255, 0.08)',
                                    color: '#e599ff',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.82rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    cursor: 'pointer',
                                    borderRadius: '4px',
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMergeSelected();
                                  }}
                                >
                                  <Layers size={12} /> {t.mergeBtn}
                                </motion.button>
                              )}

                              {/* Delete button */}
                              <motion.button
                                className="glass-panel"
                                title={t.deleteTitle}
                                aria-label={t.deleteTitle}
                                whileHover={{
                                  scale: 1.05,
                                  background: 'rgba(255, 0, 85, 0.15)',
                                  borderColor: 'var(--neon-magenta)',
                                }}
                                whileTap={{ scale: 0.95 }}
                                style={{
                                  padding: '8px',
                                  border: '1px solid rgba(255, 0, 85, 0.25)',
                                  background: 'rgba(255, 0, 85, 0.03)',
                                  color: 'var(--neon-magenta)',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderRadius: '4px',
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedIds((prev) => prev.filter((id) => id !== list.id));
                                  onDeleteList(list.id);
                                }}
                              >
                                <Trash2 size={14} />
                              </motion.button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </motion.div>
            ) : (
              <motion.div
                key="diagnostics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-panel"
                style={{
                  padding: '25px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <div
                  style={{
                    borderBottom: '1px solid rgba(0, 240, 255, 0.15)',
                    paddingBottom: '10px',
                    color: 'var(--neon-cyan)',
                    fontWeight: 'bold',
                  }}
                >
                  {t.hardwareTitle}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    fontSize: '0.9rem',
                    color: 'rgba(0, 240, 255, 0.75)',
                  }}
                >
                  {t.hwLogs.map((log) => (
                    <div key={log}>{log}</div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Area: AI Terminal Liaison & Real Statistics HUD */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* AI Liaison Side Panel */}
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="glass-panel"
            style={{
              padding: '25px',
              border: '1px solid rgba(189, 0, 255, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              boxShadow: '0 0 20px rgba(189, 0, 255, 0.05)',
            }}
          >
            <div className="hud-corner-tl" style={{ borderColor: 'var(--neon-purple)' }}></div>
            <div className="hud-corner-tr" style={{ borderColor: 'var(--neon-purple)' }}></div>
            <div className="hud-corner-bl" style={{ borderColor: 'var(--neon-purple)' }}></div>
            <div className="hud-corner-br" style={{ borderColor: 'var(--neon-purple)' }}></div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                borderBottom: '1px solid rgba(189,0,255,0.15)',
                paddingBottom: '10px',
              }}
            >
              <Terminal size={16} color="var(--neon-purple)" />
              <span
                style={{
                  fontFamily: 'var(--font-hud)',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  color: 'var(--neon-purple)',
                  letterSpacing: '1px',
                }}
              >
                {t.aiHeader}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    border: '2px solid var(--neon-purple)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(189, 0, 255, 0.05)',
                    boxShadow: '0 0 10px rgba(189, 0, 255, 0.3)',
                  }}
                >
                  <Cpu size={20} color="var(--neon-purple)" />
                </div>
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    border: '1px solid var(--neon-purple)',
                    borderRadius: '50%',
                  }}
                />
              </div>

              <div
                style={{
                  flex: 1,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  color: 'var(--neon-purple)',
                  lineHeight: 1.4,
                }}
              >
                <span className="holo-glow" style={{ color: '#fff', display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
                  {t.aiInterfaceLabel}
                </span>
                {aiMessage}
              </div>
            </div>
          </motion.div>

          {/* REAL Statistics Panel */}
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass-panel"
            style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            <div
              style={{
                borderBottom: '1px solid rgba(0, 240, 255, 0.15)',
                paddingBottom: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-hud)',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  color: 'var(--neon-cyan)',
                }}
              >
                {t.statsTitle}
              </span>
              <Award size={16} color="var(--neon-cyan)" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              {/* Real Average Accuracy Circular Gauge */}
              <div style={{ position: 'relative', width: '96px', height: '96px', margin: '0 auto' }}>
                <svg width="96" height="96" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="rgba(0,240,255,0.08)"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke={gaugeColor}
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray="251.33"
                    initial={{ strokeDashoffset: 251.33 }}
                    animate={{
                      strokeDashoffset: 251.33 - (251.33 * stats.avgAccuracy) / 100,
                    }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    strokeLinecap="round"
                    style={{
                      transform: 'rotate(-90deg)',
                      transformOrigin: '50% 50%',
                      filter: `drop-shadow(0 0 4px ${gaugeColor})`,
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
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                  }}
                >
                  <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>
                    {stats.totalTests > 0 ? `${stats.avgAccuracy}%` : '0%'}
                  </span>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>
                    {t.accuracyGaugeLabel}
                  </span>
                </div>
              </div>

              {/* Real Stats details */}
              <div
                style={{
                  flex: 1,
                  minWidth: '180px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{t.statTotalWords}</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{totalWords}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{t.statSavedLists}</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{savedLists.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{t.statTestsCompleted}</span>
                  <span style={{ color: 'var(--neon-cyan)', fontWeight: 'bold' }}>{stats.totalTests}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{t.statCorrectAnswers}</span>
                  <span style={{ color: 'var(--neon-success)', fontWeight: 'bold' }}>
                    {stats.totalCorrect} / {stats.totalAnswered}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{t.statBestLast}</span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>
                    {stats.bestScore !== null ? `${stats.bestScore}% / ${stats.lastScore}%` : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Real Today's Activity Box */}
            <div
              style={{
                background: 'rgba(0, 240, 255, 0.03)',
                border: '1px solid rgba(0, 240, 255, 0.12)',
                borderRadius: '4px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Sparkles size={16} color="var(--neon-cyan)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                <span style={{ color: '#fff', fontWeight: 'bold', display: 'block', marginBottom: '2px' }}>
                  {t.todayActivityTitle}
                </span>
                {todaySummary}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
