"use client";

import {
  FolderKanban,
  Gamepad2,
  Grid3X3,
  Maximize2,
  Minimize2,
  Minus,
  RotateCcw,
  Terminal as TerminalIcon,
  User,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { scrollStore } from "@/lib/scrollState";

type AppId = "profile" | "terminal" | "games" | "snake" | "tictactoe";

interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

interface WindowsDesktopProps {
  isInteracting: boolean;
  onRequestInteract?: () => void;
}

const DESKTOP_W = 1248;
const DESKTOP_H = 456;
const TASKBAR_H = 44;

const INITIAL_WINDOWS: Record<AppId, WindowState> = {
  profile: {
    id: "profile",
    title: "About Me — Devon Kael",
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    x: 240,
    y: 16,
    width: 680,
    height: 378,
    zIndex: 12,
  },
  terminal: {
    id: "terminal",
    title: "Command Prompt (cmd.exe)",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    x: 190,
    y: 38,
    width: 620,
    height: 330,
    zIndex: 11,
  },
  games: {
    id: "games",
    title: "Mini-Games",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    x: 310,
    y: 54,
    width: 520,
    height: 290,
    zIndex: 10,
  },
  snake: {
    id: "snake",
    title: "Neon Snake",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    x: 340,
    y: 22,
    width: 500,
    height: 374,
    zIndex: 13,
  },
  tictactoe: {
    id: "tictactoe",
    title: "Tic-Tac-Toe vs AI",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    x: 390,
    y: 34,
    width: 420,
    height: 348,
    zIndex: 14,
  },
};

const ASCII_BANNER = [
  " ____  _______     _____  _   _",
  "|  _ \\| ____\\ \\   / / _ \\| \\ | |",
  "| | | |  _|  \\ \\ / / | | |  \\| |",
  "| |_| | |___  \\ V /| |_| | |\\  |",
  "|____/|_____|  \\_/  \\___/|_| \\_|  STUDIO OS",
];

const SYSTEM_SPECS = [
  "OS      : Windows 11 Dark Studio (Build 26100)",
  "Stack   : Next.js 16 / React 19 / R3F v9 / Lenis",
  "Uptime  : 60 FPS Adaptive WebGL",
  `Shipped : ${PORTFOLIO_DATA.projects.length} Interactive Projects`,
];

/* ==================== BUILT-IN APP: TERMINAL ==================== */
function TerminalApp() {
  const [lines, setLines] = useState<{ text: string; tone?: "cyan" | "violet" | "normal" }[]>([
    ...ASCII_BANNER.map((text) => ({ text, tone: "cyan" as const })),
    { text: "------------------------------------------------", tone: "violet" },
    ...SYSTEM_SPECS.map((text) => ({ text, tone: "normal" as const })),
    { text: "", tone: "normal" },
    { text: "Type 'help' for commands (neofetch, about, skills, projects, clear).", tone: "normal" },
    { text: "", tone: "normal" },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const nextLines: { text: string; tone?: "cyan" | "violet" | "normal" }[] = [
      { text: `C:\\Users\\Devon> ${raw}`, tone: "cyan" },
    ];

    if (cmd === "clear" || cmd === "cls") {
      setLines([]);
      return;
    }

    if (cmd === "help") {
      nextLines.push(
        { text: "Available commands:" },
        { text: "  neofetch  - Show ASCII banner and system specs" },
        { text: "  about     - Show ASCII banner, bio, and studio role" },
        { text: "  skills    - List technical stack categories" },
        { text: "  projects  - List shipped interactive works" },
        { text: "  whoami    - Print current user and status" },
        { text: "  clear     - Clear terminal output" }
      );
    } else if (cmd === "neofetch") {
      ASCII_BANNER.forEach((text) => nextLines.push({ text, tone: "cyan" }));
      nextLines.push({ text: "------------------------------------------------", tone: "violet" });
      SYSTEM_SPECS.forEach((text) => nextLines.push({ text }));
    } else if (cmd === "whoami") {
      nextLines.push(
        { text: `${PORTFOLIO_DATA.profile.name} (${PORTFOLIO_DATA.profile.brand})`, tone: "violet" },
        { text: `Role: ${PORTFOLIO_DATA.profile.role}` },
        { text: `Location: ${PORTFOLIO_DATA.profile.location}` }
      );
    } else if (cmd === "about") {
      ASCII_BANNER.forEach((text) => nextLines.push({ text, tone: "cyan" }));
      nextLines.push(
        { text: "------------------------------------------------", tone: "violet" },
        { text: PORTFOLIO_DATA.profile.tagline, tone: "violet" },
        { text: PORTFOLIO_DATA.profile.bio }
      );
    } else if (cmd === "skills") {
      PORTFOLIO_DATA.skills.forEach((cat) => {
        nextLines.push({
          text: `[${cat.label}] ${cat.items.map((i) => i.name).join(", ")}`,
        });
      });
    } else if (cmd === "projects") {
      PORTFOLIO_DATA.projects.forEach((p, idx) => {
        nextLines.push({
          text: ` ${idx + 1}. ${p.title} (${p.year}) — ${p.category}`,
        });
      });
    } else if (cmd !== "") {
      nextLines.push({
        text: `'${raw.trim()}' is not recognized. Type 'help' to see commands.`,
      });
    }

    nextLines.push({ text: "" });
    setLines((prev) => [...prev, ...nextLines]);
  };

  return (
    <div
      data-lenis-prevent
      className="flex h-full flex-col bg-[#080b12] p-3 font-mono text-[11px] text-[#e2e8f0]"
    >
      <div
        ref={scrollRef}
        className="flex-1 space-y-0.5 overflow-y-auto pr-1 leading-snug"
      >
        {lines.map((line, i) => (
          <pre
            key={i}
            className={`whitespace-pre-wrap break-words font-mono ${
              line.tone === "cyan"
                ? "text-[#22d3ee]"
                : line.tone === "violet"
                ? "text-[#c4b5fd]"
                : "text-[#e2e8f0]"
            }`}
          >
            {line.text}
          </pre>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          roomAudio.playTick();
          runCommand(input);
          setInput("");
        }}
        className="mt-2 flex items-center gap-1.5 border-t border-white/10 pt-2"
      >
        <span className="shrink-0 text-[#22d3ee]">C:\Users\Devon&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => {
            scrollStore.triggerKeyPulse();
            setInput(e.target.value);
          }}
          placeholder="Type 'help' or 'neofetch'..."
          className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[#475569]"
        />
      </form>
    </div>
  );
}

/* ==================== BUILT-IN APP: NEON SNAKE ==================== */
const GRID_W = 16;
const GRID_H = 11;

type Point = { x: number; y: number };

function nextFoodPosition(snake: Point[], seed: number): Point {
  for (let offset = 0; offset < GRID_W * GRID_H; offset++) {
    const idx = (seed * 37 + offset * 13 + 7) % (GRID_W * GRID_H);
    const candidate = { x: idx % GRID_W, y: Math.floor(idx / GRID_W) };
    const collides = snake.some(
      (s) => s.x === candidate.x && s.y === candidate.y
    );
    if (!collides) return candidate;
  }
  return { x: 2, y: 2 };
}

function NeonSnakeApp({ isFocused }: { isFocused: boolean }) {
  const [snake, setSnake] = useState<Point[]>([
    { x: 6, y: 5 },
    { x: 5, y: 5 },
    { x: 4, y: 5 },
  ]);
  const [food, setFood] = useState<Point>({ x: 11, y: 5 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [running, setRunning] = useState(true);

  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const pendingDirRef = useRef<Point>({ x: 1, y: 0 });
  const stepCountRef = useRef(1);

  const resetGame = useCallback(() => {
    roomAudio.playTick();
    dirRef.current = { x: 1, y: 0 };
    pendingDirRef.current = { x: 1, y: 0 };
    setSnake([
      { x: 6, y: 5 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ]);
    setFood({ x: 11, y: 5 });
    setScore(0);
    setGameOver(false);
    setRunning(true);
  }, []);

  const changeDirection = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current;
    if (cur.x + nx === 0 && cur.y + ny === 0) return;
    scrollStore.triggerKeyPulse();
    pendingDirRef.current = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    if (!isFocused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        k === "arrowup" ||
        k === "arrowdown" ||
        k === "arrowleft" ||
        k === "arrowright" ||
        k === "w" ||
        k === "a" ||
        k === "s" ||
        k === "d"
      ) {
        e.preventDefault();
      }
      if (k === "arrowup" || k === "w") changeDirection(0, -1);
      else if (k === "arrowdown" || k === "s") changeDirection(0, 1);
      else if (k === "arrowleft" || k === "a") changeDirection(-1, 0);
      else if (k === "arrowright" || k === "d") changeDirection(1, 0);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFocused, changeDirection]);

  useEffect(() => {
    if (!running || gameOver) return;
    const timer = setInterval(() => {
      stepCountRef.current += 1;
      const d = pendingDirRef.current;
      dirRef.current = d;

      setSnake((prev) => {
        const head = prev[0];
        const nextHead = { x: head.x + d.x, y: head.y + d.y };

        if (
          nextHead.x < 0 ||
          nextHead.x >= GRID_W ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_H ||
          prev.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const grown = [nextHead, ...prev];
        if (!ateFood) {
          grown.pop();
        } else {
          roomAudio.playTick();
          setScore((s) => {
            const next = s + 10;
            setBestScore((b) => Math.max(b, next));
            return next;
          });
          setFood(nextFoodPosition(grown, stepCountRef.current));
        }
        return grown;
      });
    }, 155);

    return () => clearInterval(timer);
  }, [running, gameOver, food]);

  return (
    <div className="flex h-full flex-col justify-between bg-[#070a12] p-3 text-xs text-[#f5f7fa]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[#22d3ee]">Score: {score}</span>
          <span className="font-mono text-[#94a3b8]">Best: {bestScore}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {!gameOver && (
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                setRunning((r) => !r);
              }}
              className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] hover:bg-white/10"
            >
              {running ? "Pause" : "Resume"}
            </button>
          )}
          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1 rounded bg-[#22d3ee] px-2.5 py-1 text-[11px] font-semibold text-[#050507] hover:bg-[#67e8f9]"
          >
            <RotateCcw className="h-3 w-3" />
            Restart
          </button>
        </div>
      </div>

      {/* Play Grid */}
      <div
        style={{
          gridTemplateColumns: `repeat(${GRID_W}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID_H}, minmax(0, 1fr))`,
        }}
        className="relative mx-auto my-2 grid aspect-[16/11] w-full max-w-[330px] gap-[2px] rounded-lg border border-white/15 bg-[#0c111e] p-1.5"
      >
        {Array.from({ length: GRID_W * GRID_H }).map((_, idx) => {
          const x = idx % GRID_W;
          const y = Math.floor(idx / GRID_W);
          const isHead = snake[0]?.x === x && snake[0]?.y === y;
          const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={idx}
              className={`rounded-[2px] ${
                isHead
                  ? "bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]"
                  : isBody
                  ? "bg-[#0891b2]"
                  : isFood
                  ? "bg-[#a78bfa] shadow-[0_0_8px_#a78bfa]"
                  : "bg-white/[0.03]"
              }`}
            />
          );
        })}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-black/85">
            <span className="text-sm font-semibold text-white">Game Over</span>
            <span className="mt-0.5 font-mono text-xs text-[#22d3ee]">
              Final Score: {score}
            </span>
          </div>
        )}
      </div>

      {/* On-screen controls + hint */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#94a3b8]">
          Use Arrow keys / WASD or D-pad
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => changeDirection(-1, 0)}
            className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/15"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={() => changeDirection(0, -1)}
            className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/15"
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => changeDirection(0, 1)}
            className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/15"
          >
            ▼
          </button>
          <button
            type="button"
            onClick={() => changeDirection(1, 0)}
            className="rounded border border-white/15 bg-white/5 px-2 py-1 text-[11px] hover:bg-white/15"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== BUILT-IN APP: TIC-TAC-TOE VS AI ==================== */
type Cell = "X" | "O" | null;

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): Cell {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function chooseAiMove(board: Cell[]): number {
  const empty = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return -1;

  // Win if possible
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = "O";
    if (checkWinner(copy) === "O") return idx;
  }
  // Block player win
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = "X";
    if (checkWinner(copy) === "X") return idx;
  }
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
  if (corners.length > 0) return corners[0];
  return empty[0];
}

