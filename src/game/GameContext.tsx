import { router } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { addScores, pickLetter } from './catalog';
import { loadDeviceMemory, saveDeviceMemory } from './deviceStore';
import { applyFinishedRound } from './finishRound';
import { HEARTBEAT_MS, shouldApplyHeartbeat, shouldStartHeartbeat } from './heartbeat';
import { generateNpcAnswers } from './npc';
import { gameFromPublicRoom, mergeLobbyPlayers } from './rooms';
import { createSharedRoom, heartbeatSharedRoom, joinSharedRoom, leaveSharedRoom, roomErrorMessage } from './roomsApi';
import { defaultSettings, type Game, type GameSettings } from './types';
import { verifyRoundAnswers } from './verify';

type RoomSession = {
  code: string;
  playerId: string;
  token: string;
};

type GameContextValue = {
  playerName: string;
  setPlayerName: (name: string) => void;
  lastSettings: GameSettings;
  lastCode: string;
  roomError: string;
  busy: boolean;
  game: Game | null;
  createGame: (settings?: GameSettings) => Promise<boolean>;
  joinGame: (code: string) => Promise<boolean>;
  startRound: () => void;
  setAnswer: (categoryId: string, value: string) => void;
  finishRound: () => Promise<void>;
  continueAfterReveal: () => void;
  playAgain: () => void;
  leaveGame: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function youIdOf(game: Game): string | undefined {
  return game.players.find((player) => player.isYou)?.id;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [playerName, setPlayerName] = useState('');
  const [lastSettings, setLastSettings] = useState<GameSettings>({
    ...defaultSettings,
    packIds: [...defaultSettings.packIds],
  });
  const [lastCode, setLastCode] = useState('');
  const [roomError, setRoomError] = useState('');
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const finishing = useRef(false);
  const finishEpoch = useRef(0);
  const sessionRef = useRef<RoomSession | null>(null);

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

  const sessionCode = game?.code ?? null;

  useEffect(() => {
    if (!sessionCode) return undefined;
    const session = sessionRef.current;
    if (!session || session.code !== sessionCode) return undefined;

    let cancelled = false;
    let inFlight = false;
    let latestId = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const stopTimer = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };

    const tick = async () => {
      if (!shouldStartHeartbeat(inFlight, AppState.currentState)) return;
      inFlight = true;
      const requestId = ++latestId;
      try {
        const room = await heartbeatSharedRoom(sessionCode, session.token);
        if (!shouldApplyHeartbeat(requestId, latestId, cancelled)) return;
        if (!room) {
          sessionRef.current = null;
          finishEpoch.current += 1;
          setGame(null);
          router.replace('/');
          return;
        }
        setGame((current) =>
          current && current.phase === 'lobby' ? mergeLobbyPlayers(current, room, session.playerId) : current,
        );
      } catch {
        // Keep the last lobby snapshot if a poll drops.
      } finally {
        inFlight = false;
      }
    };

    const startTimer = () => {
      stopTimer();
      timer = setInterval(() => void tick(), HEARTBEAT_MS);
    };

    const onAppState = (state: AppStateStatus) => {
      if (cancelled) return;
      if (shouldStartHeartbeat(false, state)) {
        void tick();
        startTimer();
        return;
      }
      stopTimer();
    };

    if (shouldStartHeartbeat(false, AppState.currentState)) {
      void tick();
      startTimer();
    }

    const subscription = AppState.addEventListener('change', onAppState);
    return () => {
      cancelled = true;
      stopTimer();
      subscription.remove();
    };
  }, [sessionCode]);

  const value = useMemo<GameContextValue>(
    () => ({
      playerName,
      setPlayerName,
      lastSettings,
      lastCode,
      roomError,
      busy,
      game,
      createGame: async (settings = lastSettings) => {
        const name = playerName.trim();
        if (name.length < 2) return false;
        setBusy(true);
        setRoomError('');
        try {
          const result = await createSharedRoom(name, settings);
          sessionRef.current = { code: result.room.code, playerId: result.playerId, token: result.token };
          finishEpoch.current += 1;
          finishing.current = false;
          setLastSettings(settings);
          setLastCode(result.room.code);
          setGame(gameFromPublicRoom(result.room, result.playerId));
          return true;
        } catch (error) {
          setRoomError(roomErrorMessage(error));
          return false;
        } finally {
          setBusy(false);
        }
      },
      joinGame: async (code) => {
        const name = playerName.trim();
        if (name.length < 2) return false;
        setBusy(true);
        setRoomError('');
        try {
          const result = await joinSharedRoom(code, name);
          sessionRef.current = { code: result.room.code, playerId: result.playerId, token: result.token };
          finishEpoch.current += 1;
          finishing.current = false;
          setLastCode(result.room.code);
          setGame(gameFromPublicRoom(result.room, result.playerId));
          return true;
        } catch (error) {
          setRoomError(roomErrorMessage(error));
          return false;
        } finally {
          setBusy(false);
        }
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
          const youId = youIdOf(current);
          if (!youId) return current;
          return {
            ...current,
            answers: {
              ...current.answers,
              [youId]: {
                ...current.answers[youId],
                [categoryId]: value,
              },
            },
          };
        });
      },
      finishRound: async () => {
        const current = game;
        const youId = current ? youIdOf(current) : undefined;
        if (!current || !youId || current.phase !== 'play' || current.checking || finishing.current) return;
        finishing.current = true;
        const epoch = ++finishEpoch.current;
        const npcAnswers = generateNpcAnswers(
          current.players,
          current.categories,
          current.letter,
          current.answers[youId] ?? {},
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
          const youId = youIdOf(current);
          if (!youId) return current;
          return {
            ...gameFromPublicRoom(
              {
                code: current.code,
                settings: current.settings,
                categories: current.categories,
                players: current.players.map(({ id, name, color, isHost }) => ({ id, name, color, isHost })),
              },
              youId,
            ),
          };
        });
      },
      leaveGame: () => {
        const session = sessionRef.current;
        sessionRef.current = null;
        finishEpoch.current += 1;
        finishing.current = false;
        setGame(null);
        if (session) void leaveSharedRoom(session.code, session.token);
        router.replace('/');
      },
    }),
    [game, playerName, lastSettings, lastCode, roomError, busy],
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
