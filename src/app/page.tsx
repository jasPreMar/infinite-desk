"use client";

import { useState, useCallback, useRef, useEffect, lazy, Suspense, memo } from "react";
import { useCanvas } from "./useCanvas";
import MenuBar from "@/components/MenuBar";
import Window from "@/components/Window";
import DesktopIcon from "@/components/DesktopIcon";
import ContextMenu from "@/components/ContextMenu";
import BootSequence from "@/components/BootSequence";
import ScrollHint from "@/components/ScrollHint";
import type { IconType } from "@/components/DesktopIcon";
import type { MenuItem, Menu } from "@/components/MenuBar";
import type { ContextMenuItem } from "@/components/ContextMenu";

const Calculator = lazy(() => import("@/components/apps/Calculator"));
const NotePad = lazy(() => import("@/components/apps/NotePad"));
const Puzzle = lazy(() => import("@/components/apps/Puzzle"));
const AlarmClock = lazy(() => import("@/components/apps/AlarmClock"));
const PaintApp = lazy(() => import("@/components/apps/PaintApp"));
const TextEditor = lazy(() => import("@/components/apps/TextEditor"));

// Grid snap constants
const GRID_SIZE = 120;

function snapToGrid(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.round(x / GRID_SIZE) * GRID_SIZE + 40,
    y: Math.round(y / GRID_SIZE) * GRID_SIZE + 60,
  };
}

interface DesktopIconData {
  id: string;
  type: IconType;
  label: string;
  x: number;
  y: number;
}

interface WindowState {
  id: string;
  title: string;
  appType: IconType;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

const initialIcons: DesktopIconData[] = [
  // Right column — classic Mac desktop layout
  { id: "system-disk", type: "floppy", label: "System Disk", x: 40, y: 60 },
  { id: "documents", type: "folder", label: "Documents", x: 40, y: 180 },
  { id: "calculator", type: "calculator", label: "Calculator", x: 40, y: 300 },
  { id: "macwrite", type: "text-editor", label: "MacWrite", x: 40, y: 420 },
  { id: "macpaint", type: "paint", label: "MacPaint", x: 40, y: 540 },
  { id: "notepad", type: "notepad", label: "Note Pad", x: 40, y: 660 },
  // Trash — bottom of the column
  { id: "trash", type: "trash-empty", label: "Trash", x: 40, y: 820 },

  // === Discovery icons — placed beyond the initial viewport ===
  // Off-screen right
  { id: "secret-docs", type: "folder", label: "Secret Plans", x: 1200, y: 120 },
  { id: "readme", type: "document", label: "Read Me", x: 1200, y: 260 },
  // Off-screen left
  { id: "puzzle", type: "puzzle", label: "Puzzle", x: -300, y: 200 },
  { id: "alarm", type: "alarm-clock", label: "Alarm Clock", x: -300, y: 360 },
  // Off-screen below
  { id: "backup-disk", type: "floppy", label: "Backup", x: 500, y: 1100 },
  { id: "games-folder", type: "folder", label: "Games", x: 650, y: 1100 },
  // Off-screen above
  { id: "system-folder", type: "folder", label: "System Folder", x: 500, y: -200 },
];

const defaultWindowSizes: Partial<Record<IconType, { width: number; height: number }>> = {
  folder: { width: 400, height: 300 },
  floppy: { width: 400, height: 300 },
  calculator: { width: 280, height: 380 },
  "text-editor": { width: 520, height: 400 },
  paint: { width: 560, height: 420 },
  notepad: { width: 400, height: 360 },
  puzzle: { width: 340, height: 340 },
  "alarm-clock": { width: 300, height: 260 },
};

let nextZIndex = 2;
let windowCounter = 0;

// Desk accessory definitions for the Apple menu
const deskAccessories: { label: string; iconId: string; type: IconType; title: string }[] = [
  { label: "Calculator", iconId: "da-calculator", type: "calculator", title: "Calculator" },
  { label: "Note Pad", iconId: "da-notepad", type: "notepad", title: "Note Pad" },
  { label: "Puzzle", iconId: "da-puzzle", type: "puzzle", title: "Puzzle" },
  { label: "Alarm Clock", iconId: "da-alarm", type: "alarm-clock", title: "Alarm Clock" },
];

export default function Home() {
  const [booting, setBooting] = useState(true);
  const { containerRef, offsetRef } = useCanvas();
  const [icons, setIcons] = useState<DesktopIconData[]>(initialIcons);
  const [selectedIcons, setSelectedIcons] = useState<Set<string>>(new Set());
  const [activeWindowId, setActiveWindowId] = useState<string | null>("welcome");
  const [windows, setWindows] = useState<WindowState[]>([
    {
      id: "welcome",
      title: "Welcome to Macintosh",
      appType: "folder",
      x: 200,
      y: 100,
      width: 520,
      height: 360,
      zIndex: 1,
    },
  ]);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    iconId: string;
    items: ContextMenuItem[];
  } | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const [shutDown, setShutDown] = useState(false);

