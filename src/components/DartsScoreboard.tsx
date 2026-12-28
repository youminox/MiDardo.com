"use client";

import { useMemo, useState } from "react";

type GameMode = "501" | "301" | "cricket" | "cutthroat";
type Multiplier = 1 | 2 | 3;

interface ThrowEntry {
  playerIdx: number;
  base: number; // 0..20 or 25 (outer bull) or 50 (bull)
  mult: Multiplier;
  points: number;
  label: string;
  isBust?: boolean;
  prevScore: number;
  prevCricket?: Record<number, number>;
  prevAllScores?: number[];
  prevDartInTurn: number;
  prevTurnStartScore: number;
  prevPlayerIdx: number;
}

const CRICKET_TARGETS = [20, 19, 18, 17, 16, 15, 25] as const;

const BOGEY_NUMBERS = new Set([169, 168, 166, 165, 163, 162, 159]);

const CHECKOUT_TABLE: Record<number, string> = {
  170: "T20 · T20 · Bull",
  167: "T20 · T19 · Bull",
  164: "T20 · T18 · Bull",
  161: "T20 · T17 · Bull",
  160: "T20 · T20 · D20",
  158: "T20 · T20 · D19",
  157: "T20 · T19 · D20",
  156: "T20 · T20 · D18",
  155: "T20 · T19 · D19",
  154: "T20 · T18 · D20",
  153: "T20 · T19 · D18",
  152: "T20 · T20 · D16",
  151: "T20 · T17 · D20",
  150: "T20 · T18 · D18",
  149: "T20 · T19 · D16",
  148: "T20 · T16 · D20",
  147: "T20 · T17 · D18",
  146: "T20 · T18 · D16",
  145: "T20 · T15 · D20",
  144: "T20 · T20 · D12",
  143: "T20 · T17 · D16",
  142: "T20 · T14 · D20",
  141: "T20 · T19 · D12",
  140: "T20 · T20 · D10",
  139: "T19 · T14 · D20",
  138: "T20 · T18 · D12",
  137: "T19 · T16 · D16",
  136: "T20 · T20 · D8",
  135: "Bull · T15 · D20",
  134: "T20 · T14 · D16",
  133: "T20 · T19 · D8",
  132: "Bull · Bull · D16",
  131: "T20 · T13 · D16",
  130: "T20 · T20 · D5",
  129: "T19 · T16 · D12",
  128: "T18 · T14 · D16",
  127: "T20 · T17 · D8",
  126: "T19 · T19 · D6",
  125: "25 · T20 · D20",
  124: "T20 · T16 · D8",
  123: "T19 · T16 · D9",
  122: "T18 · T20 · D4",
  121: "T20 · T11 · D14",
  120: "T20 · 20 · D20",
  119: "T19 · T12 · D13",
  118: "T20 · 18 · D20",
  117: "T20 · 17 · D20",
  116: "T20 · 16 · D20",
  115: "T20 · 15 · D20",
  114: "T20 · 14 · D20",
  113: "T20 · 13 · D20",
  112: "T20 · 12 · D20",
  111: "T20 · 19 · D16",
  110: "T20 · 18 · D16",
  109: "T20 · 17 · D16",
  108: "T20 · 16 · D16",
  107: "T19 · 18 · D16",
  106: "T20 · 14 · D16",
  105: "T20 · 13 · D16",
  104: "T18 · 18 · D16",
  103: "T19 · 10 · D18",
  102: "T20 · 10 · D16",
  101: "T20 · 9 · D16",
  100: "T20 · D20",
  99: "T19 · 10 · D16",
  98: "T20 · D19",
  97: "T19 · D20",
  96: "T20 · D18",
  95: "T19 · D19",
  94: "T18 · D20",
  93: "T19 · D18",
  92: "T20 · D16",
  91: "T17 · D20",
  90: "T20 · D15",
  89: "T19 · D16",
  88: "T16 · D20",
  87: "T17 · D18",
  86: "T18 · D16",
  85: "T15 · D20",
  84: "T20 · D12",
  83: "T17 · D16",
  82: "Bull · D16",
  81: "T19 · D12",
  80: "T20 · D10",
  79: "T19 · D11",
  78: "T18 · D12",
  77: "T19 · D10",
  76: "T20 · D8",
  75: "T17 · D12",
  74: "T14 · D16",
  73: "T19 · D8",
  72: "T16 · D12",
  71: "T13 · D16",
  70: "T18 · D8",
  69: "T19 · D6",
  68: "T20 · D4",
  67: "T17 · D8",
  66: "T10 · D18",
  65: "25 · D20",
  64: "T16 · D8",
  63: "T13 · D12",
  62: "T10 · D16",
  61: "25 · D18",
  60: "20 · D20",
  59: "19 · D20",
  58: "18 · D20",
  57: "17 · D20",
  56: "16 · D20",
  55: "15 · D20",
  54: "14 · D20",
  53: "13 · D20",
  52: "20 · D16",
  51: "19 · D16",
  50: "Bull (o 18 · D16)",
  49: "17 · D16",
  48: "16 · D16",
  47: "15 · D16",
  46: "14 · D16",
  45: "13 · D16",
  44: "12 · D16",
  43: "11 · D16",
  42: "10 · D16",
  41: "9 · D16",
};