function TicTacToeApp() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [scores, setScores] = useState({ player: 0, draws: 0, ai: 0 });
  const [aiThinking, setAiThinking] = useState(false);

  const winner = checkWinner(board);
  const isFull = board.every((c) => c !== null);
  const isFinished = winner !== null || isFull;

  const resetRound = () => {
    roomAudio.playTick();
    setBoard(Array(9).fill(null));
    setAiThinking(false);
  };

  const handleCellClick = (index: number) => {
    if (board[index] || isFinished || aiThinking) return;
    roomAudio.playTick();

    const afterPlayer = [...board];
    afterPlayer[index] = "X";
    setBoard(afterPlayer);

    const pWin = checkWinner(afterPlayer);
    if (pWin === "X") {
      setScores((s) => ({ ...s, player: s.player + 1 }));
      return;
    }
    if (afterPlayer.every((c) => c !== null)) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
      return;
    }

    setAiThinking(true);
    setTimeout(() => {
      const aiIdx = chooseAiMove(afterPlayer);
      if (aiIdx !== -1) {
        const afterAi = [...afterPlayer];
        afterAi[aiIdx] = "O";
        setBoard(afterAi);
        const aWin = checkWinner(afterAi);
        if (aWin === "O") {
          setScores((s) => ({ ...s, ai: s.ai + 1 }));
        } else if (afterAi.every((c) => c !== null)) {
          setScores((s) => ({ ...s, draws: s.draws + 1 }));
        }
      }
      setAiThinking(false);
    }, 220);
  };

  const statusText =
    winner === "X"
      ? "You win!"
      : winner === "O"
      ? "AI wins this round"
      : isFull
      ? "Draw match"
      : aiThinking
      ? "AI thinking..."
      : "Your turn (X)";

  return (
    <div className="flex h-full flex-col justify-between bg-[#080b13] p-3.5 text-xs text-[#f5f7fa]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-[#22d3ee]">You: {scores.player}</span>
          <span className="text-[#94a3b8]">Draws: {scores.draws}</span>
          <span className="text-[#a78bfa]">AI: {scores.ai}</span>
        </div>
        <button
          type="button"
          onClick={resetRound}
          className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] hover:bg-white/10"
        >
          <RotateCcw className="h-3 w-3" />
          New round
        </button>
      </div>

      <div className="mx-auto grid w-48 grid-cols-3 gap-2">
        {board.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleCellClick(idx)}
            className={`flex h-14 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-xl font-bold transition-colors hover:bg-white/[0.08] ${
              cell === "X"
                ? "text-[#22d3ee]"
                : cell === "O"
                ? "text-[#a78bfa]"
                : "text-transparent"
            }`}
          >
            {cell ?? "."}
          </button>
        ))}
      </div>

      <div className="text-center font-medium text-[#cbd5e1]">{statusText}</div>
    </div>
  );
}

