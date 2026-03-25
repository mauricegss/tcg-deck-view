import { useState, useEffect } from 'react';

const DECK_KEY = 'tcg-current-deck';
const SAVED_DECKS_KEY = 'tcg-saved-decks';

export function useDeck() {
  const [deck, setDeck] = useState(() => {
    try {
      const stored = localStorage.getItem(DECK_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error loading deck from local storage', e);
      return [];
    }
  });

  const [savedDecks, setSavedDecks] = useState(() => {
    try {
      const stored = localStorage.getItem(SAVED_DECKS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch(e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(DECK_KEY, JSON.stringify(deck));
  }, [deck]);

  useEffect(() => {
    localStorage.setItem(SAVED_DECKS_KEY, JSON.stringify(savedDecks));
  }, [savedDecks]);

  const importDeck = (parsedDeckLines) => {
    setDeck(parsedDeckLines);
  };

  const clearDeck = () => {
    setDeck([]);
  };

  const saveCurrentDeck = (name) => {
    if (deck.length === 0) return;
    const newSaved = [...savedDecks, { id: Date.now().toString(), name: name || 'Untitled Deck', cards: deck }];
    setSavedDecks(newSaved);
  };

  const deleteSavedDeck = (id) => {
    setSavedDecks(savedDecks.filter(d => d.id !== id));
  };

  return { deck, importDeck, clearDeck, savedDecks, saveCurrentDeck, deleteSavedDeck };
}
