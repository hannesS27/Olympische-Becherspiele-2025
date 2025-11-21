"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Medal, ChevronRight, ChevronLeft, Play, Pause, RotateCcw, Timer as TimerIcon, Settings, Crown, Volume2, VolumeX, AlertTriangle, Users, Link, CheckCircle, ArrowRight, Hammer, Move, Trash2, Zap, Info } from 'lucide-react';

// --- AUDIO URLs ---
const MUSIC_CHAOS = "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=sneaky-snitch-style.mp3";
const MUSIC_EPIC = "https://cdn.pixabay.com/download/audio/2021/11/25/audio_916a918ac4.mp3?filename=action-rhythm.mp3";
const MUSIC_TENSION = "https://cdn.pixabay.com/download/audio/2022/03/22/audio_d1718ab41b.mp3?filename=tension.mp3";

// FINALE HUPE (Air Horn) - Laut und deutlich
const SOUND_HORN = "https://cdn.pixabay.com/download/audio/2021/08/04/audio_0625c1539c.mp3?filename=air-horn-6466.mp3";
const SOUND_TICK = "https://cdn.pixabay.com/download/audio/2022/03/24/audio_0da655e053.mp3?filename=clock-ticking-sound-effect.mp3";

// --- TEAMS ---
const INITIAL_TEAMS = [
  { id: 1, name: "Team ROT", score: 0, color: "bg-red-600", border: "border-red-500", text: "text-red-400" },
  { id: 2, name: "Team BLAU", score: 0, color: "bg-blue-600", border: "border-blue-500", text: "text-blue-400" },
  { id: 3, name: "Team GRÜN", score: 0, color: "bg-green-600", border: "border-green-500", text: "text-green-400" },
  { id: 4, name: "Team GELB", score: 0, color: "bg-yellow-500", border: "border-yellow-400", text: "text-yellow-400" }
];

