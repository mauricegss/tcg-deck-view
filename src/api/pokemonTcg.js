import TCGdex, { Query } from '@tcgdex/sdk';

// Instantiate the SDK with Portuguese language
const tcgdex = new TCGdex('pt');

// Cache to prevent repetitive SDK fetches during the same session
const cache = new Map();

// Map PTCGL set codes to TCGDex Set IDs
const PTCGL_TO_TCGDEX_MAP = {
  // SV Era
  'SVI': 'sv01',
  'PAL': 'sv02',
  'OBF': 'sv03',
  'MEW': 'sv03.5',
  'PAR': 'sv04',
  'PAF': 'sv04.5',
  'TEF': 'sv05',
  'TWM': 'sv06',
  'SFA': 'sv06.5',
  'SCR': 'sv07',
  'SSP': 'sv08',
  'PRE': 'sv08.5',
  'SVE': 'sve',
  'MEE': 'sve', 
  
  // SWSH Era
  'CRZ': 'swsh12.5',
  'SIT': 'swsh12',
  'LOR': 'swsh11',
  'PGO': 'swsh10.5',
  'ASR': 'swsh10',
  'BRS': 'swsh9',
  'FST': 'swsh8',
  'CEL': 'cel25',
  'EVS': 'swsh7',
  'CRE': 'swsh6',
  'BST': 'swsh5',
  'SHF': 'swsh4.5',
  'VIV': 'swsh4',
  'CPA': 'swsh3.5',
  'DAA': 'swsh3',
  'RCL': 'swsh2',
  'SSH': 'swsh1',
  
  // PT-BR specific from PTCGL export (Brazilian Translated Sets)
  'ASC': 'swsh9', // Astros Cintilantes
  'GOL': 'swsh8', // Golpe Fusão
  'OPE': 'swsh11', // Origem Perdida
  'TEM': 'swsh12', // Tempestade Prateada
  'RAD': 'swsh10', // Resplendor Astral
  'CEN': 'swsh12.5', // Realeza Absoluta
  'CEB': 'swsh6', // Reinado Arrepiante
  'CEA': 'swsh7', // Céus em Evolução
  'EVC': 'swsh5', // Estilos de Batalha
  'ESC': 'swsh3', // Escuridão Incandescente
  'ESP': 'swsh1', // Espada e Escudo
  
  // Exclusive PT-BR Deck/Subset codes from PTCG Live mapping magically to TCGDex subsets!
  'MEG': 'me01',   // Subset assigned to MEG
  'ASC': 'me02.5'  // Subset assigned to ASC
};

export const TCGDEX_TO_PTCGL_MAP = Object.entries(PTCGL_TO_TCGDEX_MAP).reduce((acc, [ptcgo, tcgdexId]) => {
  if (!acc[tcgdexId]) acc[tcgdexId] = [];
  acc[tcgdexId].push(ptcgo);
  return acc;
}, {});

let cachedSets = null;

