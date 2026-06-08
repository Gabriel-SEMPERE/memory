import { useState, useEffect } from 'react';
import Card from "./assets/components/Card.jsx";
import Button from "./assets/components/Button.jsx";

// Liste des icônes pour les cartes
const iconNames = ['cpu', 'LockKeyhole', 'signal', 'database', 'plug', 'gamepad', 'battery', 'terminal'];

function App() { 

  // état des cartes tableau
  const [cards, setCards] = useState(() => {
    const saved = localStorage.getItem('memory_cards');
    return saved ? JSON.parse(saved) : [];
  });

  // Nombre tours
  const [turns, setTurns] = useState(() => {
    const saved = localStorage.getItem('memory_turns');
    return saved ? parseInt(saved) : 0;
  });

  // Timer
  const [timer, setTimer] = useState(() => {
    const saved = localStorage.getItem('memory_timer');
    return saved ? parseInt(saved) : 0;
  });

  // partie commencer ?
  const [gameStarted, setGameStarted] = useState(() => {
    const saved = localStorage.getItem('memory_started');
    return saved === 'true';
  });

  // meilleur temps
  const [bestTime, setBestTime] = useState(() => {
    return localStorage.getItem('memory_best_time') || "--:--";
  });

  // meilleur nbr de tour
  const [bestTurns, setBestTurns] = useState(() => {
    return localStorage.getItem('memory_best_turns') || "---";
  });

  // Ouvre popup
  const [isModalOpen, setIsModalOpen] = useState(false);

  // logique de selection
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [disabled, setDisabled] = useState(false);

  // Démarrage de la partie
  const initGame = () => {
    // Double les icônes, mélange le tableau et ajoute un ID unique à chaque carte
    const shuffledCards = [...iconNames, ...iconNames]  
      .sort(() => Math.random() - 0.5)
      .map((icon) => ({ 
        icon, 
        id: Math.random(), 
        matched: false 
      }));

    setChoiceOne(null); // reset 1
    setChoiceTwo(null); // reset 2

    setCards(shuffledCards); // on met les carte

    // met tout à zéro
    setTurns(0); 
    setTimer(0);  

    setGameStarted(false); 

    // reset sauvegarde
    localStorage.removeItem('memory_cards');
    localStorage.removeItem('memory_turns');
    localStorage.removeItem('memory_timer');
    localStorage.removeItem('memory_started');
  };

  // Gestion du clic sur une carte
  const handleChoice = (card) => {
    if (!gameStarted) setGameStarted(true); // démarre le chrono si partie commencer
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card); // Si choix 1 existe on remplit le choix 2
  };

  // formate seconde en minute seconde
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Sauvegarde dans le local storage quand changement
  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem('memory_cards', JSON.stringify(cards));

      localStorage.setItem('memory_turns', turns.toString());

      localStorage.setItem('memory_timer', timer.toString());

      localStorage.setItem('memory_started', gameStarted.toString());
    }
  }, [cards, turns, timer, gameStarted]);

  // comparaison deux cartes
  useEffect(() => {
    if (choiceOne && choiceTwo) {
  
      setDisabled(true); // bloque les clics
      if (choiceOne.icon === choiceTwo.icon) { // si pareil
        setCards(prev => prev.map(card =>
          card.icon === choiceOne.icon ? { ...card, matched: true } : card
        ));
        resetTurn(); // on les laisse
      } else {
        setTimeout(() => resetTurn(), 1000); // on laisse une seconde visible
      }
    }
  }, [choiceOne, choiceTwo]);

  // Gestion du chrono
  useEffect(() => {
    let interval = null;
    // incrémente si partie commencée
    if (gameStarted && cards.some(c => !c.matched)) {
      interval = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval); 
  }, [gameStarted, cards]);

  // victoire
  useEffect(() => {
    // Si toutes les cartes sont trouvées
    if (cards.length > 0 && cards.every(card => card.matched)) {

      const currentBestTurns = localStorage.getItem('memory_best_turns');

      // Change record des tours si moins de tour
      if (!currentBestTurns || turns < parseInt(currentBestTurns)) {
        localStorage.setItem('memory_best_turns', turns.toString());
        setBestTurns(turns.toString());
      }

      const currentBestTime = localStorage.getItem('memory_best_time_raw');

      // change meilleur temps si existe pas ou meilleur
      if (!currentBestTime || timer < parseInt(currentBestTime)) {
        localStorage.setItem('memory_best_time_raw', timer.toString());
        const formatted = formatTime(timer);
        localStorage.setItem('memory_best_time', formatted);
        setBestTime(formatted);
      }
    }
  }, [cards]);

  // Reset le tour actuel et augmente le tour
  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prev => prev + 1);
    setDisabled(false); // réactive les clics
  };

  // Vérifie si la partie est gagnée pour l'affichage
  const isWin = cards.length > 0 && cards.every(card => card.matched);


  return (
    <div className="bg-[#0b0b0d] text-white min-h-screen flex flex-col p-4 sm:p-8 font-mono">
      <header className="flex justify-between items-center w-full max-w-4xl mx-auto mb-4">
        <div className="text-[#e2a4ff] font-bold tracking-widest animate-pulse text-sm sm:text-base">Memory_Pixel</div>
        <div className="flex gap-4 sm:gap-8 text-xs sm:text-sm">
          <div>Tours <span className="text-cyan-400 ml-1 sm:ml-2">{turns.toString().padStart(3, '0')}</span></div>
          <div>Temps <span className="text-cyan-400 ml-1 sm:ml-2">{formatTime(timer)}</span></div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center gap-6 sm:gap-8">
        {isWin && (
          <div className="text-[#e2a4ff] text-xl sm:text-2xl font-bold animate-bounce text-center">
            Tu as gagné !
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 sm:gap-4 p-3 sm:p-6 border border-[#1a1a1f] rounded-2xl bg-black/20 relative">
          {cards.map(card => (
            <Card
              key={card.id} 
              card={card}
              handleChoice={handleChoice}
              flipped={card === choiceOne || card === choiceTwo || card.matched}
              disabled={disabled}
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-[420px]">
          <Button onClick={initGame}>Recommencer</Button>
          <Button onClick={() => setIsModalOpen(true)} variant="secondary">Records</Button>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#141417] border-2 border-[#e2a4ff] rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-[0_0_30px_rgba(226,164,255,0.2)]">
            <h2 className="text-[#e2a4ff] text-xl font-bold mb-6 tracking-widest text-center underline underline-offset-8">TOP_SCORES</h2>

            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-[#222227] pb-2">
                <span className="text-gray-400 text-sm">MEILLEUR TEMPS</span>
                <span className="text-cyan-400 font-bold">{bestTime}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#222227] pb-2">
                <span className="text-gray-400 text-sm">MOINS DE TOURS</span>
                <span className="text-cyan-400 font-bold">{bestTurns}</span>
              </div>
            </div>

            <button
              onClick={() => setIsModalOpen(false)} // ferme
              className="mt-8 w-full py-2 bg-[#222227] hover:bg-[#2a2a30] text-[#e2a4ff] border border-[#e2a4ff]/30 rounded-lg font-bold transition-colors"
            >
              FERMER
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;