// --- SPIEL DATEN (8 Spiele) ---
const GAMES_DATA = [
  {
    title: "1. Die Becher-Wende-Schlacht",
    type: "Action / Chaos",
    mode: "countdown",
    defaultTime: 90,
    music: MUSIC_CHAOS,
    alliance: true, 
    allianceGroups: [[0, 3], [1, 2]], // Rot+Gelb vs Blau+Grün
    explanation: {
      goal: "Sorgt dafür, dass am Ende mehr Becher in eurer Ziel-Position liegen.",
      setup: "Alle 1000 Becher werden wild im gesamten Raum verstreut.",
      teams: "Allianz-Kampf! Rot & Gelb arbeiten zusammen gegen Blau & Grün.",
      rules: [
        "Rot & Gelb drehen Becher mit der Öffnung nach OBEN.",
        "Blau & Grün drehen Becher mit der Öffnung nach UNTEN.",
        "Ihr dürft Becher nur umdrehen, nicht stapeln oder wegwerfen.",
        "Bei der Hupe: SOFORT Hände hoch! Wer weitermacht, verliert Punkte."
      ]
    },
    pointsInfo: "Das Sieger-Team (meiste Becher) erhält 50 Punkte pro Gruppe. Verlierer: 10 Punkte.",
    transition: "Alle Becher einsammeln und auf 4 Tische verteilen (pyramidenförmig)."
  },
  {
    title: "2. Pyramiden-Staffel",
    type: "Schnelligkeit",
    mode: "stopwatch",
    music: MUSIC_CHAOS,
    alliance: false,
    explanation: {
      goal: "Das schnellste Team gewinnt. Jeder Spieler muss einmal laufen.",
      setup: "Pro Team ein Tisch mit 6 Bechern in ca. 10m Entfernung.",
      teams: "Klassischer Wettkampf: Jedes Team läuft für sich alleine.",
      rules: [
        "1. Hinrennen zum Tisch.",
        "2. Pyramide bauen (3 unten, 2 mitte, 1 oben).",
        "3. Pyramide wieder komplett abbauen (ineinander stapeln).",
        "4. Zurückrennen und den nächsten Spieler abklatschen."
      ]
    },
    pointsInfo: "1. Platz: 40 Pkt | 2. Platz: 30 Pkt | 3. Platz: 20 Pkt | 4. Platz: 10 Pkt",
    transition: "Jedes Team bekommt einen riesigen Haufen Becher (ca. 200 pro Team) auf den Boden."
  },
  {
    title: "3. Der Turm zu Babel",
    type: "Konstruktion",
    mode: "countdown",
    defaultTime: 300, // 5 Min
    music: MUSIC_EPIC,
    alliance: false,
    explanation: {
      goal: "Baut den höchsten Turm, der von alleine stehen bleibt.",
      setup: "Jedes Team hat einen eigenen Bauplatz und hunderte Becher.",
      teams: "Teamarbeit ist gefragt! Baut ruhig und stabil.",
      rules: [
        "Ihr habt genau 5 Minuten Zeit.",
        "Ihr dürft Hocker oder Stühle nutzen, um höher zu kommen (Vorsicht!).",
        "WICHTIG: Der Turm muss nach der Hupe 10 Sekunden frei stehen.",
        "Fällt er um, zählt nur der Teil, der noch steht."
      ]
    },
    pointsInfo: "Höchster Turm: 50 Pkt | Zweiter: 30 Pkt | Dritter: 20 Pkt | Vierter: 10 Pkt",
    transition: "Alle Becher vorsichtig abbauen. Boden freimachen für das Minenfeld."
  },
  {
    title: "4. Das Minenfeld",
    type: "Vertrauen",
    mode: "stopwatch",
    music: MUSIC_TENSION,
    alliance: false,
    explanation: {
      goal: "Lotst euren blinden Läufer sicher durch den Parcours.",
      setup: "Hunderte Becher stehen verteilt am Boden (Lücken lassen!).",
      teams: "Ein Läufer (Augen verbunden). Der Rest steht am Rand und ruft.",
      rules: [
        "Der Läufer sieht nichts und darf nicht tasten.",
        "Das Team darf den Läufer NICHT berühren, nur rufen (Links, Rechts, Stopp!).",
        "Jeder umgestoßene Becher gibt 5 Sekunden Strafzeit.",
        "Die Zeit stoppt, wenn der Läufer im Ziel ist."
      ]
    },
    pointsInfo: "Schnellste Zeit (inkl. Strafen) gewinnt. 40/30/20/10 Punkte.",
    transition: "Raum in zwei Hälften teilen. Besenstiele oder Pappen bereitlegen."
  },
  {
    title: "5. Becher-Pong-Staffel",
    type: "Geschicklichkeit",
    mode: "stopwatch",
    music: MUSIC_CHAOS,
    alliance: false,
    explanation: {
      goal: "Werft den Ball in den Becher. Jeder muss einmal treffen!",
      setup: "Ein Becher steht auf dem Tisch. Das Team steht 3m entfernt.",
      teams: "Jedes Team für sich. Schusslinie markieren!",
      rules: [
        "Der erste Spieler wirft. Trifft er? -> Becher holen, Ball holen, abklatschen.",
        "Trifft er nicht? -> Ball holen, zurück zur Linie, nochmal werfen.",
        "Erst wenn der Ball im Becher bleibt, darf der Nächste werfen.",
        "Gewonnen hat das Team, bei dem alle einmal getroffen haben."
      ]
    },
    pointsInfo: "1. Platz: 40 Pkt | 2. Platz: 30 Pkt | 3. Platz: 20 Pkt | 4. Platz: 10 Pkt",
    transition: "Tische weg! Boden frei. Jedes Team bekommt ca. 200 Becher."
  },
  {
    title: "6. Die Chinesische Mauer",
    type: "Konstruktion",
    mode: "countdown",
    defaultTime: 300, // 5 Min
    music: MUSIC_EPIC,
    alliance: false,
    explanation: {
      goal: "Baut die LÄNGSTE zusammenhängende Mauer.",
      setup: "Jedes Team hat seinen Sektor und viele Becher.",
      teams: "Baut taktisch: Lang, aber stabil!",
      rules: [
        "Die Mauer muss mindestens 2 Becher hoch sein (nicht nur eine Reihe am Boden!).",
        "Sie muss zusammenhängend sein (keine Lücken).",
        "Nach 5 Minuten wird gemessen (Schritte oder Meter).",
        "Eingestürzte Teile zählen nicht."
      ]
    },
    pointsInfo: "Längste Mauer: 50 Pkt | Zweite: 30 Pkt | Dritte: 20 Pkt | Vierte: 10 Pkt",
    transition: "Alle Becher an die Mittellinie. Zwei Felder markieren (Besen/Seil)."
  },
  {
    title: "7. Becher-Hockey",
    type: "Action",
    mode: "countdown",
    defaultTime: 120,
    music: MUSIC_EPIC,
    alliance: true,
    allianceGroups: [[0, 1], [2, 3]], // Rot+Blau vs Grün+Gelb
    explanation: {
      goal: "Schießt den Puck (einen Becher) in das gegnerische Tor.",
      setup: "Zwei Tore markieren. Ein einzelner Becher ist der Puck.",
      teams: "Neue Allianz! Rot & Blau gegen Grün & Gelb.",
      rules: [
        "Gespielt wird nur mit den Schlägern (Pappe/Besen).",
        "Keine Füße! Keine Hände!",
        "Es darf immer nur ein Spieler pro Team an den Puck (kein Rudel!).",
        "Jedes Tor zählt als 1 Treffer."
      ]
    },
    pointsInfo: "Sieger-Allianz: 30 Punkte pro Team. Bei Unentschieden: 15 Punkte.",
    transition: "Alles für das Finale vorbereiten: Raum halbieren, Becher gerecht verteilen."
  },
  {
    title: "8. Finale: Alles muss weg!",
    type: "Totales Chaos",
    mode: "countdown",
    defaultTime: 120,
    music: MUSIC_CHAOS,
    alliance: true,
    allianceGroups: [[0, 2], [1, 3]], // Rot+Grün vs Blau+Gelb
    explanation: {
      goal: "Werft alle Becher aus eurem Feld zum Gegner hinüber.",
      setup: "Das Feld ist halbiert. Alle Becher sind gerecht verteilt.",
      teams: "Letzte Chance! Rot & Grün gegen Blau & Gelb.",
      rules: [
        "Werft die Becher so schnell wie möglich über die Mittellinie.",
        "Werft nicht gezielt auf Köpfe oder Gesichter.",
        "Bei der Hupe: Sofort aufhören! Jeder Becher in eurem Feld ist ein Minuspunkt.",
        "Das Feld mit den wenigsten Bechern gewinnt."
      ]
    },
    pointsInfo: "Sieger-Allianz (saubereres Feld): 60 Punkte! Verlierer: 20 Punkte.",
    transition: "Siegerehrung vorbereiten!"
  }
];

