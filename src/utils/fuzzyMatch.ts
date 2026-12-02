export function levenshtein(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[a.length][b.length];
}

// Function to strip punctuation and normalize spaces
function ultraClean(str: string): string {
  return str
    .toLowerCase()
    // Remove all punctuation like dots, commas, exclamation marks, question marks, brackets, quotes, etc.
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?'"“”!]/g, "")
    // Collapse multiple spaces into one
    .replace(/\s+/g, " ")
    .trim();
}

export function isMatch(input: string, target: string): boolean {
  if (!input || !target) return false;
  
  const cleanInput = ultraClean(input);
  
  // Split target by slash to support multiple synonyms (e.g. "uchmoq/pashsha")
  const targets = target.split('/').map(t => ultraClean(t));
  
  return targets.some(cleanTarget => {
    if (cleanInput === cleanTarget) return true;
    if (cleanTarget.includes(cleanInput) || cleanInput.includes(cleanTarget)) {
      // If one is a subset of another (e.g. user typed "uch" instead of "uchmoq", or "pashsha" instead of "pashshacha")
      // we can consider it correct for a forgiving learning platform
      return true;
    }
    
    const distance = levenshtein(cleanInput, cleanTarget);
    const maxLength = Math.max(cleanInput.length, cleanTarget.length);
    
    // Very forgiving typo calculation:
    // Allow up to 35% typo rate!
    // Length 1-3: 1 typo allowed
    // Length 4-6: 2 typos allowed
    // Length 7+: 3 typos allowed
    let maxAllowedDistance = 1;
    if (maxLength > 6) {
      maxAllowedDistance = 3;
    } else if (maxLength > 3) {
      maxAllowedDistance = 2;
    }
    
    return distance <= maxAllowedDistance;
  });
}
