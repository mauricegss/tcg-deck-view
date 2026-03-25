import { useState } from 'react';
import { Package, BookOpen, Bookmark } from 'lucide-react';
import { CollectionManager } from './components/CollectionManager';
import { DeckDashboard } from './components/DeckDashboard';
import { SavedDecks } from './components/SavedDecks';

function App() {
  const [activeTab, setActiveTab] = useState('deck');

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column' }}>
      <header className="glass-panel" style={{ margin: '16px', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            Pokémon TCG Deck Master
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '4px' }}>
            Acompanhe sua coleção. Construa lendas.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`secondary-btn ${activeTab === 'deck' ? 'primary-btn' : ''}`}
            onClick={() => setActiveTab('deck')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <BookOpen size={18} /> Montador de Decks
          </button>
          <button 
            className={`secondary-btn ${activeTab === 'saved' ? 'primary-btn' : ''}`}
            onClick={() => setActiveTab('saved')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Bookmark size={18} /> Decks Salvos
          </button>
          <button 
            className={`secondary-btn ${activeTab === 'collection' ? 'primary-btn' : ''}`}
            onClick={() => setActiveTab('collection')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
             <Package size={18} /> Minha Coleção
          </button>
        </div>
      </header>

      <main style={{ flex: 1, overflow: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'deck' && <DeckDashboard />}
        {activeTab === 'saved' && <SavedDecks onSelect={() => setActiveTab('deck')} />}
        {activeTab === 'collection' && <CollectionManager />}
      </main>
    </div>
  );
}

export default App;
