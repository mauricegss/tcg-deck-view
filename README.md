# Pokémon TCG Deck Master

Uma aplicação web moderna e rápida focada em gerenciar coleções de cartas do Pokémon TCG e auxiliar na construção de decks para jogar (especificamente com suporte ao meta brasileiro e traduções PT-BR).

## Recursos Principais 🚀

- **Integração Completa (TCGDex)**: Sistema conectado à api v2 do TCGDex que puxa cartas com extrema velocidade e converte dinamicamente em imagens brasileiras (PT-BR).
- **Importador de Deck Live**: Basta copiar sua lista de cartas do jogo oficial (Pokémon TCG Live) e colar no aplicativo. Ele reconhece automaticamente cada edição e converte no seu deck visual.
- **Coleção Inteligente**: Veja as cartas que você tem agrupadas por Sets idênticos (`SFA`, `ASC`), deduplicando cópias idênticas. Procure também por IDs de cartas diretos (ex: `142/217`).
- **Gerenciamento Descomplicado**: As Energias Básicas são tratadas como recurso infinito, então o aplicativo só acusa que "falta" cartas raras/úteis para aquele deck que você não tem na galeria.
- **Armazenamento Offline Persistente**: A aplicação salva todos os seus decks construídos e as cartas da sua coleção privada em tempo real no localStorage do seu navegador (nada fica na nuvem, máxima privacidade e velocidade).
- **Mapeamento Flexível**: Procure pela carta usando o nome oficial brasileiro, ou o seu equivalente em inglês, a pesquisa detectará e lhe trará a carta visual traduzida.

## Stack Construída 💻

- **Framework**: React 18 + Vite
- **Estilo**: Vanilla CSS (Global Variables, Dark Mode Noir)
- **Logotipo/Ícones**: `lucide-react`
- **Banco de Dados**: Nenhum (100% Client-side LocalStorage)

## Como Instalar e Rodar Localmente 🖥️

1. Clone o repositório.
2. Instale as dependências com `npm install`.
3. Rode o servidor de desenvolvimento vitrine com `npm run dev`.

## Desenvolvido com carinho para as Lendas de Pokémon TCG!