// --- STYLES ---
const GOLD_TEXT_CLASS = "text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-100 to-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.3)]";

// --- KOMPONENTEN ---

const OlympicRings = () => (
  <div className="flex gap-4 justify-center mb-12 scale-125">
    <div className="w-20 h-20 rounded-full border-8 border-blue-500 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.5)]"></div>
    <div className="w-20 h-20 rounded-full border-8 border-yellow-500 -ml-8 mt-8 animate-pulse delay-75 shadow-[0_0_15px_rgba(234,179,8,0.5)]"></div>
    <div className="w-20 h-20 rounded-full border-8 border-white -ml-8 animate-pulse delay-100 shadow-[0_0_15px_rgba(255,255,255,0.5)]"></div>
    <div className="w-20 h-20 rounded-full border-8 border-green-500 -ml-8 mt-8 animate-pulse delay-150 shadow-[0_0_15px_rgba(34,197,94,0.5)]"></div>
    <div className="w-20 h-20 rounded-full border-8 border-red-500 -ml-8 animate-pulse delay-200 shadow-[0_0_15px_rgba(239,68,68,0.5)]"></div>
  </div>
);

interface GameTimerProps {
  initialMode: 'countdown' | 'stopwatch';
  initialTime: number;
  musicUrl: string;
  onFinish?: () => void;
  audioEnabled: boolean;
}