  // Drag state — use refs to avoid re-renders during drag
  const dragState = useRef<{
    active: boolean;
    iconId: string;
    startMouseX: number;
    startMouseY: number;
    startPositions: Map<string, { x: number; y: number }>;
    moved: boolean;
  } | null>(null);

  // Window management callbacks
  const bringToFront = useCallback((id: string) => {
    const z = nextZIndex++;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: z } : w))
    );
    setActiveWindowId(id);
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((prev) => (prev === id ? null : prev));
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  }, []);

  const resizeWindow = useCallback((id: string, width: number, height: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, width, height } : w))
    );
  }, []);

  const openDeskAccessory = useCallback((da: typeof deskAccessories[number]) => {
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === da.iconId);
      if (existing) {
        const z = nextZIndex++;
        setActiveWindowId(da.iconId);
        return prev.map((w) => (w.id === da.iconId ? { ...w, zIndex: z } : w));
      }
      const size = defaultWindowSizes[da.type] ?? { width: 400, height: 300 };
      const z = nextZIndex++;
      setActiveWindowId(da.iconId);
      return [
        ...prev,
        {
          id: da.iconId,
          title: da.title,
          appType: da.type,
          x: 180 + (++windowCounter % 8) * 30,
          y: 80 + (windowCounter % 8) * 30,
          width: size.width,
          height: size.height,
          zIndex: z,
        },
      ];
    });
  }, []);

  const openWindowForIcon = useCallback((iconData: DesktopIconData) => {
    if (iconData.id === "trash") return;

    // Check if a window for this icon is already open
    const existing = windows.find((w) => w.id === iconData.id);
    if (existing) {
      bringToFront(existing.id);
      return;
    }

    const size = defaultWindowSizes[iconData.type] ?? { width: 400, height: 300 };
    const z = nextZIndex++;
    const id = iconData.id;

    const newWindow: WindowState = {
      id,
      title: iconData.label,
      appType: iconData.type,
      x: 180 + (++windowCounter % 8) * 30,
      y: 80 + (windowCounter % 8) * 30,
      width: size.width,
      height: size.height,
      zIndex: z,
    };

    setWindows((prev) => [...prev, newWindow]);
    setActiveWindowId(id);
  }, [windows, bringToFront]);

  const moveToTrash = useCallback((iconId: string) => {
    if (iconId === "trash") return;
    setIcons((prev) => {
      const updated = prev.filter((i) => i.id !== iconId);
      return updated.map((i) =>
        i.id === "trash" ? { ...i, type: "trash-full" as IconType } : i
      );
    });
    setSelectedIcons((prev) => {
      const next = new Set(prev);
      next.delete(iconId);
      return next;
    });
  }, []);

  const deactivateAllWindows = useCallback(() => {
    setActiveWindowId(null);
  }, []);

  // --- Special menu actions ---
  const cleanUpDesktop = useCallback(() => {
    setIcons((prev) => {
      const sorted = [...prev].sort((a, b) => {
        if (a.id === "trash") return 1;
        if (b.id === "trash") return -1;
        return a.label.localeCompare(b.label);
      });
      return sorted.map((icon, i) => {
        if (icon.id === "trash") {
          return { ...icon, x: 40, y: 820 };
        }
        const col = Math.floor(i / 7);
        const row = i % 7;
        return {
          ...icon,
          x: 40 + col * GRID_SIZE,
          y: 60 + row * GRID_SIZE,
        };
      });
    });
  }, []);

  const emptyTrash = useCallback(() => {
    setIcons((prev) =>
      prev.map((i) =>
        i.id === "trash" ? { ...i, type: "trash-empty" as IconType } : i
      )
    );
  }, []);

  // --- Apple menu items ---
  const appleMenuItems: MenuItem[] = [
    { label: "About Infinite Desk...", action: () => setShowAbout(true) },
    { divider: true, label: "" },
    ...deskAccessories.map((da) => ({
      label: da.label,
      action: () => openDeskAccessory(da),
    })),
    { divider: true, label: "" },
    { label: "Scrapbook", disabled: true },
    { label: "Key Caps", disabled: true },
  ];

  // --- Context-sensitive menus ---
  const activeWindow = windows.find((w) => w.id === activeWindowId);
  const activeAppType = activeWindow?.appType;

  const finderMenus: Menu[] = [
    {
      title: "File",
      items: [
        { label: "New Folder", shortcut: "⌘N" },
        { label: "Open", shortcut: "⌘O" },
        { label: "Print", shortcut: "⌘P" },
        { label: "Close", shortcut: "⌘W", action: () => { if (activeWindowId) closeWindow(activeWindowId); } },
        { divider: true, label: "" },
        { label: "Eject", shortcut: "⌘E" },
      ],
    },
    {
      title: "Edit",
      items: [
        { label: "Undo", shortcut: "⌘Z" },
        { divider: true, label: "" },
        { label: "Cut", shortcut: "⌘X" },
        { label: "Copy", shortcut: "⌘C" },
        { label: "Paste", shortcut: "⌘V" },
        { label: "Clear" },
        { label: "Select All", shortcut: "⌘A" },
      ],
    },
    {
      title: "View",
      items: [
        { label: "by Small Icon" },
        { label: "by Icon" },
        { label: "by Name" },
        { label: "by Date" },
        { label: "by Size" },
        { label: "by Kind" },
      ],
    },
    {
      title: "Special",
      items: [
        { label: "Clean Up Desktop", action: cleanUpDesktop },
        { label: "Empty Trash", action: emptyTrash },
        { divider: true, label: "" },
        { label: "Restart", action: () => window.location.reload() },
        { label: "Shut Down", action: () => setShutDown(true) },
      ],
    },
  ];

  const textEditorMenus: Menu[] = [
    {
      title: "File",
      items: [
        { label: "New", shortcut: "⌘N" },
        { label: "Close", shortcut: "⌘W", action: () => { if (activeWindowId) closeWindow(activeWindowId); } },
      ],
    },
    {
      title: "Edit",
      items: [
        { label: "Undo", shortcut: "⌘Z" },
        { divider: true, label: "" },
        { label: "Cut", shortcut: "⌘X" },
        { label: "Copy", shortcut: "⌘C" },
        { label: "Paste", shortcut: "⌘V" },
        { divider: true, label: "" },
        { label: "Select All", shortcut: "⌘A" },
      ],
    },
    {
      title: "Font",
      items: [
        { label: "Chicago" },
        { label: "Geneva" },
        { label: "Monaco" },
        { label: "New York" },
      ],
    },
    {
      title: "Style",
      items: [
        { label: "Plain Text" },
        { label: "Bold", shortcut: "⌘B" },
        { label: "Italic", shortcut: "⌘I" },
        { label: "Underline", shortcut: "⌘U" },
      ],
    },
  ];

  const paintMenus: Menu[] = [
    {
      title: "File",
      items: [
        { label: "New", shortcut: "⌘N" },
        { label: "Close", shortcut: "⌘W", action: () => { if (activeWindowId) closeWindow(activeWindowId); } },
      ],
    },
    {
      title: "Edit",
      items: [
        { label: "Undo", shortcut: "⌘Z" },
        { divider: true, label: "" },
        { label: "Cut", shortcut: "⌘X" },
        { label: "Copy", shortcut: "⌘C" },
        { label: "Paste", shortcut: "⌘V" },
        { label: "Clear" },
      ],
    },
    {
      title: "Goodies",
      items: [
        { label: "Grid" },
        { label: "FatBits" },
        { label: "Edit Pattern" },
      ],
    },
  ];

  const getMenusForActiveApp = (): Menu[] => {
    if (activeAppType === "text-editor") return textEditorMenus;
    if (activeAppType === "paint") return paintMenus;
    return finderMenus;
  };

  const getAppName = (): string => {
    if (activeAppType === "text-editor") return "MacWrite";
    if (activeAppType === "paint") return "MacPaint";
    return "Finder";
  };

  // --- Keyboard shortcuts ---
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!e.metaKey) return;

      const key = e.key.toLowerCase();

      switch (key) {
        case "w": {
          e.preventDefault();
          if (activeWindowId) closeWindow(activeWindowId);
          break;
        }
        case "q": {
          e.preventDefault();
          setWindows([]);
          setActiveWindowId(null);
          break;
        }
        case "n": {
          e.preventDefault();
          if (activeAppType === "text-editor" || activeAppType === "paint") {
            const z = nextZIndex++;
            const id = `new-${Date.now()}`;
            const appType = activeAppType;
            const size = defaultWindowSizes[appType] ?? { width: 400, height: 300 };
            setWindows((prev) => [
              ...prev,
              {
                id,
                title: "Untitled",
                appType,
                x: 180 + (++windowCounter % 8) * 30,
                y: 80 + (windowCounter % 8) * 30,
                width: size.width,
                height: size.height,
                zIndex: z,
              },
            ]);
            setActiveWindowId(id);
          }
          break;
        }
        // ⌘C, ⌘X, ⌘V, ⌘Z, ⌘A — pass through to browser for native text handling
        default:
          break;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeWindowId, activeAppType, closeWindow]);

  const handleDesktopClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedIcons(new Set());
      deactivateAllWindows();
    }
    setContextMenu(null);
  };

  const handleIconMouseDown = (e: React.MouseEvent, iconId: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setContextMenu(null);
    deactivateAllWindows();

    // Selection logic
    let currentSelected = selectedIcons;
    if (e.shiftKey) {
      const next = new Set(selectedIcons);
      if (next.has(iconId)) {
        next.delete(iconId);
      } else {
        next.add(iconId);
      }
      setSelectedIcons(next);
      currentSelected = next;
    } else if (!selectedIcons.has(iconId)) {
      const next = new Set([iconId]);
      setSelectedIcons(next);
      currentSelected = next;
    }

    // Start drag tracking
    const dragged = currentSelected.has(iconId) ? currentSelected : new Set([iconId]);
    const startPositions = new Map<string, { x: number; y: number }>();
    icons.forEach((i) => {
      if (dragged.has(i.id)) {
        startPositions.set(i.id, { x: i.x, y: i.y });
      }
    });

    dragState.current = {
      active: true,
      iconId,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startPositions,
      moved: false,
    };

    const handleMouseMove = (me: MouseEvent) => {
      if (!dragState.current) return;
      const dx = me.clientX - dragState.current.startMouseX;
      const dy = me.clientY - dragState.current.startMouseY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragState.current.moved = true;
      }
      if (!dragState.current.moved) return;

      setIcons((prev) =>
        prev.map((icon) => {
          const start = dragState.current?.startPositions.get(icon.id);
          if (!start) return icon;
          return { ...icon, x: start.x + dx, y: start.y + dy };
        })
      );
    };

    const handleMouseUp = (me: MouseEvent) => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      if (dragState.current?.moved) {
        // Snap to grid & check trash drop
        setIcons((prev) => {
          const trashIcon = prev.find((i) => i.id === "trash");
          let result = prev.map((icon) => {
            const start = dragState.current?.startPositions.get(icon.id);
            if (!start) return icon;
            const dx = me.clientX - dragState.current!.startMouseX;
            const dy = me.clientY - dragState.current!.startMouseY;
            const snapped = snapToGrid(start.x + dx, start.y + dy);
            return { ...icon, x: snapped.x, y: snapped.y };
          });

          // Check if any dragged icon overlaps the trash
          if (trashIcon) {
            const draggedIds = Array.from(dragState.current!.startPositions.keys());
            const nonTrashDragged = draggedIds.filter((id) => id !== "trash");
            const currentTrash = result.find((i) => i.id === "trash")!;
            const droppedOnTrash = nonTrashDragged.some((id) => {
              const icon = result.find((i) => i.id === id);
              if (!icon) return false;
              return (
                Math.abs(icon.x - currentTrash.x) < 80 &&
                Math.abs(icon.y - currentTrash.y) < 80
              );
            });

            if (droppedOnTrash && nonTrashDragged.length > 0) {
              result = result.filter((i) => !nonTrashDragged.includes(i.id));
              result = result.map((i) =>
                i.id === "trash" ? { ...i, type: "trash-full" as IconType } : i
              );
              setSelectedIcons(new Set());
            }
          }
          return result;
        });
      } else {
        // It was a click, not a drag
        if (!me.shiftKey) {
          setSelectedIcons(new Set([dragState.current!.iconId]));
        }
      }

      dragState.current = null;
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleIconTouchStart = (e: React.TouchEvent, iconId: string) => {
    if (e.touches.length !== 1) return;
    e.stopPropagation();
    setContextMenu(null);
    deactivateAllWindows();

    // Selection logic (no shift key on touch)
    let currentSelected = selectedIcons;
    if (!selectedIcons.has(iconId)) {
      const next = new Set([iconId]);
      setSelectedIcons(next);
      currentSelected = next;
    }

    // Start drag tracking
    const dragged = currentSelected.has(iconId) ? currentSelected : new Set([iconId]);
    const startPositions = new Map<string, { x: number; y: number }>();
    icons.forEach((i) => {
      if (dragged.has(i.id)) {
        startPositions.set(i.id, { x: i.x, y: i.y });
      }
    });

    const touch = e.touches[0];
    dragState.current = {
      active: true,
      iconId,
      startMouseX: touch.clientX,
      startMouseY: touch.clientY,
      startPositions,
      moved: false,
    };

    const handleTouchMove = (te: TouchEvent) => {
      if (!dragState.current || te.touches.length !== 1) return;
      te.preventDefault();
      const touch = te.touches[0];
      const dx = touch.clientX - dragState.current.startMouseX;
      const dy = touch.clientY - dragState.current.startMouseY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragState.current.moved = true;
      }
      if (!dragState.current.moved) return;

      setIcons((prev) =>
        prev.map((icon) => {
          const start = dragState.current?.startPositions.get(icon.id);
          if (!start) return icon;
          return { ...icon, x: start.x + dx, y: start.y + dy };
        })
      );
    };

    const handleTouchEnd = (te: TouchEvent) => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("touchcancel", handleTouchEnd);

      if (dragState.current?.moved) {
        // Use last known touch position for snap
        const lastTouch = te.changedTouches?.[0];
        const endX = lastTouch ? lastTouch.clientX : dragState.current.startMouseX;
        const endY = lastTouch ? lastTouch.clientY : dragState.current.startMouseY;

        setIcons((prev) => {
          const trashIcon = prev.find((i) => i.id === "trash");
          let result = prev.map((icon) => {
            const start = dragState.current?.startPositions.get(icon.id);
            if (!start) return icon;
            const dx = endX - dragState.current!.startMouseX;
            const dy = endY - dragState.current!.startMouseY;
            const snapped = snapToGrid(start.x + dx, start.y + dy);
            return { ...icon, x: snapped.x, y: snapped.y };
          });

          // Check if any dragged icon overlaps the trash
          if (trashIcon) {
            const draggedIds = Array.from(dragState.current!.startPositions.keys());
            const nonTrashDragged = draggedIds.filter((id) => id !== "trash");
            const currentTrash = result.find((i) => i.id === "trash")!;
            const droppedOnTrash = nonTrashDragged.some((id) => {
              const icon = result.find((i) => i.id === id);
              if (!icon) return false;
              return (
                Math.abs(icon.x - currentTrash.x) < 80 &&
                Math.abs(icon.y - currentTrash.y) < 80
              );
            });

            if (droppedOnTrash && nonTrashDragged.length > 0) {
              result = result.filter((i) => !nonTrashDragged.includes(i.id));
              result = result.map((i) =>
                i.id === "trash" ? { ...i, type: "trash-full" as IconType } : i
              );
              setSelectedIcons(new Set());
            }
          }
          return result;
        });
      } else {
        // It was a tap, not a drag — select the icon
        setSelectedIcons(new Set([dragState.current!.iconId]));
      }

      dragState.current = null;
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);
    document.addEventListener("touchcancel", handleTouchEnd);
  };

  const handleIconDoubleClick = (iconId: string) => {
    const icon = icons.find((i) => i.id === iconId);
    if (icon) openWindowForIcon(icon);
  };

  const handleIconContextMenu = (e: React.MouseEvent, iconId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedIcons.has(iconId)) {
      setSelectedIcons(new Set([iconId]));
    }

    const icon = icons.find((i) => i.id === iconId);
    const items: ContextMenuItem[] = [
      {
        label: "Open",
        action: () => {
          if (icon) openWindowForIcon(icon);
        },
      },
      { label: "Get Info", action: () => {} },
      { divider: true, label: "" },
      {
        label: "Move to Trash",
        disabled: iconId === "trash",
        action: () => moveToTrash(iconId),
      },
    ];

    setContextMenu({ x: e.clientX, y: e.clientY, iconId, items });
  };

  const handleBootComplete = useCallback(() => setBooting(false), []);

  // --- Shut Down screen ---
  if (shutDown) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "#fff",
            border: "4px solid #000",
            borderRadius: 8,
            padding: "32px 48px",
            fontFamily: "var(--font-chicago)",
            fontSize: 24,
            textAlign: "center",
            boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          }}
        >
          <p style={{ margin: 0 }}>It is now safe to turn off</p>
          <p style={{ margin: 0 }}>your Macintosh.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mac-desktop"
      style={{ width: "100vw", height: "100vh" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {booting && <BootSequence onComplete={handleBootComplete} />}
      {!booting && <ScrollHint />}
      <MenuBar
        appName={getAppName()}
        menus={getMenusForActiveApp()}
        appleMenuItems={appleMenuItems}
      />

      <div
        ref={containerRef}
        className="absolute top-0 left-0"
        style={{ willChange: "transform" }}
        onClick={handleDesktopClick}
      >
        {/* Desktop Icons */}
        {icons.map((icon) => (
          <div
            key={icon.id}
            style={{
              position: "absolute",
              left: icon.x,
              top: icon.y,
              touchAction: "none",
            }}
            onMouseDown={(e) => handleIconMouseDown(e, icon.id)}
            onTouchStart={(e) => handleIconTouchStart(e, icon.id)}
            onDoubleClick={() => handleIconDoubleClick(icon.id)}
            onContextMenu={(e) => handleIconContextMenu(e, icon.id)}
          >
            <DesktopIcon
              type={icon.type}
              label={icon.label}
              selected={selectedIcons.has(icon.id)}
            />
          </div>
        ))}

        {/* Windows */}
        {windows.map((win) => (
          <Window
            key={win.id}
            title={win.title}
            x={win.x}
            y={win.y}
            width={win.width}
            height={win.height}
            zIndex={win.zIndex}
            active={activeWindowId === win.id}
            canvasOffsetRef={offsetRef}
            scrollable={win.appType !== "paint"}
            onClose={() => closeWindow(win.id)}
            onFocus={() => bringToFront(win.id)}
            onMove={(x, y) => moveWindow(win.id, x, y)}
            onResize={(w, h) => resizeWindow(win.id, w, h)}
          >
            <WindowContent appType={win.appType} title={win.title} />
          </Window>
        ))}
      </div>

      {/* About Dialog */}
      {showAbout && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 20000,
            backgroundColor: "rgba(0,0,0,0.3)",
          }}
          onClick={() => setShowAbout(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#fff",
              border: "4px solid #000",
              borderRadius: 8,
              padding: "24px 32px",
              fontFamily: "var(--font-chicago)",
              fontSize: 20,
              textAlign: "center",
              boxShadow: "6px 6px 0 #000",
              maxWidth: 420,
            }}
          >
            <p style={{ fontSize: 28, fontWeight: "bold", margin: "0 0 16px" }}>
              Infinite Desk
            </p>
            <p style={{ margin: "0 0 8px", fontFamily: "var(--font-geneva)" }}>
              A Classic Macintosh Desktop Experience
            </p>
            <p style={{ margin: "0 0 8px", fontFamily: "var(--font-geneva)" }}>
              Explore an infinite canvas of nostalgia.
            </p>
            <p style={{ margin: "0 0 16px", fontFamily: "var(--font-geneva)", fontSize: 16, color: "#666" }}>
              Built with Next.js
            </p>
            <button
              onClick={() => setShowAbout(false)}
              style={{
                fontFamily: "var(--font-chicago)",
                fontSize: 20,
                padding: "6px 32px",
                border: "2px solid #000",
                borderRadius: 6,
                backgroundColor: "#fff",
                cursor: "pointer",
                boxShadow: "2px 2px 0 #000",
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Context Menu — rendered at fixed position above canvas */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenu.items}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

const WindowContent = memo(function WindowContent({ appType, title }: { appType: IconType; title: string }) {
  if (appType === "paint") return <Suspense fallback={<LoadingFallback />}><PaintApp /></Suspense>;
  if (appType === "notepad") return <Suspense fallback={<LoadingFallback />}><NotePad /></Suspense>;
  if (appType === "puzzle") return <Suspense fallback={<LoadingFallback />}><Puzzle /></Suspense>;
  if (appType === "alarm-clock") return <Suspense fallback={<LoadingFallback />}><AlarmClock /></Suspense>;

  return (
    <div
      style={{
        fontFamily: "var(--font-geneva)",
        fontSize: 20,
        lineHeight: 1.6,
      }}
    >
      <p
        style={{
          fontFamily: "var(--font-chicago)",
          fontSize: 24,
          fontWeight: "bold",
          marginBottom: 16,
        }}
      >
        {title}
      </p>
      {appType === "folder" && (
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          <DesktopIcon type="folder" label="Empty Folder" />
          <DesktopIcon type="document" label="Read Me" />
          <DesktopIcon type="floppy" label="Disk Copy" />
        </div>
      )}
      {appType === "floppy" && (
        <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          <DesktopIcon type="document" label="System" />
          <DesktopIcon type="folder" label="Utilities" />
        </div>
      )}
      {appType === "calculator" && <Suspense fallback={<LoadingFallback />}><Calculator /></Suspense>}
      {appType === "text-editor" && <Suspense fallback={<LoadingFallback />}><TextEditor /></Suspense>}
    </div>
  );
});

function LoadingFallback() {
  return (
    <div style={{ padding: 16, fontFamily: "var(--font-geneva)", fontSize: 18 }}>
      Loading…
    </div>
  );
}