export const searchCards = async (query) => {
  // Old components might call searchCards('name:"*Iono*"'). Clean it up.
  let filter = query;
  const match = query.match(/name:"\*(.*?)\*"/i) || query.match(/name:"(.*?)"/i);
  if (match) {
    filter = match[1];
  } else if (query.includes('name:')) {
    filter = query.split('name:')[1].replace(/"/g, '').trim();
  }
  filter = filter.replace(/\*/g, '').trim();

  if (!filter) return [];

  const cacheKey = `search_${filter}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);

  try {
    if (!cachedSets) {
      cachedSets = await tcgdex.set.list();
    }
    
    let q = Query.create();
    let cards = [];
    
    // Check if user is searching for X/Y
    if (/^\d{1,3}\/\d{1,3}$/.test(filter)) {
      const parts = filter.split('/');
      const localId = parts[0];
      const maxCount = parseInt(parts[1], 10);
      
      const sets = await tcgdex.set.list();
      const matchingSets = sets.filter(s => s.cardCount.official === maxCount || s.cardCount.total === maxCount);
      
      const fetchedCards = await Promise.all(
        matchingSets.map(s => tcgdex.card.get(`${s.id}-${localId}`).catch(()=>null))
      );
      
      const results = fetchedCards.filter(Boolean).map(c => ({
        id: c.id,
        name: c.name,
        set: { name: 'TCGDex' },
        images: { small: c.getImageURL('high', 'webp') || (c.image ? `${c.image}/high.webp` : null) }
      }));
      
      cache.set(cacheKey, results);
      return results;
    } 
    // Check if user is searching for a card number (e.g. "142", "095")
    else if (/^\d{1,3}$/.test(filter)) {
      q = q.contains('localId', filter);
      cards = await tcgdex.card.list(q);
    } 
    else {
       // Check if they typed something like "ASC 142" or "sv06-095"
       const setNumMatch = filter.match(/^([a-zA-Z0-9\-.]+)\s+(\d+)$/);
       if (setNumMatch) {
         let prefix = setNumMatch[1].toUpperCase();
         let numPart = setNumMatch[2];
         if (PTCGL_TO_TCGDEX_MAP[prefix]) {
           prefix = PTCGL_TO_TCGDEX_MAP[prefix];
         }
         q = q.contains('id', prefix.toLowerCase()).contains('localId', numPart);
         cards = await tcgdex.card.list(q);
       } else {
         q = q.contains('name', filter);
         cards = await tcgdex.card.list(q);
         
         // EN Fallback (e.g., searching "Iono" instead of "Kissera")
         if (!cards || cards.length === 0) {
           try {
             const tcgdexEN = new TCGdex('en');
             const enCards = await tcgdexEN.card.list(Query.create().contains('name', filter));
             if (enCards && enCards.length > 0) {
               cards = enCards;
             }
           } catch(e) {}
         }
       }
    }

    // Convert TCGDex CardResume into the format our React components expect
    const results = cards.slice(0, 50).map(c => {
      const setId = c.id.split('-')[0];
      const setObj = cachedSets.find(s => s.id === setId);
      const total = setObj && setObj.cardCount ? setObj.cardCount.official : '???';
      let localId = c.localId || c.id.split('-')[1];
      // strip leading zeros if appropriate
      if (localId && localId.startsWith('0')) {
        localId = parseInt(localId, 10).toString();
      }

      return {
        id: c.id,
        setId: setId,
        localId: localId,
        totalOfficial: total,
        name: c.name, // EN fallback leaves english name here, which is fine for search results
        set: { name: setObj ? setObj.name : 'TCGDex' },
        images: {
          // TCGDex URLs are predictable: /en/ can be replaced with /pt/ for localized images
          small: c.image ? `${c.image.replace('/en/', '/pt/')}/high.webp` : null
        }
      };
    });

    cache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error('Failed to search cards via SDK:', error);
    return [];
  }
};

  export const fetchCardForDeckLine = async (ptcgoCode, number, name) => {
    if (ptcgoCode && number) {
      // Determine the exact SDK set ID
      let setId = ptcgoCode.toLowerCase();
      let localNum = number.trim();

      // SVE and MEE don't exist in TCGDex yet. Map Basic Energies natively to Crown Zenith (swsh12.5 152-159)
      if (setId === 'sve' || setId === 'mee') {
        const energyIndex = parseInt(localNum, 10);
        if (!isNaN(energyIndex) && energyIndex >= 1 && energyIndex <= 8) {
          setId = 'swsh12.5';
          localNum = (151 + energyIndex).toString();
        }
      } else if (PTCGL_TO_TCGDEX_MAP[ptcgoCode.toUpperCase()]) {
        setId = PTCGL_TO_TCGDEX_MAP[ptcgoCode.toUpperCase()];
      }
  
      const cardSdkId = `${setId}-${localNum}`;
      const cacheKey = `card_${cardSdkId}`;
      if (cache.has(cacheKey)) return cache.get(cacheKey);
  
      try {
        // TCGDex ID format is usually "setId-localId"
        let card = await tcgdex.card.get(cardSdkId);
        
        if (!card && /^\d+$/.test(localNum)) {
           // Retry with zero padding (3 digits)
           const paddedCardId = `${setId}-${localNum.padStart(3, '0')}`;
           card = await tcgdex.card.get(paddedCardId);
        }

      if (card) {
        const formattedCard = {
          id: card.id,
          name: card.name,
          images: {
            small: card.getImageURL('high', 'webp') || (card.image ? `${card.image}/high.webp` : null)
          }
        };
        cache.set(cacheKey, formattedCard);
        return formattedCard;
      }
    } catch (e) {
      // Fails silently if not found. We continue to fallback.
      console.warn(`Could not get card ${cardSdkId} directly. Falling back to name search...`);
    }
  }

  // Fallback: If no strict match, search by name using the standard search function
  if (name) {
    let searchQuery = name;
    
    // PT-BR energy translation fallback because API uses standard Portuguese energy names
    const nLow = name.toLowerCase();
    if (nLow.includes('energia')) {
      if (nLow.includes('fogo')) searchQuery = 'Energia de Fogo';
      else if (nLow.includes('água') || nLow.includes('agua')) searchQuery = 'Energia de Água';
      else if (nLow.includes('grama')) searchQuery = 'Energia de Grama';
      else if (nLow.includes('raio') || nLow.includes('elétrica')) searchQuery = 'Energia de Elétrica';
      else if (nLow.includes('psíquica') || nLow.includes('psiquica') || nLow.includes('psíquico')) searchQuery = 'Energia Psíquica';
      else if (nLow.includes('luta')) searchQuery = 'Energia de Luta';
      else if (nLow.includes('escuridão')) searchQuery = 'Energia de Escuridão';
      else if (nLow.includes('metal')) searchQuery = 'Energia de Metal';
      else searchQuery = 'Energia Básica';
    }

    const results = await searchCards(searchQuery);
    if (results && results.length > 0) {
       // Return the very first match from the list
       return results[0];
    }
  }

  return null;
};
