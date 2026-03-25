import { useState } from 'react';
import { Search, Plus, Minus } from 'lucide-react';
import { useCollection } from '../hooks/useCollection';
import { searchCards, TCGDEX_TO_PTCGL_MAP } from '../api/pokemonTcg';

export function CollectionManager() {
  const { collection, addCard, removeCard, getCardQuantity } = useCollection();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const data = await searchCards(`name:"*${query.trim()}*"`);
    setResults(data || []);
    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Pesquisar cartas para adicionar</h2>
        <button 
          className="secondary-btn" 
          style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '6px 12px', fontSize: '0.85rem' }}
          onClick={() => {
            if(window.confirm('Tem certeza que deseja apagar toda a sua coleção? Esta ação não pode ser desfeita.')) {
              localStorage.removeItem('tcg-collection');
              window.location.reload();
            }
          }}
        >
          Resetar Coleção
        </button>
      </div>
      <div className="glass-panel" style={{ padding: '24px', marginTop: '-8px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="input-field" 
              style={{ paddingLeft: '40px' }}
              placeholder="ex: Charizard, Kissera, Bola de Ninho, 142/217..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Pesquisando...' : 'Pesquisar'}
          </button>
        </form>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
        {results.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
            {results.reduce((acc, current) => {
              const existing = acc.find(item => item.name === current.name);
              
              const ptcgoList = TCGDEX_TO_PTCGL_MAP[current.setId];
              const displaySet = ptcgoList ? ptcgoList[0] : current.setId.toUpperCase();
              const variantStr = `${current.localId}/${current.totalOfficial}`;

              if (!existing) {
                current.variantsBySet = { [displaySet]: [variantStr] };
                acc.push(current);
              } else {
                if (!existing.variantsBySet[displaySet]) {
                   existing.variantsBySet[displaySet] = [];
                }
                if (!existing.variantsBySet[displaySet].includes(variantStr)) {
                   existing.variantsBySet[displaySet].push(variantStr);
                }
              }
              return acc;
            }, []).map(card => {
              const qty = getCardQuantity(card.id);

              return (
                <div key={card.id} className="glass-panel" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px', transition: 'all var(--transition-normal)' }}>
                  <img 
                    src={card.images.small} 
                    alt={card.name} 
                    loading="lazy"
                    style={{ width: '100%', borderRadius: '8px', objectFit: 'contain' }} 
                  />
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{card.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {Object.entries(card.variantsBySet).map(([set, variants]) => (
                        <div key={set}>
                          <strong style={{ opacity: 0.8 }}>{set}:</strong> {variants.join(' - ')}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginTop: 'auto' }}>
                    <button 
                      className="secondary-btn" 
                      style={{ padding: '6px' }}
                      onClick={() => removeCard(card.id)}
                      disabled={qty === 0}
                    >
                      <Minus size={16} />
                    </button>
                    <span style={{ fontWeight: 'bold', fontSize: '1.2rem', minWidth: '24px', textAlign: 'center' }}>
                      {qty}
                    </span>
                    <button 
                      className="primary-btn" 
                      style={{ padding: '6px' }}
                      onClick={() => addCard(card.id)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            {loading ? 'Buscando registros na Pokédex...' : 'Suas cartas pesquisadas aparecerão aqui.'}
          </div>
        )}
      </div>
    </div>
  );
}