const GameTimer = ({ initialMode, initialTime, musicUrl, onFinish, audioEnabled }: GameTimerProps) => {
  const [time, setTime] = useState(initialMode === 'countdown' ? initialTime : 0);
  const [isRunning, setIsRunning] = useState(false);
  const [showFinish, setShowFinish] = useState(false);
  const [mode, setMode] = useState(initialMode);
  
  // Audio Refs
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const hornRef = useRef<HTMLAudioElement | null>(null);
  const tickRef = useRef<HTMLAudioElement | null>(null);

  // Reset timer when initial values change
  useEffect(() => {
    setMode(initialMode);
    setTime(initialMode === 'countdown' ? initialTime : 0);
    setIsRunning(false);
    setShowFinish(false);
    // Stop all audio when resetting
    if(musicRef.current) {
      musicRef.current.pause();
      musicRef.current.currentTime = 0;
    }
    if(tickRef.current) {
      tickRef.current.pause();
      tickRef.current.currentTime = 0;
    }
  }, [initialMode, initialTime]);

  useEffect(() => {
    // Cleanup previous audio
    if(musicRef.current) {
      musicRef.current.pause();
      musicRef.current = null;
    }
    if(hornRef.current) {
      hornRef.current.pause();
      hornRef.current = null;
    }
    if(tickRef.current) {
      tickRef.current.pause();
      tickRef.current = null;
    }

    const music = new Audio(musicUrl);
    music.loop = true;
    music.volume = 0.5;
    musicRef.current = music;
    
    const horn = new Audio(SOUND_HORN);
    horn.volume = 1.0;
    hornRef.current = horn;
    
    const tick = new Audio(SOUND_TICK);
    tick.volume = 0.8;
    tickRef.current = tick;

    return () => {
      if(musicRef.current) {
        musicRef.current.pause();
        musicRef.current.src = '';
        musicRef.current = null;
      }
      if(hornRef.current) {
        hornRef.current.pause();
        hornRef.current.src = '';
        hornRef.current = null;
      }
      if(tickRef.current) {
        tickRef.current.pause();
        tickRef.current.src = '';
        tickRef.current = null;
      }
    };
  }, [musicUrl]);

  useEffect(() => {
    if(!audioEnabled || !musicRef.current) return;

    if (isRunning) {
      musicRef.current.play().catch(e => console.log("Autoplay blocked", e));
    } else {
      musicRef.current.pause();
    }
  }, [isRunning, audioEnabled]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    
    const triggerFinish = () => {
      setShowFinish(true);
      setIsRunning(false);
      if (audioEnabled) {
          if(musicRef.current) musicRef.current.pause();
          if(hornRef.current) {
              hornRef.current.currentTime = 0;
              hornRef.current.play().catch((e: Error) => console.error("Horn failed", e));
          }
      }
      if (onFinish) {
        onFinish();
      }
      
      // Nach 5 Sekunden automatisch ausblenden
      setTimeout(() => {
          setShowFinish(false);
      }, 5000);
    };

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prev: number) => {
          if (mode === 'countdown') {
            if (prev <= 11 && prev > 1 && audioEnabled && tickRef.current) {
                tickRef.current.currentTime = 0;
                tickRef.current.play().catch(() => {});
            }
            if (prev <= 1) {
              // TIME IS UP
              setIsRunning(false);
              triggerFinish();
              return 0;
            }
            return prev - 1;
          } else {
            return prev + 1;
          }
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, audioEnabled, onFinish]);


  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative w-full max-w-xl mx-auto">
      {/* OVERLAY - Erscheint für 5 Sekunden */}
      {showFinish && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-red-600/90 animate-fadeIn">
            <div className="text-center border-8 border-white p-8 sm:p-16 rounded-3xl rotate-3 transform shadow-[0_0_100px_rgba(0,0,0,0.8)] bg-black backdrop-blur-xl animate-bounceIn">
                <h2 className="text-6xl sm:text-[10rem] font-black text-white uppercase tracking-widest drop-shadow-lg leading-none">STOPP!</h2>
                <div className="bg-red-600 text-white font-bold text-3xl sm:text-6xl uppercase px-6 sm:px-8 py-3 sm:py-4 inline-block mt-6 sm:mt-8 rotate-[-3deg] shadow-lg animate-pulse">
                    HÄNDE WEG!
                </div>
            </div>
        </div>
      )}

      <div className="flex flex-col items-center bg-gray-800/90 backdrop-blur p-6 sm:p-8 rounded-3xl border-2 border-gray-600 shadow-2xl w-full">
        <div className="text-gray-400 mb-4 text-sm sm:text-base font-mono uppercase tracking-widest flex items-center gap-2">
            <TimerIcon size={20} /> {mode === 'countdown' ? 'Restzeit' : 'Laufzeit'}
        </div>
        <div className={`text-6xl sm:text-8xl md:text-9xl font-black font-mono mb-6 sm:mb-8 tabular-nums tracking-tighter text-center w-full
          ${mode === 'countdown' && time <= 10 && time > 0 ? 'text-red-500 animate-pulse' : 'text-white'}
          transition-colors duration-300
        `}>
          {formatTime(time)}
        </div>

        <div className="flex items-center gap-4 sm:gap-6 w-full justify-center">
          <button 
            onClick={() => { setIsRunning(!isRunning); }}
            type="button"
            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-lg
              ${isRunning ? 'bg-yellow-500 text-black hover:bg-yellow-400' : 'bg-green-600 text-white hover:bg-green-500'}
            `}
            title={isRunning ? 'Pausieren' : 'Starten'}
          >
            {isRunning ? <Pause size={40} className="sm:w-12 sm:h-12" fill="currentColor" /> : <Play size={40} className="sm:w-12 sm:h-12 ml-1" fill="currentColor" />}
          </button>
          
          <button 
            onClick={() => { 
              setIsRunning(false); 
              setShowFinish(false); 
              setTime(mode === 'countdown' ? initialTime : 0); 
              if(musicRef.current) { 
                musicRef.current.pause(); 
                musicRef.current.currentTime = 0;
              }
              if(tickRef.current) {
                tickRef.current.pause();
                tickRef.current.currentTime = 0;
              }
            }}
            type="button"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 flex items-center justify-center transition-colors active:scale-95"
            title="Zurücksetzen"
          >
            <RotateCcw size={20} className="sm:w-6 sm:h-6" />
          </button>
        </div>
        
        {mode === 'countdown' && !isRunning && (
            <div className="flex gap-2 mt-6 flex-wrap justify-center w-full">
                <button 
                    onClick={() => setTime((t: number) => Math.max(0, t-10))} 
                    type="button"
                    className="px-3 sm:px-4 py-2 bg-gray-900 rounded text-sm sm:text-base text-gray-400 hover:text-white transition-colors active:scale-95"
                    title="10 Sekunden abziehen"
                >
                    -10s
                </button>
                <button 
                    onClick={() => setTime((t: number) => t+10)} 
                    type="button"
                    className="px-3 sm:px-4 py-2 bg-gray-900 rounded text-sm sm:text-base text-gray-400 hover:text-white transition-colors active:scale-95"
                    title="10 Sekunden hinzufügen"
                >
                    +10s
                </button>
                <button 
                    onClick={() => setTime((t: number) => t+60)} 
                    type="button"
                    className="px-3 sm:px-4 py-2 bg-gray-900 rounded text-sm sm:text-base text-gray-400 hover:text-white transition-colors active:scale-95"
                    title="1 Minute hinzufügen"
                >
                    +1m
                </button>
            </div>
        )}
      </div>
      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); opacity: 1; }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-bounceIn { animation: bounceIn 0.5s cubic-bezier(0.215, 0.610, 0.355, 1.000) both; }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [view, setView] = useState('intro'); 
  const [gameIndex, setGameIndex] = useState(0);
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const currentGame = GAMES_DATA[gameIndex];

  const updateScore = (teamIndices: number[], delta: number) => {
    setTeams(prev => prev.map((team, index) => 
      teamIndices.includes(index) ? { ...team, score: Math.max(0, team.score + delta) } : team
    ));
  };

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  const startApp = () => {
      setAudioEnabled(true); 
      setView('intro_rules');
  };

  const nextStep = () => {
      if(view === 'intro_rules') setView('scoreboard');
      else if (view === 'scoreboard') setView('explanation');
      else if (view === 'explanation') setView('game');
      else if (view === 'game') setView('transition');
      else if (view === 'transition') {
          if(gameIndex < GAMES_DATA.length - 1) {
              setGameIndex(i => i+1);
              setView('scoreboard');
          } else {
              setView('podium');
          }
      }
  };

  // --- VIEWS ---

  const IntroView = () => (
    <div 
      onClick={startApp}
      className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-fadeIn p-4 cursor-pointer group bg-gradient-to-br from-gray-900 via-black to-blue-950"
    >
      <div className="scale-110 transition-transform duration-1000 group-hover:scale-125">
         <OlympicRings />
      </div>
      
      <div className="space-y-4">
        <h1 className={`text-5xl md:text-8xl font-black uppercase tracking-widest mb-6 ${GOLD_TEXT_CLASS}`}>
            Olympische<br />Becherspiele
        </h1>
      </div>
      
      <div className="absolute bottom-20 animate-bounce">
          <p className="text-white/50 text-xl uppercase tracking-widest font-bold group-hover:text-white transition-colors">
              Klicken zum Starten
          </p>
      </div>
    </div>
  );

  const RulesView = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 max-w-6xl mx-auto">
        <h2 className={`text-6xl font-black mb-16 uppercase tracking-widest ${GOLD_TEXT_CLASS}`}>Das Prinzip</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full mb-16">
            <div className="bg-gray-800/60 backdrop-blur p-10 rounded-3xl border-l-8 border-blue-500 shadow-xl">
                <Users className="w-16 h-16 text-blue-400 mb-6" />
                <h3 className="text-3xl font-bold text-white mb-4">4 Teams</h3>
                <p className="text-xl text-gray-300 leading-relaxed">Rot, Blau, Grün und Gelb. Jeder Punkt zählt für eure Farbe! Am Ende gewinnt das Team mit den meisten Punkten.</p>
            </div>
            <div className="bg-gray-800/60 backdrop-blur p-10 rounded-3xl border-l-8 border-yellow-500 shadow-xl">
                <Link className="w-16 h-16 text-yellow-400 mb-6" />
                <h3 className="text-3xl font-bold text-white mb-4">Allianzen</h3>
                <p className="text-xl text-gray-300 leading-relaxed">In manchen Spielen kämpft ihr gemeinsam mit einer anderen Farbe gegen den Rest. Gewinnt eure Allianz, bekommen beide Teams Punkte!</p>
            </div>
        </div>

        <button 
            onClick={nextStep} 
            type="button"
            className="group px-12 py-6 bg-white text-black rounded-full font-black text-2xl flex items-center gap-4 hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.3)] cursor-pointer z-10 relative mt-8"
        >
            VERSTANDEN <ArrowRight className="group-hover:translate-x-2 transition-transform" />
        </button>
    </div>
  );

  const ExplanationView = () => {
    const isAlliance = currentGame.alliance;
    const allianceGroups = currentGame.allianceGroups || [];
    
    return (
    <div className="flex flex-col min-h-screen max-w-7xl mx-auto p-6 pt-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-6">
            <span className="text-gray-400 font-mono text-xl">SPIEL {gameIndex + 1} / {GAMES_DATA.length}</span>
            <div className="flex gap-3">
                {isAlliance && (
                    <span className="px-4 py-2 bg-purple-500/20 text-purple-200 rounded-lg uppercase text-sm font-black border border-purple-500 flex items-center gap-2 animate-pulse">
                        <Link size={16}/> Allianz-Modus
                    </span>
                )}
                <span className="px-4 py-2 bg-blue-900/50 text-blue-200 rounded-lg uppercase text-sm font-black border border-blue-700">
                    {currentGame.type}
                </span>
            </div>
        </div>

        <div className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left: Title & Alliances */}
            <div className="lg:col-span-7 flex flex-col justify-center">
                <h2 className={`text-7xl font-black mb-12 leading-none ${GOLD_TEXT_CLASS}`}>{currentGame.title}</h2>
                
                {/* VISUELLE ALLIANZ ANZEIGE */}
                {isAlliance ? (
                    <div className="mb-8">
                        <h3 className="text-purple-300 uppercase tracking-widest font-bold mb-6 flex items-center gap-2"><Zap /> Teams verbinden sich!</h3>
                        <div className="flex flex-col gap-4">
                            {/* Matchup 1 */}
                            <div className="flex items-center gap-4 bg-gray-800/50 p-4 rounded-2xl border border-gray-600">
                                <div className={`flex-1 h-16 rounded-xl ${teams[allianceGroups[0][0]].color} flex items-center justify-center font-black text-2xl shadow-lg border-2 border-white/20`}>{teams[allianceGroups[0][0]].name}</div>
                                <Link className="text-white/50" />
                                <div className={`flex-1 h-16 rounded-xl ${teams[allianceGroups[0][1]].color} flex items-center justify-center font-black text-2xl shadow-lg border-2 border-white/20`}>{teams[allianceGroups[0][1]].name}</div>
                            </div>
                            <div className="text-center font-black text-xl text-white/30">VS</div>
                            {/* Matchup 2 */}
                            <div className="flex items-center gap-4 bg-gray-800/50 p-4 rounded-2xl border border-gray-600">
                                <div className={`flex-1 h-16 rounded-xl ${teams[allianceGroups[1][0]].color} flex items-center justify-center font-black text-2xl shadow-lg border-2 border-white/20`}>{teams[allianceGroups[1][0]].name}</div>
                                <Link className="text-white/50" />
                                <div className={`flex-1 h-16 rounded-xl ${teams[allianceGroups[1][1]].color} flex items-center justify-center font-black text-2xl shadow-lg border-2 border-white/20`}>{teams[allianceGroups[1][1]].name}</div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="mb-8 p-6 bg-gray-800/30 rounded-2xl border border-gray-700">
                         <h3 className="text-gray-400 uppercase tracking-widest font-bold flex items-center gap-2"><Users /> Jeder gegen Jeden</h3>
                         <p className="text-2xl text-white mt-2 font-light">Jedes Team kämpft für sich alleine.</p>
                    </div>
                )}
            </div>

            {/* Right: Rules */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-8 rounded-3xl border border-gray-700 shadow-2xl">
                    <div className="mb-8">
                         <h3 className="text-yellow-500 font-black uppercase mb-2 flex items-center gap-2 text-lg"><CheckCircle size={24}/> Das Ziel</h3>
                         <p className="text-white text-3xl font-bold leading-tight">{currentGame.explanation.goal}</p>
                    </div>
                    <div className="space-y-4">
                         <h3 className="text-gray-500 font-black uppercase tracking-widest text-sm">Ablauf</h3>
                         <ul className="space-y-4">
                        {currentGame.explanation.rules.map((rule: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-4 text-xl text-gray-200">
                                <div className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                                {rule}
                            </li>
                        ))}
                        </ul>
                    </div>

                    {/* Punkte Info */}
                    <div className="mt-8 pt-6 border-t border-gray-700/50">
                         <h3 className="text-gray-500 font-black uppercase tracking-widest text-sm mb-2 flex items-center gap-2"><Info size={16}/> Punktevergabe</h3>
                         <p className="text-gray-400 italic">{currentGame.pointsInfo}</p>
                    </div>
                </div>
            </div>
        </div>

        <div className="mt-auto py-8 flex justify-end">
             <button onClick={nextStep} className="group px-10 py-5 bg-green-600 text-white rounded-full font-black text-2xl hover:bg-green-500 flex items-center gap-3 shadow-[0_0_30px_rgba(34,197,94,0.4)] transition-all hover:scale-105">
                Spiel Starten <Play fill="currentColor" className="group-hover:scale-110 transition-transform"/>
            </button>
        </div>
    </div>
    );
  };

  const GameRunningView = () => {
      const isAlliance = currentGame.alliance;
      const groups: number[][] = isAlliance ? (currentGame.allianceGroups || [[0], [1], [2], [3]]) : [[0], [1], [2], [3]];

      return (
        <div className="min-h-screen flex flex-col p-4 max-w-7xl mx-auto">
            <div className="text-center mb-4">
                <h2 className={`text-4xl font-black uppercase tracking-wide drop-shadow-lg ${GOLD_TEXT_CLASS}`}>{currentGame.title}</h2>
            </div>

            <div className="flex-grow flex items-center justify-center mb-8 min-h-[400px]">
                <GameTimer 
                    key={`timer-${gameIndex}`}
                    initialMode={currentGame.mode as 'countdown' | 'stopwatch'} 
                    initialTime={currentGame.defaultTime || 0} 
                    musicUrl={currentGame.music}
                    audioEnabled={audioEnabled}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {groups.map((group: number[], idx: number) => {
                    const groupTeams = group.map(id => teams[id]).filter(Boolean);
                    if (groupTeams.length === 0) return null;
                    const isMulti = group.length > 1;
                    
                    return (
                        <div key={idx} className={`relative bg-gray-800/80 backdrop-blur rounded-3xl p-6 border-4 ${isMulti ? 'border-purple-500 md:col-span-2 bg-purple-900/10' : groupTeams[0].border} flex flex-col items-center shadow-xl transition-transform hover:scale-[1.02]`}>
                            
                            {isMulti && <div className="absolute -top-4 bg-purple-600 text-white px-4 py-1 rounded-full font-bold text-sm uppercase tracking-widest shadow-lg flex items-center gap-2 z-10"><Link size={12}/> Allianz</div>}

                            <div className="flex gap-3 mb-6 justify-center flex-wrap w-full">
                                {groupTeams.map((t) => (
                                    <div key={t.id} className={`flex-1 min-w-[100px] sm:min-w-[120px] py-3 rounded-xl font-black text-white text-center uppercase text-lg sm:text-xl shadow-md border border-white/10 ${t.color}`}>
                                        {t.name}
                                    </div>
                                ))}
                            </div>
                            
                            <div className="flex items-center gap-4 sm:gap-6 w-full justify-center bg-black/20 p-4 rounded-2xl">
                                <button 
                                    onClick={() => updateScore(group, -5)} 
                                    className="w-12 h-12 sm:w-14 sm:h-14 bg-gray-700 rounded-full text-red-400 flex items-center justify-center hover:bg-red-900/50 hover:text-red-200 transition-colors border-2 border-transparent hover:border-red-500/50 active:scale-95"
                                    title="5 Punkte abziehen"
                                >
                                    <span className="text-3xl sm:text-4xl font-bold pb-1">-</span>
                                </button>
                                <div className="text-center min-w-[60px] sm:min-w-[80px]">
                                    <span className="text-white font-black text-3xl sm:text-4xl">{groupTeams.map((t) => t.score).reduce((a: number, b: number) => a+b, 0)}</span>
                                </div>
                                <button 
                                    onClick={() => updateScore(group, 10)} 
                                    className="w-12 h-12 sm:w-14 sm:h-14 bg-gray-700 rounded-full text-green-400 flex items-center justify-center hover:bg-green-900/50 hover:text-green-200 transition-colors border-2 border-transparent hover:border-green-500/50 active:scale-95"
                                    title="10 Punkte hinzufügen"
                                >
                                    <span className="text-3xl sm:text-4xl font-bold pb-1">+</span>
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>

             <div className="flex justify-end">
                 <button onClick={nextStep} className="text-gray-400 hover:text-white flex items-center gap-2 px-6 py-3 rounded-lg hover:bg-white/5 transition-colors font-bold">
                    SPIEL BEENDEN <ArrowRight />
                 </button>
             </div>
        </div>
      );
  };

  const TransitionView = () => (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-950 p-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <Move className="w-32 h-32 text-blue-400 mb-8 animate-bounce drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]" />
            <h2 className={`text-7xl font-black mb-12 uppercase tracking-widest drop-shadow-xl text-center ${GOLD_TEXT_CLASS}`}>Umbaupause</h2>
            
            <div className="bg-gray-900/80 backdrop-blur p-12 rounded-[3rem] border-4 border-blue-500 max-w-4xl text-center shadow-2xl">
                <h3 className="text-2xl font-bold text-blue-400 mb-6 uppercase tracking-widest">Anweisung für alle</h3>
                <p className="text-5xl text-white leading-snug font-bold">
                    {currentGame.transition}
                </p>
            </div>
            
            <button onClick={nextStep} className="mt-16 px-16 py-8 bg-yellow-500 text-black rounded-full font-black text-3xl hover:scale-105 transition-transform shadow-[0_0_50px_rgba(234,179,8,0.5)] flex items-center gap-4 border-4 border-white">
                <CheckCircle fill="currentColor" className="text-black" size={40}/> BEREIT
            </button>
          </div>
      </div>
  );

  const ScoreboardView = () => {
      const maxScore = Math.max(...teams.map(t => t.score)) || 1;
      return (
      <div className="min-h-screen flex flex-col p-8 bg-gradient-to-b from-gray-900 to-black">
          <h2 className={`text-5xl font-black text-center mb-2 flex items-center justify-center gap-4 uppercase tracking-widest ${GOLD_TEXT_CLASS}`}><Trophy className="text-yellow-500 w-12 h-12"/> Punktestand</h2>
          
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 flex-grow items-end pb-12 px-4 sm:px-12 min-h-[400px]">
              {teams.map((team) => (
                  <div key={team.id} className="flex flex-col justify-end h-full relative group min-h-[200px]">
                      <div className="text-center mb-4 transition-transform group-hover:-translate-y-2">
                          <span className={`font-black text-2xl sm:text-3xl uppercase ${team.text} drop-shadow-md block mb-2`}>{team.name}</span>
                          <div className="text-white text-4xl sm:text-6xl font-black tracking-tighter">{team.score}</div>
                      </div>
                      <div className="relative w-full flex-1 flex items-end min-h-[100px]">
                          <div 
                            className={`w-full rounded-t-3xl transition-all duration-1000 ease-out ${team.color} border-t-4 border-white/30 relative overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)]`}
                            style={{ height: `${Math.max(5, (team.score / maxScore) * 85)}%` }}
                          >
                              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
                          </div>
                      </div>
                  </div>
              ))}
          </div>

          <div className="flex justify-center pb-8">
              <button onClick={nextStep} className="px-16 py-5 bg-yellow-500 text-black font-black text-3xl rounded-full hover:scale-105 hover:bg-yellow-400 transition-all shadow-[0_0_40px_rgba(234,179,8,0.4)] flex items-center gap-4">
                  WEITER <ArrowRight className="inline"/>
              </button>
          </div>
      </div>
      );
  };

  const PodiumView = () => {
      const winner = sortedTeams[0];
      return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 relative overflow-hidden bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black">
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(50)].map((_, i) => {
                    const left = Math.random() * 100;
                    const duration = 2 + Math.random();
                    const delay = Math.random();
                    return (
                        <div 
                            key={i} 
                            className="absolute w-3 h-3 bg-yellow-400 animate-bounce" 
                            style={{
                                left: `${left}%`, 
                                top: '-10%', 
                                animationDuration: `${duration}s`, 
                                animationDelay: `${delay}s`
                            }}
                        ></div>
                    );
                })}
            </div>

            <Crown size={120} className="text-yellow-400 mb-8 drop-shadow-[0_0_30px_rgba(234,179,8,0.8)] animate-bounce" />
            <h1 className={`text-8xl font-black mb-4 uppercase tracking-widest ${GOLD_TEXT_CLASS}`}>Sieger</h1>
            <div className={`text-7xl font-black mb-8 ${winner.text} drop-shadow-2xl`}>{winner.name}</div>
            <div className="text-4xl text-gray-300 bg-white/5 px-8 py-4 rounded-full backdrop-blur-sm border border-white/10">mit <span className="text-white font-black">{winner.score}</span> Punkten</div>
            
            <div className="mt-16 grid grid-cols-3 gap-4 items-end h-80 w-full max-w-4xl">
                <div className="bg-gradient-to-b from-gray-500 to-gray-700 h-1/2 rounded-t-2xl flex flex-col items-center justify-start pt-4 border-t-8 border-gray-400 shadow-2xl">
                    <span className="text-4xl font-black text-gray-300">3</span>
                    <span className="text-xl font-bold text-gray-300 mt-2 uppercase">{sortedTeams[2]?.name || ''}</span>
                </div>
                <div className="bg-gradient-to-b from-yellow-400 to-yellow-600 h-full rounded-t-2xl flex flex-col items-center justify-start pt-6 border-t-8 border-yellow-200 shadow-[0_0_60px_rgba(234,179,8,0.3)] z-10 transform scale-105">
                    <Crown size={40} className="text-yellow-900 mb-2"/>
                    <span className="text-6xl font-black text-yellow-900">1</span>
                    <span className="text-2xl font-bold text-yellow-900 mt-2 uppercase">{winner.name}</span>
                </div>
                <div className="bg-gradient-to-b from-gray-300 to-gray-500 h-2/3 rounded-t-2xl flex flex-col items-center justify-start pt-4 border-t-8 border-white shadow-2xl">
                    <span className="text-5xl font-black text-gray-700">2</span>
                    <span className="text-xl font-bold text-gray-700 mt-2 uppercase">{sortedTeams[1]?.name || ''}</span>
                </div>
            </div>

            <button onClick={() => window.location.reload()} className="mt-16 text-gray-500 hover:text-white flex gap-2 items-center uppercase tracking-widest font-bold hover:bg-white/10 px-6 py-3 rounded-full transition-colors"><RotateCcw size={16}/> Neustart</button>
        </div>
      );
  };

  // Stop all audio when view changes
  useEffect(() => {
    return () => {
      // Cleanup audio when component unmounts or view changes
      const audioElements = document.querySelectorAll('audio');
      audioElements.forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
    };
  }, [view]);

  return (
    <div className="bg-black min-h-screen text-white font-sans selection:bg-yellow-500 selection:text-black overflow-hidden relative">
      <div className="relative z-10 min-h-screen">
        {view === 'intro' && <IntroView />}
        {view === 'intro_rules' && <RulesView />}
        {view === 'explanation' && <ExplanationView />}
        {view === 'game' && <GameRunningView />}
        {view === 'transition' && <TransitionView />}
        {view === 'scoreboard' && <ScoreboardView />}
        {view === 'podium' && <PodiumView />}
      </div>
    </div>
  );
}