/* ==================== MAIN WINDOWS 11 DESKTOP ==================== */
export function WindowsDesktop({
  isInteracting,
  onRequestInteract,
}: WindowsDesktopProps) {
  const [windows, setWindows] =
    useState<Record<AppId, WindowState>>(INITIAL_WINDOWS);
  const [startOpen, setStartOpen] = useState(false);
  const [topZ, setTopZ] = useState(20);
  const [focusedId, setFocusedId] = useState<AppId>("profile");
  const [clock, setClock] = useState({ time: "05:00", date: "12/07/2026" });

  const dragRef = useRef<{
    id: AppId;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock({
        time: now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        date: now.toLocaleDateString([], {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        }),
      });
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  const focusWindow = useCallback(
    (id: AppId) => {
      const nextZ = topZ + 1;
      setTopZ(nextZ);
      setFocusedId(id);
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], zIndex: nextZ, isMinimized: false },
      }));
    },
    [topZ]
  );

  const openApp = useCallback(
    (id: AppId) => {
      roomAudio.playTick();
      setStartOpen(false);
      const nextZ = topZ + 1;
      setTopZ(nextZ);
      setFocusedId(id);
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: nextZ },
      }));
    },
    [topZ]
  );

  const closeWindow = (id: AppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false },
    }));
  };

  const minimizeWindow = (id: AppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
  };

  const toggleMaximize = (id: AppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
  };

  const handleTitleMouseDown = (
    e: React.MouseEvent,
    id: AppId,
    win: WindowState
  ) => {
    if (win.isMaximized) return;
    focusWindow(id);
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      setWindows((prev) => {
        const w = prev[d.id];
        const maxX = Math.max(0, DESKTOP_W - w.width);
        const maxY = Math.max(0, DESKTOP_H - TASKBAR_H - 42);
        return {
          ...prev,
          [d.id]: {
            ...w,
            x: Math.max(0, Math.min(maxX, d.origX + dx)),
            y: Math.max(0, Math.min(maxY, d.origY + dy)),
          },
        };
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const desktopIcons: { id: AppId; label: string; icon: React.ReactNode }[] = [
    {
      id: "profile",
      label: "About Me",
      icon: <User className="h-6 w-6 text-[#38bdf8]" />,
    },
    {
      id: "terminal",
      label: "Terminal",
      icon: <TerminalIcon className="h-6 w-6 text-[#a78bfa]" />,
    },
    {
      id: "games",
      label: "Mini-Games",
      icon: <FolderKanban className="h-6 w-6 text-[#fbbf24]" />,
    },
  ];

  const taskbarApps: { id: AppId; label: string; icon: React.ReactNode }[] = [
    {
      id: "profile",
      label: "About Me",
      icon: <User className="h-4 w-4 text-[#38bdf8]" />,
    },
    {
      id: "terminal",
      label: "Terminal",
      icon: <TerminalIcon className="h-4 w-4 text-[#a78bfa]" />,
    },
    {
      id: "games",
      label: "Mini-Games",
      icon: <FolderKanban className="h-4 w-4 text-[#fbbf24]" />,
    },
    {
      id: "snake",
      label: "Neon Snake",
      icon: <Gamepad2 className="h-4 w-4 text-[#22d3ee]" />,
    },
    {
      id: "tictactoe",
      label: "Tic-Tac-Toe",
      icon: <Grid3X3 className="h-4 w-4 text-[#c4b5fd]" />,
    },
  ];

  return (
    <div
      data-lenis-prevent
      onClick={() => {
        if (!isInteracting) onRequestInteract?.();
      }}
      style={{ width: DESKTOP_W, height: DESKTOP_H }}
      className="os-wake-reveal relative overflow-hidden bg-[#070b14] text-[#f5f7fa] select-none"
    >
      {/* Windows 11 Bloom Dark Wallpaper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_42%,rgba(37,99,235,0.48),transparent_58%),radial-gradient(ellipse_at_35%_62%,rgba(34,211,238,0.24),transparent_52%),radial-gradient(ellipse_at_72%_30%,rgba(139,92,246,0.30),transparent_50%),radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.18),transparent_38%)]"
      />
      <div
        aria-hidden="true"
        className="os-scan-sweep pointer-events-none absolute inset-x-0 top-0 z-[250] h-24 bg-gradient-to-b from-transparent via-[#22d3ee]/16 to-transparent"
      />

      {/* Desktop Shortcuts */}
      <div className="relative z-10 flex w-24 flex-col gap-2 p-3">
        {desktopIcons.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openApp(item.id);
            }}
            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-2 text-center transition-colors hover:border-white/15 hover:bg-white/10"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              {item.icon}
            </div>
            <span className="text-[11px] font-medium leading-tight text-white drop-shadow">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Open Windows */}
      {(Object.values(windows) as WindowState[]).map((win) => {
        if (!win.isOpen || win.isMinimized) return null;
        const isMax = win.isMaximized;
        return (
          <div
            key={win.id}
            onMouseDown={() => focusWindow(win.id)}
            style={{
              left: isMax ? 0 : win.x,
              top: isMax ? 0 : win.y,
              width: isMax ? DESKTOP_W : win.width,
              height: isMax ? DESKTOP_H - TASKBAR_H : win.height,
              zIndex: win.zIndex,
            }}
            className={`absolute flex flex-col overflow-hidden border bg-[#0b101b]/90 shadow-[0_18px_42px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md ${
              isMax ? "rounded-none" : "rounded-xl"
            } ${
              focusedId === win.id
                ? "border-[#38bdf8]/50"
                : "border-white/12"
            }`}
          >
            {/* Title Bar */}
            <div
              onMouseDown={(e) => handleTitleMouseDown(e, win.id, win)}
              className="flex h-9 shrink-0 cursor-grab items-center justify-between border-b border-white/10 bg-white/[0.04] px-3 active:cursor-grabbing"
            >
              <span className="text-xs font-medium text-[#e2e8f0]">
                {win.title}
              </span>
              <div
                className="flex items-center gap-1"
                onMouseDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  aria-label="Minimize window"
                  onClick={() => minimizeWindow(win.id)}
                  className="rounded p-1.5 text-[#94a3b8] hover:bg-white/10 hover:text-white"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label="Maximize window"
                  onClick={() => toggleMaximize(win.id)}
                  className="rounded p-1.5 text-[#94a3b8] hover:bg-white/10 hover:text-white"
                >
                  {isMax ? (
                    <Minimize2 className="h-3 w-3" />
                  ) : (
                    <Maximize2 className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Close window"
                  onClick={() => closeWindow(win.id)}
                  className="rounded p-1.5 text-[#94a3b8] hover:bg-red-500/80 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Window Content */}
            <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto">
              {win.id === "profile" && (
                <div className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22d3ee]/35 bg-[#22d3ee]/10 px-3 py-1 text-[11px] font-medium text-[#22d3ee]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#22d3ee]" />
                        {PORTFOLIO_DATA.profile.availability}
                      </span>
                      <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                        {PORTFOLIO_DATA.profile.name}
                      </h2>
                      <p className="text-sm font-medium text-[#c4b5fd]">
                        {PORTFOLIO_DATA.profile.role}
                      </p>
                    </div>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#cbd5e1]">
                      {PORTFOLIO_DATA.profile.location}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#cbd5e1]">
                    {PORTFOLIO_DATA.profile.bio}
                  </p>

                  <div className="grid grid-cols-3 gap-3">
                    {PORTFOLIO_DATA.profile.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
                      >
                        <div className="text-[11px] text-[#94a3b8]">
                          {spec.label}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-white">
                          {spec.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openApp("terminal")}
                      className="rounded-lg bg-[#22d3ee] px-3.5 py-1.5 text-xs font-semibold text-[#050507] hover:bg-[#67e8f9]"
                    >
                      Open Terminal
                    </button>
                    <button
                      type="button"
                      onClick={() => openApp("games")}
                      className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                    >
                      Play Mini-Games
                    </button>
                  </div>
                </div>
              )}

              {win.id === "terminal" && <TerminalApp />}

              {win.id === "games" && (
                <div className="space-y-4 p-5">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Mini-Games Arcade
                    </h3>
                    <p className="text-xs text-[#94a3b8]">
                      Launch a built-in game window inside Windows 11
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => openApp("snake")}
                      className="flex flex-col items-start gap-2 rounded-xl border border-white/12 bg-white/[0.04] p-4 text-left transition-colors hover:border-[#22d3ee]/50 hover:bg-white/[0.08]"
                    >
                      <Gamepad2 className="h-6 w-6 text-[#22d3ee]" />
                      <div>
                        <div className="text-sm font-semibold text-white">
                          Neon Snake
                        </div>
                        <div className="text-xs text-[#94a3b8]">
                          Arrow keys, WASD, or touch pad
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => openApp("tictactoe")}
                      className="flex flex-col items-start gap-2 rounded-xl border border-white/12 bg-white/[0.04] p-4 text-left transition-colors hover:border-[#a78bfa]/50 hover:bg-white/[0.08]"
                    >
                      <Grid3X3 className="h-6 w-6 text-[#a78bfa]" />
                      <div>
                        <div className="text-sm font-semibold text-white">
                          Tic-Tac-Toe vs AI
                        </div>
                        <div className="text-xs text-[#94a3b8]">
                          Tactical grid match with live score
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {win.id === "snake" && (
                <NeonSnakeApp isFocused={focusedId === "snake" && isInteracting} />
              )}

              {win.id === "tictactoe" && <TicTacToeApp />}
            </div>
          </div>
        );
      })}

      {/* Start Menu */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            bottom: 52,
            left: "50%",
            transform: "translateX(-50%)",
            width: 380,
            zIndex: 200,
            backgroundColor: "rgba(15, 22, 38, 0.98)",
          }}
          className="absolute rounded-2xl border border-[#38bdf8]/35 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
        >
          <div className="mb-3 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#94a3b8]">
            Pinned apps
          </div>
          <div className="grid grid-cols-3 gap-2">
            {taskbarApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => openApp(app.id)}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-transparent p-2.5 text-center transition-colors hover:border-white/15 hover:bg-white/10"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/8">
                  {app.icon}
                </div>
                <span className="text-[11px] font-medium text-white">
                  {app.label}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#cbd5e1]">
            <span className="font-medium">{PORTFOLIO_DATA.profile.name}</span>
            <span className="text-[11px] text-[#22d3ee]">Windows 11 Dark</span>
          </div>
        </div>
      )}

      {/* Windows 11 Centered Taskbar */}
      <div
        style={{ height: TASKBAR_H, zIndex: 95 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/10 bg-[#080c15]/88 px-3 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="w-28 text-[11px] font-medium text-[#94a3b8]">
          {isInteracting ? "OS Active" : "Click to interact"}
        </div>

        {/* Centered Start + App Icons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Start menu"
            onClick={() => {
              roomAudio.playTick();
              setStartOpen((s) => !s);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              startOpen ? "bg-white/15" : "hover:bg-white/10"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#38bdf8]">
              <rect x="2" y="2" width="9" height="9" rx="1" />
              <rect x="13" y="2" width="9" height="9" rx="1" />
              <rect x="2" y="13" width="9" height="9" rx="1" />
              <rect x="13" y="13" width="9" height="9" rx="1" />
            </svg>
          </button>

          {taskbarApps.map((app) => {
            const win = windows[app.id];
            const isActive = win.isOpen && !win.isMinimized;
            return (
              <button
                key={app.id}
                type="button"
                title={app.label}
                onClick={() => {
                  if (win.isOpen && !win.isMinimized && focusedId === app.id) {
                    minimizeWindow(app.id);
                  } else {
                    openApp(app.id);
                  }
                }}
                className={`relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  win.isOpen ? "bg-white/10" : "hover:bg-white/10"
                }`}
              >
                {app.icon}
                {win.isOpen && (
                  <span
                    className={`absolute bottom-0.5 h-[2px] rounded-full transition-all ${
                      isActive ? "w-4 bg-[#38bdf8]" : "w-1.5 bg-[#94a3b8]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* System Tray: Wi-Fi, Volume, Clock/Date */}
        <div className="flex items-center gap-2.5 text-[11px] text-[#cbd5e1]">
          <Wifi className="h-3.5 w-3.5 text-[#cbd5e1]" />
          <Volume2 className="h-3.5 w-3.5 text-[#cbd5e1]" />
          <div className="flex flex-col items-end leading-tight">
            <span className="font-medium tabular-nums text-white">
              {clock.time}
            </span>
            <span className="text-[10px] tabular-nums text-[#94a3b8]">
              {clock.date}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
