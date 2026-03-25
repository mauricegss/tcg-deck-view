export const parseDecklist = (deckText) => {
  // Filter out any lines that don't start with a number.
  // This safely ignores PT-BR headers like "Pokémon: 10" or "Treinador: 15"
  const lines = deckText.split('\n').map(l => l.trim()).filter(l => l.length > 0 && /^\d+/.test(l));
  const deck = [];
  
  // Robust generic regex for PTCG formats:
  // 1) Digits (qty) + optional x
  // 2) Name
  // 3) Set code (2 to 6 characters, allowing hyphens like PR-SW)
  // 4) Card number
  const lineRegex = /^(\d+)x?\s+(.+?)\s*(?:[-()]*\s*)?([A-Z0-9\-]{2,6})\s+(\d+[A-Za-z]*)\)?$/i;

  lines.forEach(line => {
    const match = line.match(lineRegex);
    if (match) {
      deck.push({
        quantity: parseInt(match[1], 10),
        name: match[2].trim().replace(/\s*[-()]+$/, '').trim(),
        ptcgoCode: match[3].trim().toUpperCase(),
        number: match[4].trim()
      });
    } else {
      // Very basic fallback: take the first number and use the rest as strict name.
      // This avoids wrongly assigning SVE 1 (Grass Energy) to random failed parses!
      const simpleMatch = line.match(/^(\d+)x?\s+(.+)$/i);
      if (simpleMatch) {
         deck.push({
           quantity: parseInt(simpleMatch[1], 10),
           name: simpleMatch[2].trim(),
           ptcgoCode: null,
           number: null
         });
      }
    }
  });
  
  return deck;
};
