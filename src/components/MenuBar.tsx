'use client';

import { useState, useRef, useEffect } from 'react';

interface MenuItem {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  divider?: boolean;
  action?: () => void;
}

interface Menu {
  title: string;
  items: MenuItem[];
}

export type { MenuItem, Menu };

interface MenuBarProps {
  appName?: string;
  menus?: Menu[];
  appleMenuItems?: MenuItem[];
  onMenuAction?: (menuTitle: string, itemLabel: string) => void;
}

const defaultMenus: Menu[] = [
  {
    title: 'File',
    items: [
      { label: 'New Folder', shortcut: '⌘N' },
      { label: 'Open', shortcut: '⌘O' },
      { label: 'Print', shortcut: '⌘P' },
      { label: 'Close', shortcut: '⌘W' },
      { divider: true, label: '' },
      { label: 'Eject', shortcut: '⌘E' },
    ],
  },
  {
    title: 'Edit',
    items: [
      { label: 'Undo', shortcut: '⌘Z' },
      { divider: true, label: '' },
      { label: 'Cut', shortcut: '⌘X' },
      { label: 'Copy', shortcut: '⌘C' },
      { label: 'Paste', shortcut: '⌘V' },
      { label: 'Clear' },
      { label: 'Select All', shortcut: '⌘A' },
    ],
  },
  {
    title: 'View',
    items: [
      { label: 'by Small Icon' },
      { label: 'by Icon' },
      { label: 'by Name' },
      { label: 'by Date' },
      { label: 'by Size' },
      { label: 'by Kind' },
    ],
  },
  {
    title: 'Special',
    items: [
      { label: 'Clean Up Selection' },
      { label: 'Empty Trash' },
      { label: 'Erase Disk' },
      { label: 'Set Startup...' },
    ],
  },
];

const defaultAppleMenuItems: MenuItem[] = [
  { label: 'About This Macintosh...' },
  { divider: true, label: '' },
  { label: 'Scrapbook', disabled: true },
  { label: 'Alarm Clock' },
  { label: 'Note Pad' },
  { label: 'Calculator' },
  { label: 'Key Caps', disabled: true },
  { label: 'Control Panel', disabled: true },
];

export default function MenuBar({
  appName = 'Finder',
  menus = defaultMenus,
  appleMenuItems = defaultAppleMenuItems,
  onMenuAction,
}: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (title: string) => {
    setOpenMenu(openMenu === title ? null : title);
  };

  const handleMenuHover = (title: string) => {
    if (openMenu !== null) {
      setOpenMenu(title);
    }
  };

  const handleItemClick = (menuTitle: string, item: MenuItem) => {
    if (item.disabled || item.divider) return;
    onMenuAction?.(menuTitle, item.label);
    item.action?.();
    setOpenMenu(null);
  };

  return (
    <div
      ref={menuBarRef}
      className="mac-pixel-perfect"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 40,
        backgroundColor: '#fff',
        borderBottom: '2px solid #000',
        display: 'flex',
        alignItems: 'center',
        fontFamily: 'var(--font-chicago)',
        fontSize: 24,
        zIndex: 10000,
        userSelect: 'none',
        lineHeight: '40px',
      }}
    >
      {/* Apple Menu */}
      <div
        style={{
          position: 'relative',
          paddingLeft: 16,
          paddingRight: 12,
        }}
      >
        <button
          onClick={() => handleMenuClick('apple')}
          onMouseEnter={() => handleMenuHover('apple')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'inherit',
            fontFamily: 'var(--font-chicago)',
            fontSize: 28,
            padding: '0 4px',
            lineHeight: '40px',
            color: openMenu === 'apple' ? '#fff' : '#000',
            backgroundColor: openMenu === 'apple' ? '#000' : 'transparent',
          }}
        >
          &#xF8FF;
        </button>
        {openMenu === 'apple' && (
          <DropdownMenu
            items={appleMenuItems}
            onItemClick={(item) => handleItemClick('Apple', item)}
          />
        )}
      </div>

      {/* Menu Items */}
      {menus.map((menu) => (
        <div key={menu.title} style={{ position: 'relative' }}>
          <button
            onClick={() => handleMenuClick(menu.title)}
            onMouseEnter={() => handleMenuHover(menu.title)}
            style={{
              background: openMenu === menu.title ? '#000' : 'none',
              color: openMenu === menu.title ? '#fff' : '#000',
              border: 'none',
              cursor: 'inherit',
              fontFamily: 'var(--font-chicago)',
              fontSize: 24,
              padding: '0 16px',
              lineHeight: '40px',
              fontWeight: 'bold',
            }}
          >
            {menu.title}
          </button>
          {openMenu === menu.title && (
            <DropdownMenu
              items={menu.items}
              onItemClick={(item) => handleItemClick(menu.title, item)}
            />
          )}
        </div>
      ))}

      {/* App Name - right aligned */}
      <div
        style={{
          marginLeft: 'auto',
          paddingRight: 16,
          fontWeight: 'bold',
          fontSize: 24,
        }}
      >
        {appName}
      </div>
    </div>
  );
}

function DropdownMenu({
  items,
  onItemClick,
}: {
  items: MenuItem[];
  onItemClick: (item: MenuItem) => void;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: '100%',
        left: 0,
        minWidth: 280,
        backgroundColor: '#fff',
        border: '2px solid #000',
        boxShadow: '4px 4px 0 #000',
        zIndex: 10001,
        padding: '2px 0',
      }}
    >
      {items.map((item, i) =>
        item.divider ? (
          <div
            key={i}
            style={{
              borderTop: '2px solid #000',
              margin: '2px 0',
            }}
          />
        ) : (
          <MenuItemRow key={i} item={item} onClick={() => onItemClick(item)} />
        )
      )}
    </div>
  );
}

function MenuItemRow({
  item,
  onClick,
}: {
  item: MenuItem;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        padding: '4px 24px',
        fontFamily: 'var(--font-chicago)',
        fontSize: 24,
        cursor: 'inherit',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: hovered && !item.disabled ? '#000' : '#fff',
        color: item.disabled ? '#888' : hovered ? '#fff' : '#000',
      }}
    >
      <span>{item.label}</span>
      {item.shortcut && (
        <span style={{ marginLeft: 32, fontSize: 20 }}>{item.shortcut}</span>
      )}
    </div>
  );
}
