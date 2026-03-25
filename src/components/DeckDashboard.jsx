import { useState, useEffect } from 'react';
import { ClipboardPaste, AlertCircle, CheckCircle2, Save, Plus, Minus } from 'lucide-react';
import { useDeck } from '../hooks/useDeck';
import { useCollection } from '../hooks/useCollection';
import { parseDecklist } from '../utils/deckParser';
import { fetchCardForDeckLine } from '../api/pokemonTcg';

export function DeckDashboard() {
  const { deck, importDeck, clearDeck, saveCurrentDeck } = useDeck();
  const { getCardQuantity, addCard, removeCard } = useCollection();
  const [importText, setImportText] = useState('');
  const [deckName, setDeckName] = useState('');
  const [resolvedCards, setResolvedCards] = useState([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    if (!deck || deck.length === 0) {
      setResolvedCards([]);
      return;
    }
    
    let isMounted = true;
    const fetchDeckData = async () => {
      setLoading(true);
      const resolvePromises = deck.map(async (line) => {
        const apiCard = await fetchCardForDeckLine(line.ptcgoCode, line.number, line.name);
        
        let equivalents = [];
        if (apiCard) {
            // Import searchCards dynamically or ensure it's available
            const { searchCards } = await import('../api/pokemonTcg');
            equivalents = await searchCards(apiCard.name);
        }
        
        return {
          ...line,
          apiData: apiCard,
          equivalents
        };
      });
      
      const results = await Promise.all(resolvePromises);
      if (isMounted) {
        setResolvedCards(results);
        setLoading(false);
      }
    };
    
    fetchDeckData();
    return () => { isMounted = false; };
  }, [deck]);

  const handleImport = () => {
    if (!importText.trim()) return;
    const parsed = parseDecklist(importText);
    importDeck(parsed);
    setImportText('');
  };

  const getGroupedQuantity = (cardLine) => {
    if (!cardLine.apiData) return 0;
    
    // Basic energies are considered infinite
    const nLow = cardLine.apiData.name.toLowerCase();
    if (nLow.includes('energia') && (nLow.includes('fogo') || nLow.includes('água') || nLow.includes('agua') || nLow.includes('grama') || nLow.includes('raio') || nLow.includes('elétrica') || nLow.includes('psíquica') || nLow.includes('psiquico') || nLow.includes('luta') || nLow.includes('escuridão') || nLow.includes('metal') || nLow.includes('básica') || nLow.includes('basica'))) {
      return 999;
    }

    if (cardLine.equivalents && cardLine.equivalents.length > 0) {
      return cardLine.equivalents.reduce((sum, eq) => sum + getCardQuantity(eq.id), 0);
    }
    return getCardQuantity(cardLine.apiData.id);
  };

  const missingCardsTotal = resolvedCards.reduce((acc, card) => {
    const haveQty = getGroupedQuantity(card);
    const missing = Math.max(0, card.quantity - haveQty);
    return acc + missing;
  }, 0);

  if (deck.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', maxWidth: '600px', margin: '0 auto', gap: '24px' }}>
        <div className="glass-panel" style={{ padding: '32px', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '8px' }}>Importar Deck do PTCG Live</h2>
          <textarea 
            className="input-field" 
            style={{ minHeight: '300px', resize: 'vertical', fontFamily: 'monospace' }}
            placeholder="Cole sua lista exportada do jogo aqui..."
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <button className="primary-btn" onClick={handleImport} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <ClipboardPaste size={18} /> Importar Deck
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>Visão Geral do Deck</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: missingCardsTotal > 0 ? 'var(--warning)' : 'var(--success)' }}>
            {missingCardsTotal > 0 ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span style={{ fontWeight: 500 }}>
              {missingCardsTotal > 0 ? `Faltam ${missingCardsTotal} cartas para concluir o deck` : 'Você tem todas as cartas para montar este deck!'}
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input 
            type="text" 
            className="input-field" 
            placeholder="Nome do Deck" 
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
            style={{ width: '200px' }}
          />
          <button 
            className="primary-btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={() => {
              saveCurrentDeck(deckName);
              setDeckName('');
              alert('Deck salvo na aba de Decks Salvos!');
            }}
          >
            <Save size={16} /> Salvar
          </button>
          <button className="secondary-btn" onClick={clearDeck}>
            Limpar Editor
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
          Carregando cartas da base de dados...
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px', paddingBottom: '32px' }}>
            {resolvedCards.map((cardLine, idx) => {
              const apiData = cardLine.apiData;
              const cardId = apiData?.id;
              const haveQty = getGroupedQuantity(cardLine);
              const missing = Math.max(0, cardLine.quantity - haveQty);
              
              return (
                <div key={idx} className="glass-panel" style={{ 
                  padding: '12px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px',
                  border: missing > 0 ? '1px solid var(--danger)' : '1px solid var(--border-color)',
                  position: 'relative',
                  overflow: 'hidden'
                 }}>
                  {missing > 0 && (
                    <div style={{ 
                      position: 'absolute', top: 0, left: 0, width: '100%', 
                      background: 'var(--danger)', color: 'white', textAlign: 'center', 
                      fontSize: '0.75rem', fontWeight: 'bold', padding: '4px', zIndex: 10 
                    }}>
                      FALTAM: {missing}
                    </div>
                  )}

                  <div style={{ position: 'relative', marginTop: missing > 0 ? '16px' : '0' }}>
                    {apiData ? (
                      <img src={apiData.images.small} alt={cardLine.name} style={{ width: '100%', borderRadius: '6px', opacity: missing > 0 ? 0.6 : 1 }} />
                    ) : (
                      <div style={{ width: '100%', aspectRatio: '63/88', background: 'var(--bg-secondary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Imagem não encontrada<br/>{cardLine.name}
                      </div>
                    )}
                    <div style={{ position: 'absolute', bottom: '-10px', right: '-10px', background: 'var(--bg-surface)', border: '2px solid var(--border-light)', color: 'var(--text-primary)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.1rem', boxShadow: 'var(--shadow-sm)' }}>
                      x{cardLine.quantity}
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '12px', textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cardLine.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tenho: {haveQty}</div>
                    
                    <div style={{ marginTop: 'auto', display: 'flex', gap: '4px', justifyContent: 'center', paddingTop: '8px' }}>
                      {haveQty > 0 && apiData && (
                        <button 
                          className="secondary-btn" 
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '6px', fontSize: '0.75rem' }}
                          onClick={() => {
                            if (getCardQuantity(cardId) > 0) {
                               removeCard(cardId);
                            } else if (cardLine.equivalents && cardLine.equivalents.length > 0) {
                               const ownedEq = cardLine.equivalents.find(eq => getCardQuantity(eq.id) > 0);
                               if (ownedEq) removeCard(ownedEq.id);
                            }
                          }}
                        >
                          <Minus size={14} /> Excluir
                        </button>
                      )}
                      
                      {apiData && (
                        <button 
                          className="secondary-btn" 
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '6px 12px', fontSize: '0.75rem', flex: 1 }}
                          onClick={() => addCard(cardId)}
                        >
                          <Plus size={14} /> Adicionar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