function getCheckoutHint(score: number, doubleOut: boolean): string | null {
  if (score <= 0 || score > 170) return null;
  if (!doubleOut) {
    if (score <= 20) return `${score}`;
    if (score === 25) return "25";
    if (score === 50) return "Bull";
    return CHECKOUT_TABLE[score] || null;
  }
  if (BOGEY_NUMBERS.has(score)) return "Número Bogey (sin cierre en 3 dardos)";
  if (CHECKOUT_TABLE[score]) return CHECKOUT_TABLE[score];
  if (score <= 40 && score % 2 === 0) return `D${score / 2}`;
  if (score < 40 && score % 2 === 1) {
    if (score === 1) return "Imposible";
    if (score === 3) return "1 · D1";
    const bestDouble = score >= 33 ? 32 : score >= 17 ? 16 : 8;
    const rem = score - bestDouble;
    if (rem > 0 && rem <= 20) return `${rem} · D${bestDouble / 2}`;
    return `1 · D${(score - 1) / 2}`;
  }
  return null;
}

function emptyCricketMap(): Record<number, number> {
  return { 20: 0, 19: 0, 18: 0, 17: 0, 16: 0, 15: 0, 25: 0 };
}

function cricketSymbol(marks: number): string {
  if (marks <= 0) return "—";
  if (marks === 1) return "/";
  if (marks === 2) return "X";
  return "⊗";
}

