import { Trash2, ArrowRightCircle } from 'lucide-react';
import { useDeck } from '../hooks/useDeck';

export function SavedDecks({ onSelect }) {
  const { savedDecks, importDeck, deleteSavedDeck } = useDeck();

  if (savedDecks.length === 0) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Você ainda não possui nenhum deck salvo.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2 style={{ fontSize: '1.25rem' }}>Decks Salvos</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
        {savedDecks.map(deckData => (
          <div key={deckData.id} className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0, fontWeight: 600 }}>{deckData.name}</h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {deckData.cards.reduce((acc, c) => acc + c.quantity, 0)} Cartas
            </div>
            
            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
              <button 
                className="primary-btn" 
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                onClick={() => {
                  importDeck(deckData.cards);
                  onSelect();
                }}
              >
                <ArrowRightCircle size={16} /> Carregar Deck
              </button>
              <button 
                className="secondary-btn" 
                style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '8px' }}
                onClick={() => deleteSavedDeck(deckData.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
