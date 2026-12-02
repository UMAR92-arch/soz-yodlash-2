import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Languages, Terminal, Plus, Trash2 } from 'lucide-react';
import { parseVocabulary, hasTranslations } from '../utils/vocabularyParser';
import type { WordPair } from '../utils/vocabularyParser';
import type { TranslationSet } from '../utils/i18n';
import SwapControl from './SwapControl';

interface StartModalProps {
  onStartTest: (words: WordPair[]) => void;
  initialWords?: WordPair[];
  listName?: string;
  onSaveOnly?: (words: WordPair[]) => void;
  onCancel?: () => void;
  swapProbability: number;
  onChangeSwapProbability: (val: number) => void;
  t: TranslationSet;
}

export default function StartModal({
  onStartTest,
  initialWords,
  listName,
  onSaveOnly,
  onCancel,
  swapProbability,
  onChangeSwapProbability,
  t,
}: StartModalProps) {
  const [activeMode, setActiveMode] = useState<'batch' | 'manual'>('batch');
  const [inputText, setInputText] = useState(() => {
    if (initialWords && initialWords.length > 0) {
      return initialWords.map((w) => (w.target ? `${w.source} - ${w.target}` : w.source)).join('\n');
    }
    return '';
  });

  const [manualList, setManualList] = useState<WordPair[]>(initialWords || []);
  const [manualSource, setManualSource] = useState('');
  const [manualTarget, setManualTarget] = useState('');
  const [parsedWords, setParsedWords] = useState<WordPair[]>([]);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [sourceLang, setSourceLang] = useState<'Uzbek' | 'English' | 'Russian'>('Uzbek');
  const [targetLang, setTargetLang] = useState<'Uzbek' | 'English' | 'Russian'>('English');

  // Parse batch input text dynamically
  useEffect(() => {
    if (activeMode === 'batch') {
      const words = parseVocabulary(inputText);
      setParsedWords(words);
      setShowLanguageSelector(words.length > 0 && !hasTranslations(words));
    } else {
      setParsedWords(manualList);
      setShowLanguageSelector(manualList.length > 0 && !hasTranslations(manualList));
    }
  }, [inputText, manualList, activeMode]);

  const handleAddManualNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualSource.trim()) return;

    const newNode: WordPair = {
      source: manualSource.trim(),
      target: manualTarget.trim(),
      id: `word-manual-${Date.now()}-${Math.random()}`,
    };

    const updated = [...manualList, newNode];
    setManualList(updated);

    // Keep textarea in sync
    const lineText = manualTarget.trim()
      ? `${manualSource.trim()} - ${manualTarget.trim()}`
      : manualSource.trim();
    setInputText((prev) => (prev ? `${prev}\n${lineText}` : lineText));

    setManualSource('');
    setManualTarget('');
  };

  const handleDeleteManualNode = (id: string) => {
    const updated = manualList.filter((item) => item.id !== id);
    setManualList(updated);

    const text = updated.map((w) => (w.target ? `${w.source} - ${w.target}` : w.source)).join('\n');
    setInputText(text);
  };

  const handleStart = () => {
    if (parsedWords.length === 0) return;
    onStartTest(parsedWords);
  };

  const languages: Array<'Uzbek' | 'English' | 'Russian'> = ['Uzbek', 'English', 'Russian'];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, filter: 'blur(15px)', y: 50 }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, scale: 0.95, filter: 'blur(20px)' }}
      transition={{ type: 'spring', damping: 22, stiffness: 120 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100vw',
        padding: '72px 20px 24px',
        position: 'relative',
        zIndex: 20,
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '94%',
          maxWidth: '850px',
          padding: '30px',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px',
        }}
      >
        <div className="hud-corner-tl"></div>
        <div className="hud-corner-tr"></div>
        <div className="hud-corner-bl"></div>
        <div className="hud-corner-br"></div>

        {/* Modal Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(0, 240, 255, 0.15)',
            paddingBottom: '15px',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <h2
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '1.45rem',
              margin: 0,
              fontFamily: 'var(--font-hud)',
              fontWeight: 'bold',
            }}
          >
            <Wand2 color="var(--neon-cyan)" style={{ filter: 'drop-shadow(0 0 5px var(--neon-cyan))' }} />
            {initialWords ? `${t.editModalTitle} ${listName || ''}` : t.createModalTitle}
          </h2>
          <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--neon-cyan)' }}>
            {t.statusCompiling}
          </span>
        </div>

        {/* Action instruction */}
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
          {initialWords ? t.editModalDesc : t.createModalDesc}
        </p>

        {/* Mode Selector Tab bar */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            background: 'rgba(0,0,0,0.3)',
            padding: '5px',
            borderRadius: '4px',
            border: '1px solid rgba(0,240,255,0.08)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveMode('batch')}
            style={{
              flex: 1,
              background: activeMode === 'batch' ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
              border: activeMode === 'batch' ? '1px solid var(--neon-cyan)' : '1px solid transparent',
              color: activeMode === 'batch' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-hud)',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              padding: '10px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              borderRadius: '2px',
            }}
          >
            {t.modeBatch}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveMode('manual');
              setManualList(parseVocabulary(inputText));
            }}
            style={{
              flex: 1,
              background: activeMode === 'manual' ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
              border: activeMode === 'manual' ? '1px solid var(--neon-cyan)' : '1px solid transparent',
              color: activeMode === 'manual' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-hud)',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              padding: '10px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              borderRadius: '2px',
            }}
          >
            {t.modeManual}
          </button>
        </div>

        {/* Mode Contents */}
        <AnimatePresence mode="wait">
          {activeMode === 'batch' ? (
            <motion.div
              key="batch"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <textarea
                className="glass-input"
                rows={7}
                placeholder={t.batchPlaceholder}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{ resize: 'vertical', fontSize: '0.95rem' }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.82rem',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <Terminal size={12} color="var(--neon-cyan)" />
                <span>{t.compilerChecks(parsedWords.length)}</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="manual"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
            >
              {/* Form Input */}
              <form onSubmit={handleAddManualNode} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="glass-input"
                  placeholder={t.manualSourcePlaceholder}
                  value={manualSource}
                  onChange={(e) => setManualSource(e.target.value)}
                  style={{ flex: 1, minWidth: '150px', padding: '10px 15px', fontSize: '0.9rem' }}
                />
                <input
                  type="text"
                  className="glass-input"
                  placeholder={t.manualTargetPlaceholder}
                  value={manualTarget}
                  onChange={(e) => setManualTarget(e.target.value)}
                  style={{ flex: 1, minWidth: '150px', padding: '10px 15px', fontSize: '0.9rem' }}
                />
                <button
                  type="submit"
                  className="cyber-btn"
                  style={{
                    padding: '10px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.85rem',
                  }}
                >
                  <Plus size={14} /> {t.injectBtn}
                </button>
              </form>

              {/* Added node list preview */}
              <div
                className="glass-panel"
                style={{
                  maxHeight: '180px',
                  overflowY: 'auto',
                  padding: '10px 15px',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(0,240,255,0.05)',
                }}
              >
                {manualList.length === 0 ? (
                  <div
                    style={{
                      color: 'var(--text-secondary)',
                      fontSize: '0.85rem',
                      textAlign: 'center',
                      padding: '10px',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {t.manualEmpty}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {manualList.map((item, index) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.9rem',
                          fontFamily: 'var(--font-mono)',
                          borderBottom: '1px dashed rgba(255,255,255,0.05)',
                          paddingBottom: '6px',
                        }}
                      >
                        <span style={{ color: '#fff' }}>
                          [{index + 1}] {item.source} {item.target ? `➔ ${item.target}` : ''}
                        </span>
                        <Trash2
                          size={14}
                          color="var(--neon-magenta)"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleDeleteManualNode(item.id)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sync Selector Section */}
        <AnimatePresence>
          {showLanguageSelector && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.85rem',
                  fontFamily: 'var(--font-hud)',
                  color: 'var(--neon-cyan)',
                }}
              >
                <Languages size={14} /> {t.bridgeLabel}
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: '10px', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {languages.map((lang) => (
                    <button
                      type="button"
                      key={`source-${lang}`}
                      onClick={() => setSourceLang(lang)}
                      style={{
                        flex: 1,
                        background: sourceLang === lang ? 'rgba(0, 240, 255, 0.12)' : 'rgba(0,0,0,0.4)',
                        border:
                          sourceLang === lang ? '1px solid var(--neon-cyan)' : '1px solid rgba(255,255,255,0.05)',
                        color: sourceLang === lang ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-mono)',
                        padding: '8px 5px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {t.langOptions[lang]}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', color: 'var(--text-secondary)' }}>➔</div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {languages.map((lang) => (
                    <button
                      type="button"
                      key={`target-${lang}`}
                      onClick={() => setTargetLang(lang)}
                      style={{
                        flex: 1,
                        background: targetLang === lang ? 'rgba(189, 0, 255, 0.12)' : 'rgba(0,0,0,0.4)',
                        border:
                          targetLang === lang
                            ? '1px solid var(--neon-purple)'
                            : '1px solid rgba(255,255,255,0.05)',
                        color: targetLang === lang ? 'var(--neon-purple)' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-mono)',
                        padding: '8px 5px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        borderRadius: '2px',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {t.langOptions[lang]}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Word <-> Meaning Swap Percentage Control */}
        <SwapControl value={swapProbability} onChange={onChangeSwapProbability} t={t} />

        {/* Buttons / Actions */}
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '4px', flexWrap: 'wrap' }}>
          {onCancel && (
            <motion.button
              type="button"
              onClick={onCancel}
              className="glass-panel"
              whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.98 }}
              style={{
                padding: '12px 24px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                background: 'rgba(0,0,0,0.3)',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                fontFamily: 'var(--font-hud)',
                fontWeight: 'bold',
                fontSize: '0.85rem',
              }}
            >
              {t.cancelBtn}
            </motion.button>
          )}

          {initialWords && onSaveOnly && (
            <motion.button
              type="button"
              onClick={() => onSaveOnly(parsedWords)}
              disabled={parsedWords.length === 0}
              className="glass-panel"
              whileHover={
                parsedWords.length > 0
                  ? { scale: 1.02, background: 'rgba(189, 0, 255, 0.1)', borderColor: 'var(--neon-purple)' }
                  : {}
              }
              whileTap={parsedWords.length > 0 ? { scale: 0.98 } : {}}
              style={{
                padding: '12px 24px',
                border: '1px solid rgba(189, 0, 255, 0.25)',
                background: 'rgba(189, 0, 255, 0.02)',
                color: 'var(--neon-purple)',
                cursor: parsedWords.length === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-hud)',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                opacity: parsedWords.length === 0 ? 0.4 : 1,
              }}
            >
              {t.cloudSaveBtn}
            </motion.button>
          )}

          <motion.button
            type="button"
            onClick={handleStart}
            disabled={parsedWords.length === 0}
            className="cyber-btn"
            whileHover={parsedWords.length > 0 ? { scale: 1.02 } : {}}
            whileTap={parsedWords.length > 0 ? { scale: 0.98 } : {}}
            style={{
              opacity: parsedWords.length === 0 ? 0.4 : 1,
              padding: '12px 35px',
              flex: 1,
              minWidth: '200px',
              fontSize: '0.85rem',
              cursor: parsedWords.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {initialWords ? t.saveAndStartBtn(parsedWords.length) : t.startNewBtn(parsedWords.length)}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