export default function DartsScoreboard({ standalone = false }: { standalone?: boolean }) {
  const [mode, setMode] = useState<GameMode>("501");
  const [doubleOut, setDoubleOut] = useState(true);
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState<string[]>(["Jugador 1", "Jugador 2", "Jugador 3", "Jugador 4"]);
  const [scores, setScores] = useState<number[]>([501, 501, 501, 501]);
  const [legsWon, setLegsWon] = useState<number[]>([0, 0, 0, 0]);
  const [dartsThrown, setDartsThrown] = useState<number[]>([0, 0, 0, 0]);
  const [pointsScored, setPointsScored] = useState<number[]>([0, 0, 0, 0]);
  const [cricket, setCricket] = useState<Record<number, number>[]>([
    emptyCricketMap(),
    emptyCricketMap(),
    emptyCricketMap(),
    emptyCricketMap(),
  ]);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [dartInTurn, setDartInTurn] = useState(0); // 0, 1, 2
  const [turnStartScore, setTurnStartScore] = useState(501);
  const [mult, setMult] = useState<Multiplier>(1);
  const [history, setHistory] = useState<ThrowEntry[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("Turno abierto · Selecciona multiplicador y número.");

  const isX01 = mode === "501" || mode === "301";
  const initialScore = mode === "501" ? 501 : mode === "301" ? 301 : 0;

  function resetMatch(nextMode: GameMode = mode, nextCount: number = playerCount, keepLegs = false) {
    const startVal = nextMode === "501" ? 501 : nextMode === "301" ? 301 : 0;
    setMode(nextMode);
    setPlayerCount(nextCount);
    setScores([startVal, startVal, startVal, startVal]);
    if (!keepLegs) setLegsWon([0, 0, 0, 0]);
    setDartsThrown([0, 0, 0, 0]);
    setPointsScored([0, 0, 0, 0]);
    setCricket([emptyCricketMap(), emptyCricketMap(), emptyCricketMap(), emptyCricketMap()]);
    setCurrentPlayer(0);
    setDartInTurn(0);
    setTurnStartScore(startVal);
    setMult(1);
    setHistory([]);
    setWinner(null);
    setStatusMsg(
      nextMode === "501" || nextMode === "301"
        ? `Partida ${nextMode} lista (${doubleOut ? "Double Out" : "Straight Out"}).`
        : nextMode === "cricket"
        ? "Cricket Estándar listo: cierra del 20 al 15 + Bull y lidera en puntos."
        : "Cricket Cut-Throat listo: los puntos extra se cargan a tus rivales (gana quien menos puntos tenga)."
    );
  }

  function advanceTurn(nextScores: number[], curP: number, nextDart: number) {
    if (nextDart >= 3) {
      const nextP = (curP + 1) % playerCount;
      setCurrentPlayer(nextP);
      setDartInTurn(0);
      setTurnStartScore(nextScores[nextP]);
    } else {
      setDartInTurn(nextDart);
    }
  }

  function recordThrow(base: number, overrideMult?: Multiplier) {
    if (winner) return;
    const usedMult: Multiplier = base === 0 ? 1 : base === 25 ? (overrideMult === 2 ? 2 : 1) : overrideMult ?? mult;
    const pts = base === 0 ? 0 : base * usedMult;
    const label =
      base === 0
        ? "Fallo (0)"
        : base === 25
        ? usedMult === 2
          ? "Bull (50)"
          : "25"
        : usedMult === 3
        ? `T${base}`
        : usedMult === 2
        ? `D${base}`
        : `${base}`;

    if (isX01) {
      const curScore = scores[currentPlayer];
      const nextScore = curScore - pts;
      const isDoubleHit = (base === 25 && usedMult === 2) || (base >= 1 && base <= 20 && usedMult === 2);
      const isBust = nextScore < 0 || (doubleOut && (nextScore === 1 || (nextScore === 0 && !isDoubleHit)));

      const entry: ThrowEntry = {
        playerIdx: currentPlayer,
        base,
        mult: usedMult,
        points: isBust ? 0 : pts,
        label,
        isBust,
        prevScore: curScore,
        prevDartInTurn: dartInTurn,
        prevTurnStartScore: turnStartScore,
        prevPlayerIdx: currentPlayer,
      };

      const nextScores = [...scores];
      const nextDarts = [...dartsThrown];
      const nextPts = [...pointsScored];
      nextDarts[currentPlayer] += 1;

      if (isBust) {
        nextScores[currentPlayer] = turnStartScore;
        setScores(nextScores);
        setDartsThrown(nextDarts);
        setHistory((prev) => [entry, ...prev].slice(0, 60));
        setStatusMsg(`¡BUST! ${names[currentPlayer]} se pasó con ${label} y vuelve a ${turnStartScore}.`);
        setMult(1);
        advanceTurn(nextScores, currentPlayer, 3);
        return;
      }

      nextScores[currentPlayer] = nextScore;
      nextPts[currentPlayer] += pts;
      setScores(nextScores);
      setDartsThrown(nextDarts);
      setPointsScored(nextPts);
      setHistory((prev) => [entry, ...prev].slice(0, 60));
      setMult(1);

      if (nextScore === 0) {
        const nextLegs = [...legsWon];
        nextLegs[currentPlayer] += 1;
        setLegsWon(nextLegs);
        setWinner(names[currentPlayer]);
        setStatusMsg(`🏆 ¡GAME SHOT! ${names[currentPlayer]} cierra la partida con ${label}.`);
        return;
      }

      setStatusMsg(`${names[currentPlayer]} anota ${label} (${pts} pts) · Restan ${nextScore}.`);
      advanceTurn(nextScores, currentPlayer, dartInTurn + 1);
      return;
    }

    // Cricket & Cut-Throat
    const nextCricket = cricket.map((m) => ({ ...m }));
    const nextScores = [...scores];
    const nextDarts = [...dartsThrown];
    nextDarts[currentPlayer] += 1;

    const entry: ThrowEntry = {
      playerIdx: currentPlayer,
      base,
      mult: usedMult,
      points: 0,
      label,
      prevScore: scores[currentPlayer],
      prevCricket: { ...cricket[currentPlayer] },
      prevAllScores: [...scores],
      prevDartInTurn: dartInTurn,
      prevTurnStartScore: turnStartScore,
      prevPlayerIdx: currentPlayer,
    };

    const isCricketTarget = (CRICKET_TARGETS as readonly number[]).includes(base);
    let scoredMsg = `${names[currentPlayer]} tiró ${label}.`;

    if (isCricketTarget) {
      const marksHit = base === 25 ? (usedMult === 2 ? 2 : 1) : usedMult;
      const before = nextCricket[currentPlayer][base];
      const after = before + marksHit;
      nextCricket[currentPlayer][base] = Math.min(3, after);
      const overflow = Math.max(0, after - 3);

      if (overflow > 0) {
        if (mode === "cricket") {
          const someOpponentOpen = Array.from({ length: playerCount }, (_, idx) => idx).some(
            (idx) => idx !== currentPlayer && nextCricket[idx][base] < 3
          );
          if (someOpponentOpen || playerCount === 1) {
            const add = overflow * base;
            nextScores[currentPlayer] += add;
            entry.points = add;
            scoredMsg = `${names[currentPlayer]} anota +${add} pts en ${base === 25 ? "Bull" : base} (${label}).`;
          }
        } else {
          // Cut-Throat: add overflow points to every opponent who has NOT closed this target
          const add = overflow * base;
          let affected = 0;
          for (let idx = 0; idx < playerCount; idx++) {
            if (idx !== currentPlayer && nextCricket[idx][base] < 3) {
              nextScores[idx] += add;
              affected++;
            }
          }
          if (affected > 0) {
            entry.points = add;
            scoredMsg = `${names[currentPlayer]} carga +${add} pts a ${affected} rival(es) con ${label}.`;
          }
        }
      } else {
        scoredMsg = `${names[currentPlayer]} marca ${label} (${Math.min(3, after)}/3).`;
      }
    }

    setCricket(nextCricket);
    setScores(nextScores);
    setDartsThrown(nextDarts);
    setHistory((prev) => [entry, ...prev].slice(0, 60));
    setMult(1);

    // Check Cricket victory
    const allClosed = CRICKET_TARGETS.every((t) => nextCricket[currentPlayer][t] >= 3);
    if (allClosed) {
      const activeScores = nextScores.slice(0, playerCount);
      const won =
        mode === "cricket"
          ? nextScores[currentPlayer] >= Math.max(...activeScores)
          : nextScores[currentPlayer] <= Math.min(...activeScores);
      if (won) {
        const nextLegs = [...legsWon];
        nextLegs[currentPlayer] += 1;
        setLegsWon(nextLegs);
        setWinner(names[currentPlayer]);
        setStatusMsg(`🏆 ¡Victoria en Cricket! ${names[currentPlayer]} cierra todo y gana la manga.`);
        return;
      }
    }

    setStatusMsg(scoredMsg);
    advanceTurn(nextScores, currentPlayer, dartInTurn + 1);
  }

  function undoLastThrow() {
    if (history.length === 0) return;
    const [last, ...rest] = history;
    setWinner(null);
    setHistory(rest);
    setCurrentPlayer(last.prevPlayerIdx);
    setDartInTurn(last.prevDartInTurn);
    setTurnStartScore(last.prevTurnStartScore);

    const nextDarts = [...dartsThrown];
    nextDarts[last.playerIdx] = Math.max(0, nextDarts[last.playerIdx] - 1);
    setDartsThrown(nextDarts);

    if (isX01) {
      const nextScores = [...scores];
      nextScores[last.playerIdx] = last.prevScore;
      setScores(nextScores);
      const nextPts = [...pointsScored];
      nextPts[last.playerIdx] = Math.max(0, nextPts[last.playerIdx] - last.points);
      setPointsScored(nextPts);
    } else {
      if (last.prevAllScores) setScores(last.prevAllScores);
      if (last.prevCricket) {
        const nextC = cricket.map((m) => ({ ...m }));
        nextC[last.playerIdx] = last.prevCricket;
        setCricket(nextC);
      }
    }
    setStatusMsg(`Deshecho el tiro ${last.label} de ${names[last.playerIdx]}.`);
  }

  const currentCheckout = useMemo(
    () => (isX01 ? getCheckoutHint(scores[currentPlayer], doubleOut) : null),
    [isX01, scores, currentPlayer, doubleOut]
  );

  const activeTurnThrows = useMemo(() => {
    const out: ThrowEntry[] = [];
    for (const h of history) {
      if (h.playerIdx !== currentPlayer) break;
      out.push(h);
      if (out.length >= dartInTurn) break;
    }
    return out.reverse();
  }, [history, currentPlayer, dartInTurn]);

  return (
    <section
      id="marcador"
      className={`scroll-mt-24 ${standalone ? "py-10 sm:py-14" : "border-y border-[#100d0c]/12 bg-[#f6efe9] py-16 sm:py-24"}`}
    >
      <div className="wrap">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-white">
              Marcador Digital Interactivo · 301 · 501 · Cricket
            </span>
            <h2 className="mt-3 text-4xl font-black tracking-[-0.05em] leading-[0.92] text-[#100d0c] sm:text-6xl">
              Marcador de Dardos en Vivo.
            </h2>
            <p className="mt-3 text-base text-[#3b332f]">
              Lleva el tanteo exacto en <strong>301</strong>, <strong>501</strong> (con detector de <em>Bust</em>, media de 3 dardos y sugerencias de cierre desde 170) o <strong>Cricket</strong> estándar y Cut-Throat hasta 4 jugadores.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["501", "501"],
                ["301", "301"],
                ["cricket", "Cricket"],
                ["cutthroat", "Cut-Throat"],
              ] as [GameMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => resetMatch(m, playerCount, false)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-black transition-colors ${
                  mode === m
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "border border-[#100d0c]/20 bg-white text-[#100d0c] hover:border-[#c8101a]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#100d0c]/12 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-black uppercase tracking-wider text-[#5b504a]">
              Jugadores:
            </span>
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => resetMatch(mode, n, false)}
                className={`h-8 w-8 cursor-pointer rounded-full text-xs font-black transition-colors ${
                  playerCount === n
                    ? "bg-[#c8101a] text-white"
                    : "bg-[#f6efe9] text-[#100d0c] hover:bg-[#ece0d8]"
                }`}
              >
                {n}
              </button>
            ))}

            {isX01 && (
              <button
                type="button"
                onClick={() => setDoubleOut((v) => !v)}
                className={`ml-2 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-black transition-colors ${
                  doubleOut
                    ? "border-[#0a2a9c] bg-[#0a2a9c] text-white"
                    : "border-[#100d0c]/20 bg-[#f6efe9] text-[#100d0c]"
                }`}
              >
                {doubleOut ? "✓ Cierre Double Out (Oficial)" : "Cierre Straight Out (Libre)"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={undoLastThrow}
              disabled={history.length === 0}
              className="cursor-pointer rounded-full border border-[#100d0c]/20 bg-[#f6efe9] px-4 py-1.5 text-xs font-black text-[#100d0c] hover:border-[#c8101a] disabled:opacity-40"
            >
              ↶ Deshacer dardo
            </button>
            <button
              type="button"
              onClick={() => resetMatch(mode, playerCount, Boolean(winner))}
              className="cursor-pointer rounded-full bg-[#100d0c] px-4 py-1.5 text-xs font-black text-white hover:bg-[#c8101a]"
            >
              {winner ? "Siguiente Leg →" : "Reiniciar partida"}
            </button>
          </div>
        </div>

        {/* Scoreboards Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: playerCount }, (_, idx) => {
            const isTurn = idx === currentPlayer && !winner;
            const avg =
              dartsThrown[idx] > 0
                ? ((pointsScored[idx] / dartsThrown[idx]) * 3).toFixed(1)
                : "0.0";
            const hint = isX01 ? getCheckoutHint(scores[idx], doubleOut) : null;
            return (
              <div
                key={idx}
                className={`rounded-3xl border-2 p-5 transition-all ${
                  isTurn
                    ? "border-[#c8101a] bg-[#100d0c] text-[#ece0d8] shadow-xl"
                    : "border-[#100d0c]/12 bg-white text-[#100d0c]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={names[idx]}
                    aria-label={`Nombre del jugador ${idx + 1}`}
                    onChange={(e) => {
                      const next = [...names];
                      next[idx] = e.target.value;
                      setNames(next);
                    }}
                    className={`w-36 bg-transparent text-sm font-black outline-none border-b border-transparent focus:border-[#c8101a] ${
                      isTurn ? "text-white" : "text-[#100d0c]"
                    }`}
                  />
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${
                      isTurn ? "bg-[#c8101a] text-white" : "bg-[#ece0d8] text-[#100d0c]"
                    }`}
                  >
                    Legs: {legsWon[idx]}
                  </span>
                </div>

                <p className="mt-3 text-5xl font-black tracking-[-0.05em] leading-none">
                  {scores[idx]}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs font-semibold opacity-80">
                  <span>Dardos: {dartsThrown[idx]}</span>
                  {isX01 && <span>Media 3D: {avg}</span>}
                </div>

                {isX01 && hint && (
                  <div
                    className={`mt-3 rounded-xl px-3 py-1.5 text-xs font-black ${
                      isTurn ? "bg-white/10 text-[#f6efe9]" : "bg-[#f6efe9] text-[#0a2a9c]"
                    }`}
                  >
                    Cierre: {hint}
                  </div>
                )}

                {isTurn && (
                  <div className="mt-3 flex items-center gap-1.5 text-[11px] font-black text-[#ece0d8]">
                    <span>Turno:</span>
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className={`rounded-md px-2 py-0.5 ${
                          activeTurnThrows[d]
                            ? "bg-[#c8101a] text-white"
                            : d === dartInTurn
                            ? "border border-white/50 text-white"
                            : "bg-white/10 text-white/50"
                        }`}
                      >
                        {activeTurnThrows[d]?.label || `D${d + 1}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Cricket Board Matrix */}
        {!isX01 && (
          <div className="mt-6 md-table-wrap">
            <table className="md-table text-center">
              <thead>
                <tr>
                  <th className="text-left">Sector</th>
                  {Array.from({ length: playerCount }, (_, idx) => (
                    <th key={idx} className="text-center">
                      {names[idx]} {idx === currentPlayer ? "🎯" : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CRICKET_TARGETS.map((target) => (
                  <tr key={target}>
                    <td className="text-left font-black text-[#100d0c]">
                      {target === 25 ? "Bull (25/50)" : `Número ${target}`}
                    </td>
                    {Array.from({ length: playerCount }, (_, idx) => {
                      const marks = cricket[idx][target];
                      return (
                        <td
                          key={idx}
                          className={`text-lg font-black ${
                            marks >= 3
                              ? "text-emerald-700"
                              : marks > 0
                              ? "text-[#c8101a]"
                              : "text-[#9c918b]"
                          }`}
                        >
                          {cricketSymbol(marks)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Live Status & Interactive Keypad */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-5 sm:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-black text-[#100d0c]">{statusMsg}</p>
              {currentCheckout && !winner && (
                <span className="rounded-full bg-[#0a2a9c] px-3 py-1 text-xs font-black text-white">
                  Ruta sugerida: {currentCheckout}
                </span>
              )}
            </div>

            {/* Multiplier Selector */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(
                [
                  [1, "Simple (×1)"],
                  [2, "Doble (×2)"],
                  [3, "Triple (×3)"],
                ] as [Multiplier, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMult(m)}
                  className={`cursor-pointer rounded-2xl py-2.5 text-sm font-black transition-all ${
                    mult === m
                      ? m === 3
                        ? "bg-[#c8101a] text-white shadow-md"
                        : m === 2
                        ? "bg-[#0a2a9c] text-white shadow-md"
                        : "bg-[#100d0c] text-white shadow-md"
                      : "border border-[#100d0c]/15 bg-[#f6efe9] text-[#100d0c] hover:border-[#c8101a]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Number Grid 1-20 */}
            <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => {
                const highlightCricket = !isX01 && num >= 15;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={Boolean(winner)}
                    onClick={() => recordThrow(num)}
                    className={`cursor-pointer rounded-2xl py-3 text-base font-black transition-all active:scale-95 disabled:opacity-40 ${
                      highlightCricket
                        ? "border-2 border-[#c8101a]/35 bg-[#f6efe9] text-[#100d0c] hover:bg-[#c8101a] hover:text-white"
                        : "border border-[#100d0c]/15 bg-white text-[#100d0c] hover:bg-[#100d0c] hover:text-white"
                    }`}
                  >
                    {mult === 3 ? `T${num}` : mult === 2 ? `D${num}` : num}
                  </button>
                );
              })}
            </div>

            {/* Special Buttons: 25, Bull 50, Miss 0 */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={Boolean(winner)}
                onClick={() => recordThrow(25, 1)}
                className="cursor-pointer rounded-2xl border border-[#100d0c]/20 bg-emerald-700 py-3 text-sm font-black text-white hover:bg-emerald-800 disabled:opacity-40"
              >
                Outer Bull (25)
              </button>
              <button
                type="button"
                disabled={Boolean(winner)}
                onClick={() => recordThrow(25, 2)}
                className="cursor-pointer rounded-2xl bg-[#c8101a] py-3 text-sm font-black text-white hover:bg-[#a90c15] disabled:opacity-40"
              >
                Bullseye (50)
              </button>
              <button
                type="button"
                disabled={Boolean(winner)}
                onClick={() => recordThrow(0, 1)}
                className="cursor-pointer rounded-2xl border border-[#100d0c]/20 bg-[#ece0d8] py-3 text-sm font-black text-[#100d0c] hover:bg-[#100d0c] hover:text-white disabled:opacity-40"
              >
                Fallo / Fuera (0)
              </button>
            </div>
          </div>

          {/* Recent Throws History */}
          <div className="rounded-3xl border border-[#100d0c]/12 bg-white p-5 lg:col-span-4">
            <p className="text-xs font-black uppercase tracking-wider text-[#7a4a00]">
              Historial de Tiros Recientes
            </p>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-[#5b504a]">
                Pulsa cualquier número del teclado táctil para anotar el primer dardo. En 501 y 301 verás la tabla matemática de cierres automáticamente a partir de 170 puntos.
              </p>
            ) : (
              <ul className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1 text-xs">
                {history.slice(0, 15).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between rounded-xl bg-[#f6efe9] px-3 py-2 font-semibold text-[#100d0c]"
                  >
                    <span>
                      <strong>{names[item.playerIdx]}</strong> · {item.label}
                    </span>
                    <span className={item.isBust ? "font-black text-[#c8101a]" : "text-[#5b504a]"}>
                      {item.isBust ? "BUST" : `${item.points} pts`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 border-t border-[#100d0c]/10 pt-3 text-[11px] text-[#5b504a]">
              Medidas oficiales WDF/PDC: centro del Bull a <strong>1,73 m</strong> de altura y línea de tiro a <strong>2,37 m</strong> (acero) o <strong>2,44 m</strong> (ligas electrónicas).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
