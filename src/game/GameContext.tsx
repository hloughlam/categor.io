import { router } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { avatarPalette } from '@/theme';

import { addScores, createId, emptyTotals, NPC_NAMES, pickLetter, randomCode } from './catalog';
import { loadDeviceMemory, saveDeviceMemory } from './deviceStore';
import { applyFinishedRound } from './finishRound';
import { generateNpcAnswers } from './npc';
import { categoriesFromPacks } from './packs';
import { defaultSettings, type Game, type GameSettings, type Player } from './types';
import { verifyRoundAnswers } from './verify';

type GameContextValue = {
  playerName: string;
  setPlayerName: (name: string) => void;
  lastSettings: GameSettings;
  lastCode: string;
  game: Game | null;
  createGame: (settings?: GameSettings) => boolean;
  joinGame: (code: string) => boolean;
  startRound: () => void;
  setAnswer: (categoryId: string, value: string) => void;
  finishRound: () => Promise<void>;
  continueAfterReveal: () => void;
  playAgain: () => void;
  leaveGame: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function youPlayer(name: string, isHost: boolean): Player {
  return {
    id: 'you',
    name: name.trim(),
    color: avatarPalette[0],
    isHost,
    isYou: true,
    isNpc: false,
  };
}

const EXTRA_NPC_NAMES = ['Ash', 'Quinn', 'Ira'] as const;

function npcPlayers(count: number, startIndex: number, hostFirst = false, skipName?: string): Player[] {
  const skip = skipName?.trim().toLowerCase();
  const names = [...NPC_NAMES, ...EXTRA_NPC_NAMES].filter((name) => name.toLowerCase() !== skip);
  return names.slice(0, count).map((name, index) => ({
    id: createId('npc'),
    name,
    color: avatarPalette[(startIndex + index) % avatarPalette.length],
    isHost: hostFirst && index === 0,
    isYou: false,
    isNpc: true,
  }));
}

function seatPlayers(name: string, limit: GameSettings['playerLimit'], youAreHost: boolean): Player[] {
  const you = youPlayer(name, youAreHost);
  const npcCount = Math.max(1, limit - 1);
  if (youAreHost) return [you, ...npcPlayers(npcCount, 1, false, name)];
  return [...npcPlayers(npcCount, 2, true, name), you];
}

function freshGame(name: string, settings: GameSettings, code: string, youAreHost: boolean): Game {
  const players = seatPlayers(name, settings.playerLimit, youAreHost);
  const { letter, used } = pickLetter([]);
  return {
    code,
    phase: 'lobby',
    letter,
    usedLetters: used,
    players,
    categories: categoriesFromPacks(settings.packIds),
    settings,
    answers: { you: {} },
    score: null,
    totals: emptyTotals(players.map((player) => player.id)),
    roundNumber: 1,
  };
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [playerName, setPlayerName] = useState('');
  const [lastSettings, setLastSettings] = useState<GameSettings>({
    ...defaultSettings,
    packIds: [...defaultSettings.packIds],
  });
  const [lastCode, setLastCode] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const finishing = useRef(false);
  const finishEpoch = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void loadDeviceMemory().then((memory) => {
      if (cancelled) return;
      if (memory) {
        setPlayerName(memory.playerName);
        setLastSettings(memory.settings);
        setLastCode(memory.lastCode);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void saveDeviceMemory({ playerName, settings: lastSettings, lastCode });
  }, [hydrated, playerName, lastSettings, lastCode]);

  const value = useMemo<GameContextValue>(
    () => ({
      playerName,
      setPlayerName,
      lastSettings,
      lastCode,
      game,
      createGame: (settings = lastSettings) => {
        const name = playerName.trim();
        if (name.length < 2) return false;
        const code = randomCode();
        finishEpoch.current += 1;
        finishing.current = false;
        setLastSettings(settings);
        setLastCode(code);
        setGame(freshGame(name, settings, code, true));
        return true;
      },
      joinGame: (code) => {
        const name = playerName.trim();
        const trimmedCode = code.trim().toUpperCase();
        if (name.length < 2 || !/^[A-Z]{4}$/.test(trimmedCode)) return false;
        finishEpoch.current += 1;
        finishing.current = false;
        setLastCode(trimmedCode);
        setGame(freshGame(name, lastSettings, trimmedCode, false));
        return true;
      },
      startRound: () => {
        finishEpoch.current += 1;
        finishing.current = false;
        setGame((current) => {
          if (!current) return current;
          const nextLetter =
            current.roundNumber === 1 && current.phase === 'lobby'
              ? { letter: current.letter, used: current.usedLetters }
              : pickLetter(current.usedLetters);
          return {
            ...current,
            phase: 'play',
            letter: nextLetter.letter,
            usedLetters: nextLetter.used,
            answers: Object.fromEntries(current.players.map((player) => [player.id, {}])),
            score: null,
            checking: false,
          };
        });
      },
      setAnswer: (categoryId, value) => {
        setGame((current) => {
          if (!current || current.phase !== 'play' || current.checking) return current;
          return {
            ...current,
            answers: {
              ...current.answers,
              you: {
                ...current.answers.you,
                [categoryId]: value,
              },
            },
          };
        });
      },
      finishRound: async () => {
        const current = game;
        if (!current || current.phase !== 'play' || current.checking || finishing.current) return;
        finishing.current = true;
        const epoch = ++finishEpoch.current;
        const npcAnswers = generateNpcAnswers(
          current.players,
          current.categories,
          current.letter,
          current.answers.you ?? {},
        );
        const answers = { ...current.answers, ...npcAnswers };
        setGame({ ...current, answers, checking: true });
        const snapshot = { epoch, code: current.code, roundNumber: current.roundNumber, answers };
        try {
          const confirmed = await verifyRoundAnswers(
            current.players,
            current.categories,
            answers,
            current.letter,
          );
          setGame((latest) => applyFinishedRound(latest, snapshot, confirmed, finishEpoch.current));
        } catch {
          setGame((latest) => applyFinishedRound(latest, snapshot, new Set(), finishEpoch.current));
        } finally {
          if (epoch === finishEpoch.current) finishing.current = false;
        }
      },
      continueAfterReveal: () => {
        finishEpoch.current += 1;
        finishing.current = false;
        setGame((current) => {
          if (!current?.score) return current;
          const totals = addScores(current.totals, current.score.totals);
          const isFinal = current.roundNumber >= current.settings.roundCount;
          if (isFinal) {
            return { ...current, totals, phase: 'finals', checking: false };
          }
          const next = pickLetter(current.usedLetters);
          return {
            ...current,
            totals,
            phase: 'play',
            roundNumber: current.roundNumber + 1,
            letter: next.letter,
            usedLetters: next.used,
            answers: Object.fromEntries(current.players.map((player) => [player.id, {}])),
            score: null,
            checking: false,
          };
        });
      },
      playAgain: () => {
        finishEpoch.current += 1;
        finishing.current = false;
        setGame((current) => {
          if (!current) return current;
          return freshGame(
            current.players.find((player) => player.isYou)?.name ?? playerName,
            current.settings,
            current.code,
            current.players.find((player) => player.isYou)?.isHost ?? true,
          );
        });
      },
      leaveGame: () => {
        finishEpoch.current += 1;
        finishing.current = false;
        setGame(null);
        router.replace('/');
      },
    }),
    [game, playerName, lastSettings, lastCode],
  );

  if (!hydrated) return null;

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error('useGame must be used within GameProvider');
  }
  return value;
}
