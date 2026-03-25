import { useState, useEffect } from 'react';

const COLLECTION_KEY = 'tcg-collection';

export function useCollection() {
  const [collection, setCollection] = useState(() => {
    try {
      const stored = localStorage.getItem(COLLECTION_KEY);
      return stored ? JSON.parse(stored) : {}; // Map of id -> quantity
    } catch (e) {
      console.error('Error loading collection from local storage', e);
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection));
  }, [collection]);

  const addCard = (cardId, amount = 1) => {
    setCollection(prev => ({
      ...prev,
      [cardId]: (prev[cardId] || 0) + amount
    }));
  };

  const removeCard = (cardId, amount = 1) => {
    setCollection(prev => {
      const currentAmount = prev[cardId] || 0;
      if (currentAmount <= amount) {
        const newCol = { ...prev };
        delete newCol[cardId];
        return newCol;
      }
      return {
        ...prev,
        [cardId]: currentAmount - amount
      };
    });
  };

  const updateCardQty = (cardId, quantity) => {
    setCollection(prev => {
      if (quantity <= 0) {
        const newCol = { ...prev };
        delete newCol[cardId];
        return newCol;
      }
      return {
        ...prev,
        [cardId]: quantity
      };
    })
  }

  const getCardQuantity = (cardId) => collection[cardId] || 0;

  return { collection, addCard, removeCard, updateCardQty, getCardQuantity };
}
