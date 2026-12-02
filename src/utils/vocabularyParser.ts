export interface WordPair {
  source: string;
  target: string;
  id: string;
}

export function parseVocabulary(input: string): WordPair[] {
  const lines = input.split('\n').filter(line => line.trim() !== '');
  const pairs: WordPair[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Check if the line has a separator like '-' or '='
    if (line.includes('-')) {
      const [source, target] = line.split('-').map(s => s.trim());
      if (source && target) {
        pairs.push({ source, target, id: `word-${i}-${Date.now()}` });
      }
    } else if (line.includes('=')) {
      const [source, target] = line.split('=').map(s => s.trim());
      if (source && target) {
        pairs.push({ source, target, id: `word-${i}-${Date.now()}` });
      }
    } else {
      // No translation found
      pairs.push({ source: line, target: '', id: `word-${i}-${Date.now()}` });
    }
  }

  return pairs;
}

export function hasTranslations(pairs: WordPair[]): boolean {
  if (pairs.length === 0) return false;
  // If at least one word has a translation, we assume translations are provided
  return pairs.some(p => p.target !== '');
}
