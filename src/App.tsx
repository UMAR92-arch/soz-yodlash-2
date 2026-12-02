import { useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  collection,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { Globe } from 'lucide-react';
import { db } from './firebase';

import Home from './components/Home';
import StartModal from './components/StartModal';
import TestPage from './components/TestPage';
import type { TestResultItem } from './components/TestPage';
import ResultPage from './components/ResultPage';

import type { WordPair } from './utils/vocabularyParser';
import { translations } from './utils/i18n';
import type { Language } from './utils/i18n';
import {
  loadTestSessions,
  recordTestSession,
  computeStats,
  analyzeListsPerformance,
  extractTimestampMs,
} from './utils/stats';
import type { TestSessionRecord } from './utils/stats';

export type AppState = 'home' | 'setup' | 'test' | 'result';

export interface SavedList {
  id: string;
  name: string;
  words: WordPair[];
  createdAt: unknown;
  lastScore?: number;
  bestScore?: number;
  attemptsCount?: number;
  recentScores?: number[];
  isMerged?: boolean;
  isStarred?: boolean;
  orderNumber?: number;
}

const LANG_STORAGE_KEY = 'sozyodlash_lang';

function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' || saved === 'uz' ? saved : 'uz';
    } catch {
      return 'uz';
    }
  });

  const t = translations[lang];

  const handleChangeLanguage = (nextLang: Language) => {
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  const [appState, setAppState] = useState<AppState>('home');
  const [words, setWords] = useState<WordPair[]>([]);
  const [results, setResults] = useState<TestResultItem[]>([]);
  const [testTime, setTestTime] = useState<number>(0);
  const [savedLists, setSavedLists] = useState<SavedList[]>([]);
  const [editingList, setEditingList] = useState<SavedList | null>(null);
  const [activeList, setActiveList] = useState<SavedList | null>(null);
  const [swapProbability, setSwapProbability] = useState<number>(50);
  const [firestoreStatus, setFirestoreStatus] = useState<'syncing' | 'active' | 'error'>('syncing');
  const [sessions, setSessions] = useState<TestSessionRecord[]>(() => loadTestSessions());

  const stats = useMemo(() => computeStats(sessions), [sessions]);

  const orderLabels = useMemo(() => {
    const chronological = [...savedLists].sort(
      (a, b) => extractTimestampMs(a.createdAt) - extractTimestampMs(b.createdAt)
    );
    const labels: Record<string, string> = {};
    chronological.forEach((list, idx) => {
      const num = list.orderNumber ?? idx + 1;
      labels[list.id] = String(num).padStart(2, '0');
    });
    return labels;
  }, [savedLists]);

  const largestListIds = useMemo(() => {
    if (savedLists.length === 0) return new Set<string>();
    const maxLen = Math.max(...savedLists.map((l) => l.words.length));
    if (maxLen <= 0) return new Set<string>();
    return new Set(savedLists.filter((l) => l.words.length === maxLen).map((l) => l.id));
  }, [savedLists]);

  const { bestListIds, analysisMap } = useMemo(
    () => analyzeListsPerformance(savedLists, sessions),
    [savedLists, sessions]
  );

  const topBestListName = useMemo(() => {
    const firstBest = savedLists.find((l) => bestListIds.has(l.id));
    return firstBest?.name;
  }, [savedLists, bestListIds]);

  const getNextOrderNumber = () => {
    const maxExisting = savedLists.reduce(
      (max, l, idx) => Math.max(max, l.orderNumber ?? savedLists.length - idx),
      0
    );
    return maxExisting + 1;
  };

  // Fetch saved word lists from Firebase Firestore in real-time
  useEffect(() => {
    const q = query(collection(db, 'wordLists'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const lists: SavedList[] = [];
        snapshot.forEach((d) => {
          const data = d.data();
          lists.push({
            id: d.id,
            name: data.name || translations.uz.untitledList,
            words: data.words || [],
            createdAt: data.createdAt,
            lastScore: typeof data.lastScore === 'number' ? data.lastScore : undefined,
            bestScore: typeof data.bestScore === 'number' ? data.bestScore : undefined,
            attemptsCount: typeof data.attemptsCount === 'number' ? data.attemptsCount : undefined,
            recentScores: Array.isArray(data.recentScores) ? data.recentScores : undefined,
            isMerged: Boolean(data.isMerged),
            isStarred: Boolean(data.isStarred),
            orderNumber: typeof data.orderNumber === 'number' ? data.orderNumber : undefined,
          });
        });
        setSavedLists(lists);
        setFirestoreStatus('active');
      },
      (error) => {
        console.error('Firestore listening error: ', error);
        setFirestoreStatus('error');
      }
    );
    return () => unsubscribe();
  }, []);

  const handleStartSetup = () => {
    setEditingList(null);
    setAppState('setup');
  };

  const handleEditList = (list: SavedList) => {
    setEditingList(list);
    setAppState('setup');
  };

  const handleSaveAndStart = (parsedWords: WordPair[]) => {
    if (editingList) {
      if (editingList.id) {
        const listRef = doc(db, 'wordLists', editingList.id);
        updateDoc(listRef, {
          words: parsedWords,
        }).catch((e) => {
          console.error('Error updating word list: ', e);
        });
      }

      const updatedList: SavedList = { ...editingList, words: parsedWords };
      setActiveList(updatedList);
      setEditingList(null);
      handleStartTest(parsedWords, false, updatedList);
    } else {
      handleStartTest(parsedWords, true);
    }
  };

  const handleSaveOnly = (parsedWords: WordPair[]) => {
    if (editingList) {
      if (editingList.id) {
        const listRef = doc(db, 'wordLists', editingList.id);
        updateDoc(listRef, {
          words: parsedWords,
        }).catch((e) => {
          console.error('Error updating word list: ', e);
        });
      }

      setEditingList(null);
      setAppState('home');
    }
  };

  const handleCancelEdit = () => {
    setEditingList(null);
    setAppState('home');
  };

  const handleStartTest = (
    parsedWords: WordPair[],
    shouldSaveToDb = true,
    existingList?: SavedList
  ) => {
    if (shouldSaveToDb) {
      const nextOrderNum = getNextOrderNumber();
      const numStr = String(nextOrderNum).padStart(2, '0');
      const firstFewWords = parsedWords
        .slice(0, 2)
        .map((w) => w.source)
        .join(', ');
      const listName = firstFewWords
        ? `${numStr} — ${firstFewWords}...`
        : `${numStr} — ${t.defaultListPrefix}`;

      const newDocRef = doc(collection(db, 'wordLists'));
      const newList: SavedList = {
        id: newDocRef.id,
        name: listName,
        words: parsedWords,
        orderNumber: nextOrderNum,
        createdAt: new Date(),
      };
      setActiveList(newList);

      setDoc(newDocRef, {
        name: listName,
        words: parsedWords,
        orderNumber: nextOrderNum,
        createdAt: new Date(),
      }).catch((e) => {
        console.error('Error saving word list: ', e);
      });
    } else if (existingList) {
      setActiveList(existingList);
    }

    const shuffled = [...parsedWords].sort(() => Math.random() - 0.5);
    setWords(shuffled);
    setAppState('test');
  };

  const handleRenameList = async (id: string, newName: string) => {
    try {
      await updateDoc(doc(db, 'wordLists', id), { name: newName });
    } catch (e) {
      console.error('Error renaming list: ', e);
    }
  };

  const handleDeleteList = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'wordLists', id));
    } catch (e) {
      console.error('Error deleting word list: ', e);
    }
  };

  const handleMergeLists = async (listsToMerge: SavedList[]) => {
    if (listsToMerge.length < 2) return;
    const now = Date.now();
    const mergedWords: WordPair[] = listsToMerge
      .flatMap((list) => list.words)
      .map((w, idx) => ({
        source: w.source,
        target: w.target,
        id: `word-merged-${now}-${idx}`,
      }));

    if (mergedWords.length === 0) return;

    const nextOrderNum = getNextOrderNumber();
    const numStr = String(nextOrderNum).padStart(2, '0');
    const mergedBase =
      listsToMerge.length <= 2
        ? listsToMerge.map((l) => l.name).join(' + ')
        : `${listsToMerge[0].name} + ${listsToMerge[1].name} (+${listsToMerge.length - 2})`;
    const mergedName = `${numStr} — ${mergedBase}`;

    try {
      const newDocRef = doc(collection(db, 'wordLists'));
      await setDoc(newDocRef, {
        name: mergedName,
        words: mergedWords,
        orderNumber: nextOrderNum,
        isMerged: true,
        createdAt: new Date(),
      });
    } catch (e) {
      console.error('Error merging word lists: ', e);
    }
  };

  const handleToggleStar = async (id: string, nextStarred: boolean) => {
    try {
      await updateDoc(doc(db, 'wordLists', id), { isStarred: nextStarred });
      if (activeList?.id === id) {
        setActiveList({ ...activeList, isStarred: nextStarred });
      }
    } catch (e) {
      console.error('Error toggling star: ', e);
    }
  };

  const handleFinishTest = (testResults: TestResultItem[], timeTaken: number) => {
    const correctCount = testResults.filter((r) => r.isCorrect).length;
    const totalCount = testResults.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    // Record real test session stats
    const updatedSessions = recordTestSession({
      listId: activeList?.id,
      totalWords: totalCount,
      correctCount,
      timeTaken,
    });
    setSessions(updatedSessions);

    // Update per-list stats in Firestore if tied to a saved list
    if (activeList?.id) {
      const nextBest = Math.max(activeList.bestScore ?? 0, accuracy);
      const nextAttempts = (activeList.attemptsCount ?? 0) + 1;
      const nextRecent = [accuracy, ...(activeList.recentScores ?? [])].slice(0, 10);
      setActiveList({
        ...activeList,
        lastScore: accuracy,
        bestScore: nextBest,
        attemptsCount: nextAttempts,
        recentScores: nextRecent,
      });

      updateDoc(doc(db, 'wordLists', activeList.id), {
        lastScore: accuracy,
        bestScore: nextBest,
        attemptsCount: nextAttempts,
        recentScores: nextRecent,
        lastTestedAt: new Date(),
      }).catch((e) => {
        console.error('Error updating list stats: ', e);
      });
    }

    setResults(testResults);
    setTestTime(timeTaken);
    setAppState('result');
  };

  const handleRetry = () => {
    const sourceWords = activeList?.words?.length ? activeList.words : words;
    const shuffled = [...sourceWords].sort(() => Math.random() - 0.5);
    setWords(shuffled);
    setAppState('test');
  };

  const handleEditFromResult = () => {
    if (activeList) {
      setEditingList(activeList);
    } else {
      setEditingList({
        id: '',
        name: t.untitledList,
        words,
        createdAt: new Date(),
      });
    }
    setAppState('setup');
  };

  const handleGoHome = () => {
    setWords([]);
    setResults([]);
    setActiveList(null);
    setEditingList(null);
    setAppState('home');
  };

  return (
    <>
      {/* Cyberpunk Theme Background */}
      <div className="bg-container" />

      {/* Always-visible Top-Right Language Switcher (UZ / EN) */}
      <div
        className="glass-panel"
        style={{
          position: 'fixed',
          top: '14px',
          right: '18px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '5px 7px',
          borderRadius: '6px',
          border: '1px solid rgba(0, 240, 255, 0.3)',
          background: 'rgba(6, 8, 18, 0.88)',
          boxShadow: '0 0 18px rgba(0, 240, 255, 0.16)',
        }}
      >
        <Globe size={14} color="var(--neon-cyan)" style={{ margin: '0 4px' }} />
        <button
          type="button"
          onClick={() => handleChangeLanguage('uz')}
          style={{
            padding: '5px 10px',
            borderRadius: '4px',
            border: lang === 'uz' ? '1px solid var(--neon-cyan)' : '1px solid transparent',
            background: lang === 'uz' ? 'rgba(0, 240, 255, 0.18)' : 'transparent',
            color: lang === 'uz' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-hud)',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            letterSpacing: '1px',
            transition: 'all 0.2s ease',
          }}
        >
          UZ
        </button>
        <button
          type="button"
          onClick={() => handleChangeLanguage('en')}
          style={{
            padding: '5px 10px',
            borderRadius: '4px',
            border: lang === 'en' ? '1px solid var(--neon-cyan)' : '1px solid transparent',
            background: lang === 'en' ? 'rgba(0, 240, 255, 0.18)' : 'transparent',
            color: lang === 'en' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-hud)',
            fontSize: '0.75rem',
            fontWeight: 'bold',
            cursor: 'pointer',
            letterSpacing: '1px',
            transition: 'all 0.2s ease',
          }}
        >
          EN
        </button>
      </div>

      <AnimatePresence mode="wait">
        {appState === 'home' && (
          <Home
            key="home"
            onStart={handleStartSetup}
            savedLists={savedLists}
            onSelectSavedList={(list) => handleStartTest(list.words, false, list)}
            onDeleteList={handleDeleteList}
            onEditList={handleEditList}
            onRenameList={handleRenameList}
            onMergeLists={handleMergeLists}
            onToggleStar={handleToggleStar}
            largestListIds={largestListIds}
            bestListIds={bestListIds}
            analysisMap={analysisMap}
            orderLabels={orderLabels}
            lang={lang}
            swapProbability={swapProbability}
            onChangeSwapProbability={setSwapProbability}
            stats={stats}
            firestoreStatus={firestoreStatus}
            t={t}
          />
        )}
        {appState === 'setup' && (
          <StartModal
            key="setup"
            initialWords={editingList?.words}
            listName={editingList?.name}
            onStartTest={handleSaveAndStart}
            onSaveOnly={editingList?.id ? handleSaveOnly : undefined}
            onCancel={handleCancelEdit}
            swapProbability={swapProbability}
            onChangeSwapProbability={setSwapProbability}
            t={t}
          />
        )}
        {appState === 'test' && (
          <TestPage
            key="test"
            words={words}
            swapProbability={swapProbability}
            activeList={activeList}
            activeOrderLabel={activeList?.id ? orderLabels[activeList.id] : undefined}
            isLargest={Boolean(activeList?.id && largestListIds.has(activeList.id))}
            isBestResult={Boolean(activeList?.id && bestListIds.has(activeList.id))}
            currentAnalysis={activeList?.id ? analysisMap[activeList.id] : undefined}
            topBestListName={topBestListName}
            t={t}
            onFinish={handleFinishTest}
          />
        )}
        {appState === 'result' && (
          <ResultPage
            key="result"
            results={results}
            timeTaken={testTime}
            stats={stats}
            t={t}
            onRetry={handleRetry}
            onEdit={handleEditFromResult}
            onGoHome={handleGoHome}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default App;
