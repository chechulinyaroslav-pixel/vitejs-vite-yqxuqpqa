import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import {
  MessageSquare, Radio, Search, Send, Plus, LogOut,
  CornerDownRight, Clock, Flame, Pin, X, Camera, Settings, Trash2,
  Globe, Palette, Volume2, Type, UserCog, Download, Smartphone, Monitor,
  Link2, Copy, Check, QrCode, Bell, SmartphoneNfc, Pencil
} from 'lucide-react';

// Словарь локализации (RU / EN)
const TRANSLATIONS = {
  ru: {
    subtitle: 'Мессенджер нового поколения',
    nickname: 'Никнейм',
    nickPlaceholder: 'например: chech_ya',
    passwordPlaceholder: 'Минимум 6 символов',
    password: 'Пароль',
    loading: 'Загрузка...',
    createAccount: 'Создать аккаунт QVEX',
    loginBtn: 'Войти в QVEX',
    hasAccount: 'Уже есть аккаунт? Войти',
    noAccount: 'Нет аккаунта? Зарегистрироваться',
    chats: 'Личные',
    channels: 'Каналы',
    searchPlaceholder: 'Найти друга по имени или нику...',
    createChannel: 'Создать канал',
    noChats: 'Векс ждёт твоих первых сообщений! Введи никнейм друга в поиске выше.',
    noChannels: 'Эфир пуст. Создай первый авторский канал в QVEX!',
    publicChannel: 'Публичный канал QVEX',
    communityChannel: 'Канал сообщества',
    channelBadge: 'Канал',
    onlineStatus: 'В сети',
    offlineStatus: 'Не в сети',
    youPrefix: 'Вы: ',
    burnPreview: 'Секретное сообщение',
    welcomeTitle: 'Добро пожаловать в QVEX',
    welcomeDesc: 'Тёмный, быстрый и без лишнего шума. Маскот Векс уже на связи — вот что доступно:',
    featChatsTitle: 'Личные чаты и ветки',
    featChatsDesc: 'Мгновенная переписка по @никнейму с удобными ветками ответов.',
    featChannelsTitle: 'Авторские каналы',
    featChannelsDesc: 'Создавай собственные ленты постов и читай каналы других авторов.',
    featBurnTitle: 'Исчезающие сообщения',
    featBurnDesc: 'Секретные сообщения с таймером сгорания и отложенная отправка.',
    featReactTitle: 'Металлические реакции и закрепы',
    featReactDesc: 'Фирменные стальные реакции и закрепление важных мыслей вверху чата.',
    welcomeHint: 'Выбери диалог слева или найди друга по никнейму, чтобы начать общение.',
    scheduledFor: 'Запланировано на',
    sec: 'с',
    thread: 'Ветка',
    pin: 'Закрепить',
    unpin: 'Открепить',
    pinnedMsg: 'Закреплённое сообщение',
    threadTo: 'Ветка к:',
    burnTimer: 'Сгорит через',
    scheduleTimer: 'Отправить через',
    min: 'мин.',
    postPlaceholder: 'Написать пост в канал...',
    msgPlaceholder: 'Сообщение в QVEX...',
    onlyOwnerPost: 'Только владелец канала может публиковать посты',
    editedLabel: 'изм.',
    editMsgTitle: 'Редактировать сообщение',
    saveEdit: 'Сохранить',
    cancelEdit: 'Отмена',
    deleteForMe: 'Удалить у меня',
    deleteForAll: 'Удалить у всех',
    profileTitle: 'Профиль QVEX',
    choosePhoto: 'Выбрать фото',
    deletePhoto: 'Удалить фото',
    displayName: 'Отображаемое имя',
    displayNamePlaceholder: 'Например: Ярослав',
    usernameLabel: 'Никнейм (@username)',
    statusLabel: 'Статус (необязательно)',
    statusPlaceholder: 'Оставь пустым или впиши статус...',
    removeStatus: 'Убрать статус',
    bioLabel: 'О себе',
    bioPlaceholder: 'Пара слов о себе или ссылка...',
    inviteSectionTitle: 'Ссылка и QR-код для быстрого чата',
    inviteHint: 'Отправь ссылку другу или покажи QR-код — чат откроется автоматически.',
    copied: 'Скопировано!',
    copyLink: 'Копировать',
    showQr: 'QR-код',
    hideQr: 'Скрыть QR',
    saving: 'Сохранение...',
    saveProfile: 'Сохранить профиль',
    newChannelTitle: 'Новый канал в QVEX',
    channelNameLabel: 'Название канала',
    channelDescLabel: 'Описание',
    channelDescPlaceholder: 'О чем этот канал?',
    settingsTitle: 'Настройки QVEX',
    langLabel: 'Язык интерфейса',
    themeLabel: 'Тема оформления',
    themeGraphite: 'Графит (стандарт)',
    themeOled: 'Чистый чёрный (OLED)',
    fontSizeLabel: 'Размер текста и иконок сообщений',
    fontSm: 'Мелкий',
    fontMd: 'Обычный',
    fontLg: 'Крупный',
    soundLabel: 'Громкий звук сообщений',
    soundDesc: 'Чёткий двойной сигнал при получении сообщения',
    vibrateLabel: 'Вибрация при сообщениях',
    vibrateDesc: 'Виброотклик смартфона при входящем сообщении',
    pushLabel: 'Всплывающие уведомления',
    pushDesc: 'Показывать шторку уведомлений, когда чат свёрнут',
    pushEnabled: 'Включены',
    pushEnableBtn: 'Разрешить',
    pushBlocked: 'Заблокировано в браузере',
    editProfileShortcut: 'Редактировать профиль и аватарку',
    logout: 'Выйти',
    downloadApp: 'Скачать на ПК и телефон',
    installModalTitle: 'Установить приложение QVEX',
    installModalDesc: 'Пользуйся QVEX как полноценным приложением на рабочем столе или главном экране смартфона без рамок браузера.',
    installNowBtn: 'Установить в 1 клик',
    installPcTitle: 'На компьютер (Windows / Mac)',
    installPcSteps: 'Нажми на иконку установки (компьютер со стрелкой) в правой части адресной строки браузера Chrome / Edge или выбери в меню браузера «Установить QVEX».',
    installPhoneTitle: 'На телефон (Android / iPhone)',
    installPhoneSteps: 'Android: меню браузера (⋮) → «Установить приложение». iPhone (Safari): кнопка «Поделиться» внизу экрана → «На экран „Домой“».',
  },
  en: {
    subtitle: 'Next-generation messenger',
    nickname: 'Username',
    nickPlaceholder: 'e.g. alex_dev',
    passwordPlaceholder: 'At least 6 characters',
    password: 'Password',
    loading: 'Loading...',
    createAccount: 'Create QVEX Account',
    loginBtn: 'Sign in to QVEX',
    hasAccount: 'Already have an account? Sign in',
    noAccount: 'No account yet? Register',
    chats: 'Direct',
    channels: 'Channels',
    searchPlaceholder: 'Find a friend by name or @username...',
    createChannel: 'Create channel',
    noChats: 'Vex is waiting for your first chats! Search for a friend by username above.',
    noChannels: 'No channels yet. Create the first channel on QVEX!',
    publicChannel: 'Public QVEX channel',
    communityChannel: 'Community channel',
    channelBadge: 'Channel',
    onlineStatus: 'Online',
    offlineStatus: 'Offline',
    youPrefix: 'You: ',
    burnPreview: 'Disappearing message',
    welcomeTitle: 'Welcome to QVEX',
    welcomeDesc: 'Dark, fast, and noise-free. Mascot Vex is online — here is what you can do:',
    featChatsTitle: 'Direct Chats & Threads',
    featChatsDesc: 'Instant real-time messaging by @username with clean reply threads.',
    featChannelsTitle: 'Creator Channels',
    featChannelsDesc: 'Launch your own post feeds and follow channels from other creators.',
    featBurnTitle: 'Disappearing & Scheduled',
    featBurnDesc: 'Send self-destructing secret messages or schedule messages for later.',
    featReactTitle: 'Metallic Reactions & Pins',
    featReactDesc: 'Signature steel reactions and pinned messages at the top of chats.',
    welcomeHint: 'Select a chat on the left or search for a friend to start talking.',
    scheduledFor: 'Scheduled for',
    sec: 's',
    thread: 'Thread',
    pin: 'Pin',
    unpin: 'Unpin',
    pinnedMsg: 'Pinned message',
    threadTo: 'Thread to:',
    burnTimer: 'Self-destruct in',
    scheduleTimer: 'Send later in',
    min: 'min.',
    postPlaceholder: 'Write a channel post...',
    msgPlaceholder: 'Message in QVEX...',
    onlyOwnerPost: 'Only the channel owner can publish posts',
    editedLabel: 'edited',
    editMsgTitle: 'Edit message',
    saveEdit: 'Save',
    cancelEdit: 'Cancel',
    deleteForMe: 'Delete for me',
    deleteForAll: 'Delete for everyone',
    profileTitle: 'QVEX Profile',
    choosePhoto: 'Choose photo',
    deletePhoto: 'Remove photo',
    displayName: 'Display Name',
    displayNamePlaceholder: 'e.g. Alex',
    usernameLabel: 'Username (@username)',
    statusLabel: 'Status (optional)',
    statusPlaceholder: 'Leave empty or enter a custom status...',
    removeStatus: 'Clear status',
    bioLabel: 'Bio',
    bioPlaceholder: 'A few words about yourself or a link...',
    inviteSectionTitle: 'Direct Invite Link & QR Code',
    inviteHint: 'Share this link or scan the QR code to start a chat instantly.',
    copied: 'Copied!',
    copyLink: 'Copy',
    showQr: 'QR Code',
    hideQr: 'Hide QR',
    saving: 'Saving...',
    saveProfile: 'Save Profile',
    newChannelTitle: 'New QVEX Channel',
    channelNameLabel: 'Channel Name',
    channelDescLabel: 'Description',
    channelDescPlaceholder: 'What is this channel about?',
    settingsTitle: 'QVEX Settings',
    langLabel: 'Interface Language',
    themeLabel: 'Appearance Theme',
    themeGraphite: 'Graphite (Default)',
    themeOled: 'Pure Black (OLED)',
    fontSizeLabel: 'Message Text & Icon Size',
    fontSm: 'Small',
    fontMd: 'Medium',
    fontLg: 'Large',
    soundLabel: 'Loud Notification Sound',
    soundDesc: 'Clear double chime on incoming messages',
    vibrateLabel: 'Vibration on Messages',
    vibrateDesc: 'Vibrate smartphone on incoming messages',
    pushLabel: 'Pop-up Notifications',
    pushDesc: 'Show system notification banner when chat is minimized',
    pushEnabled: 'Enabled',
    pushEnableBtn: 'Allow',
    pushBlocked: 'Blocked in browser',
    editProfileShortcut: 'Edit profile & avatar',
    logout: 'Log out',
    downloadApp: 'Download for PC & Mobile',
    installModalTitle: 'Install QVEX App',
    installModalDesc: 'Use QVEX as a standalone desktop or mobile app with quick icon access and no browser bars.',
    installNowBtn: 'Install in 1 Click',
    installPcTitle: 'Desktop (Windows / Mac)',
    installPcSteps: 'Click the install icon in the right side of the Chrome / Edge address bar, or open the browser menu and select "Install QVEX".',
    installPhoneTitle: 'Mobile (Android / iPhone)',
    installPhoneSteps: 'Android: browser menu (⋮) → "Install app". iPhone (Safari): tap the Share button at the bottom → "Add to Home Screen".',
  },
};

// Синхронное чтение и запись меток прочтения в localStorage
const readLastReadMapFromStorage = (userId?: string): Record<string, string> => {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(`qvex_last_read_${userId}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const writeLastReadMapToStorage = (userId: string | undefined, map: Record<string, string>) => {
  if (!userId) return;
  try {
    localStorage.setItem(`qvex_last_read_${userId}`, JSON.stringify(map));
  } catch {
    // Игнорируем ошибку квоты хранилища
  }
};

// Векторная версия логотипа QVEX
const QvexLogo = ({ size = 36 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <defs>
      <linearGradient id="metalGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#d1d5db" />
        <stop offset="50%" stopColor="#9ca3af" />
        <stop offset="100%" stopColor="#4b5563" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="24" fill="#1c1e24" stroke="#2e323b" strokeWidth="2" />
    <path
      d="M50 22C34.536 22 22 34.536 22 50C22 65.464 34.536 78 50 78C55.4 78 60.45 76.47 64.73 73.81L58.5 67.58C55.93 69.12 53.06 70 50 70C38.954 70 30 61.046 30 50C30 38.954 38.954 30 50 30C61.046 30 70 38.954 70 50C70 53.06 69.12 55.93 67.58 58.5L73.81 64.73C76.47 60.45 78 55.4 78 50C78 34.536 65.464 22 50 22Z"
      fill="url(#metalGrad)"
    />
    <path d="M56 62L75 81L81 75L62 56L56 62Z" fill="url(#metalGrad)" />
  </svg>
);

// Маскот Векс: Ультра-минималистичная пиксельная техно-кошка
const QvexMascot = ({ size = 88 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 28 28"
    fill="none"
    shapeRendering="crispEdges"
    className="shrink-0 drop-shadow-[0_4px_12px_rgba(255,255,255,0.06)]"
  >
    <rect x="5" y="4" width="2" height="1" fill="#cbd5e1" />
    <rect x="4" y="5" width="3" height="1" fill="#cbd5e1" />
    <rect x="4" y="6" width="3" height="1" fill="#cbd5e1" />
    <rect x="5" y="7" width="2" height="1" fill="#cbd5e1" />
    <rect x="21" y="4" width="2" height="1" fill="#cbd5e1" />
    <rect x="21" y="5" width="3" height="1" fill="#cbd5e1" />
    <rect x="21" y="6" width="3" height="1" fill="#cbd5e1" />
    <rect x="21" y="7" width="2" height="1" fill="#cbd5e1" />

    <rect x="6" y="8" width="16" height="1" fill="#cbd5e1" />
    <rect x="4" y="9" width="2" height="4" fill="#cbd5e1" />
    <rect x="22" y="9" width="2" height="4" fill="#cbd5e1" />
    <rect x="3" y="13" width="1" height="5" fill="#cbd5e1" />
    <rect x="24" y="13" width="1" height="5" fill="#cbd5e1" />
    <rect x="4" y="18" width="2" height="1" fill="#cbd5e1" />
    <rect x="22" y="18" width="2" height="1" fill="#cbd5e1" />
    <rect x="5" y="19" width="18" height="1" fill="#cbd5e1" />

    <rect x="5" y="5" width="1" height="3" fill="#1b1e26" />
    <rect x="6" y="6" width="1" height="2" fill="#1b1e26" />
    <rect x="7" y="7" width="1" height="1" fill="#2d323f" />
    <rect x="22" y="5" width="1" height="3" fill="#1b1e26" />
    <rect x="21" y="6" width="1" height="2" fill="#1b1e26" />
    <rect x="20" y="7" width="1" height="1" fill="#2d323f" />

    <rect x="6" y="9" width="16" height="10" fill="#14161b" />
    <rect x="5" y="10" width="18" height="8" fill="#14161b" />
    <rect x="4" y="12" width="20" height="5" fill="#14161b" />

    <rect x="8" y="12" width="1" height="1" fill="#8e95a5" />

    <rect x="15" y="11" width="5" height="1" fill="#ffffff" />
    <rect x="15" y="15" width="5" height="1" fill="#ffffff" />
    <rect x="14" y="12" width="1" height="3" fill="#ffffff" />
    <rect x="20" y="12" width="1" height="3" fill="#ffffff" />
    <rect x="19" y="15" width="2" height="2" fill="#ffffff" />

    <rect x="12" y="14" width="1" height="1" fill="#cbd5e1" />

    <rect x="9" y="20" width="10" height="1" fill="#474d5b" />
    <rect x="13" y="21" width="2" height="2" fill="#cbd5e1" />
  </svg>
);

// Фирменные металлические реакции в цветах QVEX
const QVEX_REACTIONS = [
  { id: 'like', label: 'Топ' },
  { id: 'fire', label: 'Огонь' },
  { id: 'heart', label: 'Нравится' },
  { id: 'bolt', label: 'Мощно' },
  { id: 'crown', label: 'Легенда' },
] as const;

const MetallicReactionIcon = ({
  id,
  active = false,
  size = 16,
}: {
  id: string;
  active?: boolean;
  size?: number;
}) => {
  const strokeColor = active ? '#f3f4f6' : '#9ca3af';
  const fillGrad = active ? 'url(#reactActiveGrad)' : 'none';

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
      <defs>
        <linearGradient id="reactActiveGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f9fafb" />
          <stop offset="50%" stopColor="#9ca3af" />
          <stop offset="100%" stopColor="#6b7280" />
        </linearGradient>
      </defs>
      {id === 'like' && (
        <path
          d="M7 11v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3zm0 0l4.2-6.3a1.5 1.5 0 0 1 2.7.9V10h4.6a2 2 0 0 1 1.9 2.5l-1.5 6A2 2 0 0 1 17 20H7"
          stroke={strokeColor}
          fill={fillGrad}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {id === 'fire' && (
        <path
          d="M12 2c.5 3.5-1.5 5.5-3 7-1.5 1.5-2 3.5-2 5.5a5 5 0 0 0 10 0c0-2.5-1.5-4.5-3-6 0 1.5-.8 2.5-1.8 2.5C11.2 11 11 8.5 12 2z"
          stroke={strokeColor}
          fill={fillGrad}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {id === 'heart' && (
        <path
          d="M12 20.5S4 15.2 4 9.5A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 5.7-8 11-8 11z"
          stroke={strokeColor}
          fill={fillGrad}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {id === 'bolt' && (
        <path
          d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
          stroke={strokeColor}
          fill={fillGrad}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {id === 'crown' && (
        <path
          d="M3 18h18M4 15l2-9 6 5 6-5 2 9H4z"
          stroke={strokeColor}
          fill={fillGrad}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

// Компонент аватарки пользователя (с опциональным индикатором онлайн)
const Avatar = ({
  profile,
  size = 'md',
  isOnline,
}: {
  profile: any;
  size?: 'sm' | 'md' | 'lg';
  isOnline?: boolean;
}) => {
  const dims = size === 'sm' ? 'w-9 h-9 text-xs' : size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm';
  const dotSize = size === 'lg' ? 'w-4 h-4 border-2' : 'w-3 h-3 border-2';
  const letter = (profile?.display_name || profile?.username || 'Q')[0]?.toUpperCase();

  return (
    <div className="relative shrink-0 inline-flex">
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt="avatar"
          className={`${dims} rounded-full object-cover border border-gray-600 shrink-0`}
        />
      ) : (
        <div
          className={`${dims} rounded-full bg-gradient-to-br from-gray-600 to-gray-900 border border-gray-600 flex items-center justify-center font-bold text-gray-200 shrink-0`}
        >
          {letter}
        </div>
      )}
      {typeof isOnline === 'boolean' && (
        <span
          className={`absolute bottom-0 right-0 ${dotSize} rounded-full border-[#13151a] ${
            isOnline ? 'bg-emerald-400' : 'bg-gray-500'
          }`}
        />
      )}
    </div>
  );
};

const STATUS_PRESETS = ['✨ На связи', '🎮 В игре', '🎧 Слушаю музыку', '💻 Занят', '🌙 Не беспокоить'];

// Единый AudioContext для разблокировки звука на мобильных браузерах
let sharedAudioCtx: AudioContext | null = null;

const getUnlockedAudioCtx = () => {
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
};

// Громкий чёткий двойной сигнал QVEX
const playNotifySound = () => {
  try {
    const ctx = getUnlockedAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(780, now);
    osc1.frequency.exponentialRampToValueAtTime(1040, now + 0.11);
    gain1.gain.setValueAtTime(0.45, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.14);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(980, now + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(1320, now + 0.29);
    gain2.gain.setValueAtTime(0.5, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.32);
  } catch {
    // Игнорируем, если устройство в беззвучном режиме
  }
};

// Вибрация смартфона при получении сообщения
const triggerVibration = () => {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([180, 90, 180]);
    }
  } catch {
    // iOS Safari не поддерживает Vibration API
  }
};

// Синхронизация счётчика непрочитанных на иконке приложения (App Badge API + Service Worker)
const syncAppBadge = async (totalUnread: number) => {
  try {
    const nav = navigator as any;
    const count = Math.max(0, Math.floor(totalUnread));
    if (count > 0) {
      if (typeof nav.setAppBadge === 'function') {
        await nav.setAppBadge(count);
      }
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof (reg as any).setAppBadge === 'function') {
          await (reg as any).setAppBadge(count);
        }
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'SET_BADGE', count });
        }
      }
    } else {
      if (typeof nav.clearAppBadge === 'function') {
        await nav.clearAppBadge();
      }
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof (reg as any).clearAppBadge === 'function') {
          await (reg as any).clearAppBadge();
        }
        if (navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_BADGE' });
        }
      }
    }
  } catch {
    // Игнорируем, если платформа не поддерживает бейджи иконки
  }
};

const checkIsInstalled = () => {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://');
  return isStandalone || localStorage.getItem('qvex_installed') === 'true';
};

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);

  const isPremium = Boolean(profile?.is_premium);
  const maxReactionsPerUser = isPremium ? 3 : 1;

  // Отслеживание реального статуса «в сети» через Supabase Presence
  useEffect(() => {
    if (!session?.user?.id) {
      setOnlineUserIds([]);
      return;
    }

    const presenceChannel = supabase.channel('qvex-presence', {
      config: { presence: { key: session.user.id } },
    });

    const syncOnlineUsers = () => {
      const state = presenceChannel.presenceState();
      setOnlineUserIds(Object.keys(state));
    };

    presenceChannel
      .on('presence', { event: 'sync' }, syncOnlineUsers)
      .on('presence', { event: 'join' }, syncOnlineUsers)
      .on('presence', { event: 'leave' }, syncOnlineUsers)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, [session?.user?.id]);

  // Разблокировка AudioContext при первом же тапе по экрану телефона
  useEffect(() => {
    const unlockAudio = () => {
      getUnlockedAudioCtx();
    };
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('click', unlockAudio);
    };
  }, []);

  // Перехват пригласительной ссылки ?add=username из адресной строки
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addNick = params.get('add');
    if (addNick) {
      localStorage.setItem('qvex_invite_add', addNick.trim().toLowerCase());
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Состояние установки PWA
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(checkIsInstalled);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const onDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsAppInstalled(true);
        localStorage.setItem('qvex_installed', 'true');
      }
    };

    const onBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!window.matchMedia('(display-mode: standalone)').matches) {
        setIsAppInstalled(false);
        localStorage.removeItem('qvex_installed');
      }
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsAppInstalled(true);
      setShowInstallModal(false);
      localStorage.setItem('qvex_installed', 'true');
    };

    mediaQuery.addEventListener('change', onDisplayModeChange);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      mediaQuery.removeEventListener('change', onDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsAppInstalled(true);
        localStorage.setItem('qvex_installed', 'true');
      }
    } else {
      setShowInstallModal(true);
    }
  };

  // Базовые настройки приложения
  const [lang, setLang] = useState<'ru' | 'en'>(() => (localStorage.getItem('qvex_lang') as 'ru' | 'en') || 'ru');
  const [theme, setTheme] = useState<'graphite' | 'oled'>(() => (localStorage.getItem('qvex_theme') as 'graphite' | 'oled') || 'graphite');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>(() => (localStorage.getItem('qvex_font') as 'sm' | 'md' | 'lg') || 'md');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => localStorage.getItem('qvex_sound') !== 'false');
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(() => localStorage.getItem('qvex_vibrate') !== 'false');
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  const t = TRANSLATIONS[lang];

  useEffect(() => { localStorage.setItem('qvex_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('qvex_theme', theme); }, [theme]);
  useEffect(() => { localStorage.setItem('qvex_font', fontSize); }, [fontSize]);
  useEffect(() => { localStorage.setItem('qvex_sound', String(soundEnabled)); }, [soundEnabled]);
  useEffect(() => { localStorage.setItem('qvex_vibrate', String(vibrateEnabled)); }, [vibrateEnabled]);

  const requestPushPermission = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {
      // Игнорируем ошибку
    }
  };

  useEffect(() => {
    if (session && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().then(setNotifPermission).catch(() => {});
    }
  }, [session]);

  // Модальные окна
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [viewedProfile, setViewedProfile] = useState<any>(null);

  // Поля формы профиля + QR и копирование ссылки
  const [pUsername, setPUsername] = useState('');
  const [pDisplayName, setPDisplayName] = useState('');
  const [pBio, setPBio] = useState('');
  const [pStatus, setPStatus] = useState('');
  const [pAvatar, setPAvatar] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [showProfileQr, setShowProfileQr] = useState(false);

  // Авторизация
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Чаты, каналы и непрочитанные сообщения
  const [tab, setTab] = useState<'chats' | 'channels'>('chats');
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoom, setActiveRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [lastReadMap, setLastReadMap] = useState<Record<string, string>>({});
  const [unreadByRoom, setUnreadByRoom] = useState<Record<string, number>>({});

  // Редактирование и удаление сообщений
  const [editingMsg, setEditingMsg] = useState<any>(null);
  const [editText, setEditText] = useState('');
  const [deleteMenuMsgId, setDeleteMenuMsgId] = useState<string | null>(null);
  const [hiddenMessageIds, setHiddenMessageIds] = useState<string[]>([]);

  // Рефы для актуальных значений в обработчиках и после перезагрузки
  const sessionRef = useRef<any>(null);
  const lastReadMapRef = useRef<Record<string, string>>({});
  const activeRoomRef = useRef<any>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const vibrateEnabledRef = useRef<boolean>(vibrateEnabled);

  useEffect(() => { sessionRef.current = session; }, [session]);
  useEffect(() => { lastReadMapRef.current = lastReadMap; }, [lastReadMap]);
  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { vibrateEnabledRef.current = vibrateEnabled; }, [vibrateEnabled]);

  const markRoomAsRead = (roomId: string, readAtIso = new Date().toISOString()) => {
    if (!roomId) return;
    const userId = sessionRef.current?.user?.id;
    const storedMap = readLastReadMapFromStorage(userId);
    const currentMap = Object.keys(lastReadMapRef.current).length > 0 ? lastReadMapRef.current : storedMap;

    const existingIso = currentMap[roomId];
    const nowIso = new Date().toISOString();
    // Берём максимальное время между сохранённым, временем последнего сообщения и текущим моментом
    const candidates = [existingIso, readAtIso, nowIso].filter(Boolean) as string[];
    const bestIso = candidates.reduce((maxIso, curIso) =>
      new Date(curIso).getTime() > new Date(maxIso).getTime() ? curIso : maxIso
    );

    const nextMap = { ...storedMap, ...currentMap, [roomId]: bestIso };
    lastReadMapRef.current = nextMap;
    writeLastReadMapToStorage(userId, nextMap);
    setLastReadMap(nextMap);

    setUnreadByRoom((prev) => {
      const next = { ...prev, [roomId]: 0 };
      const total = Object.values(next).reduce((acc, n) => acc + (n || 0), 0);
      syncAppBadge(total);
      document.title = total > 0 ? `(${total}) QVEX` : 'QVEX';
      return next;
    });
  };

  useEffect(() => {
    if (!session?.user?.id) {
      setHiddenMessageIds([]);
      setLastReadMap({});
      lastReadMapRef.current = {};
      setUnreadByRoom({});
      syncAppBadge(0);
      document.title = 'QVEX';
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(`qvex_hidden_msgs_${session.user.id}`) || '[]');
      setHiddenMessageIds(Array.isArray(saved) ? saved : []);
    } catch {
      setHiddenMessageIds([]);
    }

    const initialReadMap = readLastReadMapFromStorage(session.user.id);
    lastReadMapRef.current = initialReadMap;
    setLastReadMap(initialReadMap);
  }, [session?.user?.id]);

  // Синхронизируем иконку приложения и заголовок вкладки при каждом изменении счётчиков
  useEffect(() => {
    const totalUnread = Object.values(unreadByRoom).reduce((acc, n) => acc + (n || 0), 0);
    syncAppBadge(totalUnread);
    document.title = totalUnread > 0 ? `(${totalUnread}) QVEX` : 'QVEX';
  }, [unreadByRoom]);

  // Повторно синхронизируем бейдж при возврате в приложение или перед закрытием страницы
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && activeRoomRef.current?.id) {
        markRoomAsRead(activeRoomRef.current.id);
      }
      const total = Object.values(unreadByRoom).reduce((acc, n) => acc + (n || 0), 0);
      syncAppBadge(total);
    };

    const handleBeforeUnload = () => {
      if (activeRoomRef.current?.id) {
        markRoomAsRead(activeRoomRef.current.id);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [unreadByRoom]);

  const openRoom = (room: any) => {
    if (!activeRoom) {
      window.history.pushState({ qvexView: 'room' }, '');
    }
    setActiveRoom(room);
    activeRoomRef.current = room;
    setEditingMsg(null);
    setDeleteMenuMsgId(null);
    setOpenReactionPickerId(null);
    if (room?.id) {
      const lmCreatedAt = room.lastMessage?.created_at || new Date().toISOString();
      markRoomAsRead(room.id, lmCreatedAt);
      setRooms((prev) =>
        prev.map((item) => (item.id === room.id ? { ...item, unreadCount: 0 } : item))
      );
    }
  };

  const closeRoom = () => {
    if (window.history.state?.qvexView === 'room') {
      window.history.back();
    } else {
      setActiveRoom(null);
      activeRoomRef.current = null;
    }
  };

  // Поиск и создание канала
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');

  // Ветки, исчезающие сообщения, отложенная отправка и реакции
  const [replyTo, setReplyTo] = useState<any>(null);
  const [burnSeconds, setBurnSeconds] = useState<number>(0);
  const [scheduleMinutes, setScheduleMinutes] = useState<number>(0);
  const [openReactionPickerId, setOpenReactionPickerId] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePopState = () => {
      if (viewedProfile) {
        setViewedProfile(null);
        return;
      }
      if (showProfileModal) {
        setShowProfileModal(false);
        return;
      }
      if (showSettingsModal) {
        setShowSettingsModal(false);
        return;
      }
      if (showCreateChannel) {
        setShowCreateChannel(false);
        return;
      }
      if (showInstallModal) {
        setShowInstallModal(false);
        return;
      }
      if (activeRoom) {
        setActiveRoom(null);
        activeRoomRef.current = null;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeRoom, viewedProfile, showProfileModal, showSettingsModal, showCreateChannel, showInstallModal]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchProfile = async (userId: string, fallbackEmail?: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) {
      setProfile(data);
    } else {
      const savedNick = localStorage.getItem('qvex_pending_nick');
      const autoNick = (savedNick || fallbackEmail?.split('@')[0] || 'user_' + userId.slice(0, 4))
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '');

      const { data: created } = await supabase
        .from('profiles')
        .upsert({ id: userId, username: autoNick, display_name: autoNick, custom_status: null })
        .select()
        .single();

      if (created) {
        setProfile(created);
        localStorage.removeItem('qvex_pending_nick');
      }
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      sessionRef.current = session;
      if (session) fetchProfile(session.user.id, session.user.email);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      sessionRef.current = session;
      if (session) fetchProfile(session.user.id, session.user.email);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const openMyProfile = () => {
    setPUsername(profile?.username || '');
    setPDisplayName(profile?.display_name || '');
    setPBio(profile?.bio || '');
    setPStatus(profile?.custom_status || '');
    setPAvatar(profile?.avatar_url || '');
    setCopiedInvite(false);
    setShowProfileQr(false);
    setShowProfileModal(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 180;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setPAvatar(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    const cleanNick = pUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!cleanNick) return alert('Укажи корректный никнейм (латиница и цифры)');

    setSavingProfile(true);
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: session.user.id,
        username: cleanNick,
        display_name: pDisplayName.trim() || cleanNick,
        bio: pBio.trim(),
        custom_status: pStatus.trim() || null,
        avatar_url: pAvatar || null,
      })
      .select()
      .single();

    setSavingProfile(false);
    if (error) {
      alert('Этот @никнейм уже занят другим пользователем');
    } else if (data) {
      setProfile(data);
      setShowProfileModal(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!username.trim()) throw new Error('Придумай никнейм для QVEX');
        localStorage.setItem('qvex_pending_nick', username.trim().toLowerCase());
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) await fetchProfile(data.user.id, email);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) await fetchProfile(data.user.id, email);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  // Загрузка последнего сообщения и количества непрочитанных для комнаты с опорой на актуальный localStorage
  const loadRoomStats = async (roomId: string, readMapSnapshot: Record<string, string>) => {
    const { data: recentMsgs } = await supabase
      .from('messages')
      .select('id, sender_id, content, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(25);

    const list = recentMsgs || [];
    const lastMessage = list[0] || null;
    const lastReadIso = readMapSnapshot[roomId];
    const lastReadMs = lastReadIso ? new Date(lastReadIso).getTime() : 0;

    // Если комната ещё ни разу не открывалась (lastReadMs === 0), сохраняем базовую метку по текущей истории,
    // чтобы старые сообщения до первого входа не висели бесконечно как непрочитанные, или считаем только новые после регистрации
    const unreadCount = list.filter((m) => {
      if (m.sender_id === session?.user?.id) return false;
      if (hiddenMessageIds.includes(m.id)) return false;
      if (m.content?.startsWith('__BURN__')) return false;
      if (m.content?.startsWith('__SCHED__') && new Date(m.created_at) > new Date()) return false;
      if (!lastReadIso) return true;
      return new Date(m.created_at).getTime() > lastReadMs;
    }).length;

    return { lastMessage, unreadCount };
  };

  const loadRooms = async (overrideReadMap?: Record<string, string>) => {
    if (!session?.user?.id) return;
    // Всегда читаем свежую карту из localStorage, чтобы после F5 не потерять отметки прочтения
    const latestStoredMap = readLastReadMapFromStorage(session.user.id);
    const effectiveReadMap = {
      ...latestStoredMap,
      ...lastReadMapRef.current,
      ...(overrideReadMap || {}),
    };
    lastReadMapRef.current = effectiveReadMap;

    if (tab === 'channels') {
      const { data } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_channel', true)
        .order('created_at', { ascending: false });

      const nextUnread: Record<string, number> = {};
      const enriched = await Promise.all(
        (data || []).map(async (ch) => {
          const { lastMessage, unreadCount } = await loadRoomStats(ch.id, effectiveReadMap);
          const isOpenNow = activeRoomRef.current?.id === ch.id && !document.hidden;
          if (isOpenNow && lastMessage?.created_at) {
            markRoomAsRead(ch.id, lastMessage.created_at);
          }
          const count = isOpenNow ? 0 : unreadCount;
          nextUnread[ch.id] = count;
          return { ...ch, lastMessage, unreadCount: count };
        })
      );
      setUnreadByRoom((prev) => ({ ...prev, ...nextUnread }));
      setRooms(enriched);
    } else {
      const { data: memberRooms } = await supabase
        .from('room_members')
        .select('room_id, rooms(*)')
        .eq('user_id', session.user.id);

      const list: any[] = [];
      const nextUnread: Record<string, number> = {};
      if (memberRooms) {
        for (const item of memberRooms) {
          const r: any = item.rooms;
          if (r && !r.is_channel) {
            const { data: others } = await supabase
              .from('room_members')
              .select('profiles(*)')
              .eq('room_id', r.id)
              .neq('user_id', session.user.id);
            const peer = others?.[0]?.profiles;
            const { lastMessage, unreadCount } = await loadRoomStats(r.id, effectiveReadMap);
            const isOpenNow = activeRoomRef.current?.id === r.id && !document.hidden;
            if (isOpenNow && lastMessage?.created_at) {
              markRoomAsRead(r.id, lastMessage.created_at);
            }
            const count = isOpenNow ? 0 : unreadCount;
            nextUnread[r.id] = count;
            list.push({ ...r, peer, lastMessage, unreadCount: count });
          }
        }
      }
      setUnreadByRoom((prev) => ({ ...prev, ...nextUnread }));
      setRooms(list);

      const pendingInvite = localStorage.getItem('qvex_invite_add');
      if (pendingInvite) {
        localStorage.removeItem('qvex_invite_add');
        const alreadyInList = list.find((r) => r.peer?.username === pendingInvite);
        if (alreadyInList) {
          openRoom(alreadyInList);
        } else {
          const { data: targetUser } = await supabase
            .from('profiles')
            .select('*')
            .eq('username', pendingInvite)
            .neq('id', session.user.id)
            .maybeSingle();

          if (targetUser) {
            const { data: newRoom } = await supabase
              .from('rooms')
              .insert({ is_channel: false, owner_id: session.user.id })
              .select()
              .single();

            if (newRoom) {
              await supabase.from('room_members').insert([
                { room_id: newRoom.id, user_id: session.user.id, role: 'admin' },
                { room_id: newRoom.id, user_id: targetUser.id, role: 'member' },
              ]);
              const roomObj = { ...newRoom, peer: targetUser, lastMessage: null, unreadCount: 0 };
              setRooms((prev) => [roomObj, ...prev]);
              openRoom(roomObj);
            }
          }
        }
      }
    }
  };

  useEffect(() => {
    if (!session?.user?.id) return;
    const savedMap = readLastReadMapFromStorage(session.user.id);
    loadRooms(savedMap);
  }, [session?.user?.id, tab]);

  // ГЛОБАЛЬНЫЙ СЛУШАТЕЛЬ ВСЕХ ВХОДЯЩИХ СООБЩЕНИЙ
  useEffect(() => {
    if (!session) return;

    const globalSub = supabase
      .channel(`qvex-global-${session.user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          const msg = payload.new;
          if (!msg || msg.sender_id === session.user.id) return;

          const { data: membership } = await supabase
            .from('room_members')
            .select('room_id')
            .eq('room_id', msg.room_id)
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (!membership) return;

          const isCurrentOpenRoom = !document.hidden && activeRoomRef.current?.id === msg.room_id;
          if (isCurrentOpenRoom) {
            markRoomAsRead(msg.room_id, msg.created_at || new Date().toISOString());
          } else {
            setUnreadByRoom((prev) => ({
              ...prev,
              [msg.room_id]: (prev[msg.room_id] || 0) + 1,
            }));
          }

          if (soundEnabledRef.current) {
            playNotifySound();
          }

          if (vibrateEnabledRef.current) {
            triggerVibration();
          }

          loadRooms();

          const isAnotherChatOrHidden =
            document.hidden || activeRoomRef.current?.id !== msg.room_id;

          if (
            isAnotherChatOrHidden &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            const { data: sender } = await supabase
              .from('profiles')
              .select('display_name, username')
              .eq('id', msg.sender_id)
              .maybeSingle();

            const { data: roomData } = await supabase
              .from('rooms')
              .select('*')
              .eq('id', msg.room_id)
              .maybeSingle();

            const title = roomData?.is_channel
              ? roomData.name
              : sender?.display_name || `@${sender?.username || 'QVEX'}`;

            const bodyText = (msg.content || '')
              .replace(/^__BURN__/, '🔥 ')
              .replace(/^__SCHED__/, '');

            try {
              const notif = new Notification(title, {
                body: bodyText,
                icon: '/icon.svg',
                tag: `qvex-${msg.room_id}`,
              });
              notif.onclick = () => {
                window.focus();
                if (roomData) {
                  openRoom({ ...roomData, peer: sender });
                }
                notif.close();
              };
            } catch {
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.ready.then((reg) => {
                  reg.showNotification(title, {
                    body: bodyText,
                    icon: '/icon.svg',
                    vibrate: vibrateEnabledRef.current ? [180, 90, 180] : undefined,
                  } as any);
                }).catch(() => {});
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(globalSub);
    };
  }, [session]);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim() || !session) {
        setSearchResults([]);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${searchQuery.trim()}%,display_name.ilike.%${searchQuery.trim()}%`)
        .neq('id', session.user.id)
        .limit(5);
      setSearchResults(data || []);
    };
    searchUsers();
  }, [searchQuery, session]);

  const startDirectChat = async (peer: any) => {
    setSearchQuery('');
    setSearchResults([]);

    const existing = rooms.find((r) => r.peer?.id === peer.id);
    if (existing) {
      openRoom(existing);
      return;
    }

    const { data: newRoom } = await supabase
      .from('rooms')
      .insert({ is_channel: false, owner_id: session.user.id })
      .select()
      .single();

    if (newRoom) {
      await supabase.from('room_members').insert([
        { room_id: newRoom.id, user_id: session.user.id, role: 'admin' },
        { room_id: newRoom.id, user_id: peer.id, role: 'member' },
      ]);
      const roomObj = { ...newRoom, peer, lastMessage: null, unreadCount: 0 };
      setRooms((prev) => [roomObj, ...prev]);
      openRoom(roomObj);
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    const { data: newRoom } = await supabase
      .from('rooms')
      .insert({
        name: channelName.trim(),
        description: channelDesc.trim(),
        is_channel: true,
        owner_id: session.user.id,
      })
      .select()
      .single();

    if (newRoom) {
      await supabase.from('room_members').insert({
        room_id: newRoom.id,
        user_id: session.user.id,
        role: 'admin',
      });
      setChannelName('');
      setChannelDesc('');
      setShowCreateChannel(false);
      loadRooms();
      openRoom({ ...newRoom, lastMessage: null, unreadCount: 0 });
    }
  };

  useEffect(() => {
    if (!activeRoom) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, sender:profiles(*)')
        .eq('room_id', activeRoom.id)
        .order('created_at', { ascending: true });
      const list = data || [];
      setMessages(list);
      const latestCreatedAt = list[list.length - 1]?.created_at || new Date().toISOString();
      markRoomAsRead(activeRoom.id, latestCreatedAt);
    };

    fetchMessages();

    const channel = supabase
      .channel(`room-${activeRoom.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` },
        async (payload) => {
          const { data: senderData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', payload.new.sender_id)
            .single();
          setMessages((prev) => [...prev, { ...payload.new, sender: senderData }]);
          markRoomAsRead(activeRoom.id, payload.new.created_at || new Date().toISOString());
          loadRooms();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === payload.new.id ? { ...m, ...payload.new } : m))
          );
          loadRooms();
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` },
        (payload) => {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
          loadRooms();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoom) return;

    let finalContent = newMessage.trim();
    let unlockAt: string | null = null;

    if (burnSeconds > 0) {
      unlockAt = new Date(Date.now() + burnSeconds * 1000).toISOString();
      finalContent = `__BURN__${finalContent}`;
    } else if (scheduleMinutes > 0) {
      unlockAt = new Date(Date.now() + scheduleMinutes * 60 * 1000).toISOString();
      finalContent = `__SCHED__${finalContent}`;
    }

    const { data: inserted } = await supabase
      .from('messages')
      .insert({
        room_id: activeRoom.id,
        sender_id: session.user.id,
        content: finalContent,
        reply_to_id: replyTo?.id || null,
        unlock_at: unlockAt,
      })
      .select()
      .single();

    if (inserted) {
      markRoomAsRead(activeRoom.id, inserted.created_at || new Date().toISOString());
      setRooms((prev) =>
        prev.map((r) => (r.id === activeRoom.id ? { ...r, lastMessage: inserted, unreadCount: 0 } : r))
      );
    }

    setNewMessage('');
    setReplyTo(null);
    setBurnSeconds(0);
    setScheduleMinutes(0);
  };

  // Начать редактирование своего сообщения
  const startEditMessage = (msg: any) => {
    setDeleteMenuMsgId(null);
    setOpenReactionPickerId(null);
    setEditingMsg(msg);
    setEditText(cleanText(msg.content || ''));
  };

  // Сохранить отредактированное сообщение
  const handleSaveEditMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMsg || !editText.trim()) return;

    const raw = editingMsg.content || '';
    const prefix = raw.startsWith('__BURN__')
      ? '__BURN__'
      : raw.startsWith('__SCHED__')
      ? '__SCHED__'
      : '';
    const updatedContent = `${prefix}${editText.trim()}`;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === editingMsg.id ? { ...m, content: updatedContent, is_edited: true } : m
      )
    );
    const targetId = editingMsg.id;
    setEditingMsg(null);
    setEditText('');

    const { error } = await supabase
      .from('messages')
      .update({ content: updatedContent, is_edited: true })
      .eq('id', targetId);

    if (error) {
      await supabase
        .from('messages')
        .update({ content: updatedContent })
        .eq('id', targetId);
    }
    loadRooms();
  };

  // Удалить сообщение только у себя
  const handleDeleteForMe = (msgId: string) => {
    setDeleteMenuMsgId(null);
    if (!session?.user?.id) return;
    setHiddenMessageIds((prev) => {
      if (prev.includes(msgId)) return prev;
      const next = [...prev, msgId];
      localStorage.setItem(`qvex_hidden_msgs_${session.user.id}`, JSON.stringify(next));
      return next;
    });
  };

  // Удалить сообщение у всех
  const handleDeleteForEveryone = async (msgId: string) => {
    setDeleteMenuMsgId(null);
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    const { error } = await supabase.from('messages').delete().eq('id', msgId);
    if (error) {
      alert('Не удалось удалить сообщение у всех: проверь политики DELETE в Supabase');
    } else {
      loadRooms();
    }
  };

  const toggleReaction = async (msg: any, reactionId: string) => {
    const currentReactions: Record<string, string[]> = { ...(msg.reactions || {}) };
    const myId = session.user.id;
    const alreadyHadThis = (currentReactions[reactionId] || []).includes(myId);

    if (alreadyHadThis) {
      currentReactions[reactionId] = currentReactions[reactionId].filter((id) => id !== myId);
      if (currentReactions[reactionId].length === 0) delete currentReactions[reactionId];
    } else {
      const myActiveTypes = Object.keys(currentReactions).filter((key) =>
        (currentReactions[key] || []).includes(myId)
      );

      while (myActiveTypes.length >= maxReactionsPerUser) {
        const oldestKey = myActiveTypes.shift()!;
        currentReactions[oldestKey] = currentReactions[oldestKey].filter((id) => id !== myId);
        if (currentReactions[oldestKey].length === 0) delete currentReactions[oldestKey];
      }

      currentReactions[reactionId] = [...(currentReactions[reactionId] || []), myId];
    }

    setOpenReactionPickerId(null);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, reactions: currentReactions } : m)));
    await supabase.from('messages').update({ reactions: currentReactions }).eq('id', msg.id);
  };

  const togglePin = async (msg: any) => {
    const nextPinned = !msg.is_pinned;
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, is_pinned: nextPinned } : m)));
    await supabase.from('messages').update({ is_pinned: nextPinned }).eq('id', msg.id);
  };

  const cleanText = (raw: string) =>
    raw.replace(/^__BURN__/, '').replace(/^__SCHED__/, '');

  const formatRoomPreview = (room: any) => {
    const lm = room.lastMessage;
    if (!lm) {
      return room.is_channel
        ? room.description || t.publicChannel
        : room.peer?.custom_status || `@${room.peer?.username}`;
    }

    const isBurn = lm.content?.startsWith('__BURN__');
    const text = isBurn ? t.burnPreview : cleanText(lm.content || '');
    const prefix = !room.is_channel && lm.sender_id === session?.user?.id ? t.youPrefix : '';
    return `${isBurn ? '🔥 ' : ''}${prefix}${text}`;
  };

  const visibleMessages = messages.filter((m) => {
    if (hiddenMessageIds.includes(m.id)) {
      return false;
    }
    const isBurn = m.content?.startsWith('__BURN__');
    const isSched = m.content?.startsWith('__SCHED__');
    const isMine = m.sender_id === session?.user?.id;

    if (isBurn && m.unlock_at && new Date(m.unlock_at) <= now) {
      return false;
    }
    if (isSched && m.unlock_at && new Date(m.unlock_at) > now && !isMine) {
      return false;
    }
    return true;
  });

  const pinnedMessage = [...visibleMessages].reverse().find((m) => m.is_pinned);

  const bgMain = theme === 'oled' ? 'bg-black' : 'bg-[#0e0f12]';
  const bgSidebar = theme === 'oled' ? 'bg-[#07080a]' : 'bg-[#13151a]';
  const bgCard = theme === 'oled' ? 'bg-[#0d0f12]' : 'bg-[#14171e]';
  const msgFontClass = fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm';

  const currentNickForLink = (pUsername || profile?.username || '').trim().toLowerCase();
  const inviteLink = `${window.location.origin}/?add=${encodeURIComponent(currentNickForLink)}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=161920&color=e5e7eb&margin=8&data=${encodeURIComponent(inviteLink)}`;

  const handleCopyInviteLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const isPeerOnline = (peerId?: string) => Boolean(peerId && onlineUserIds.includes(peerId));

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0c0e] p-4">
        <div className="w-full max-w-md bg-[#14161b] border border-[#262932] rounded-2xl p-8 shadow-2xl relative">
          <button
            onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
            className="absolute right-5 top-5 text-xs bg-[#1e2129] hover:bg-[#2a2e39] border border-[#323744] px-2.5 py-1 rounded-lg text-gray-300 flex items-center gap-1.5"
          >
            <Globe size={13} /> {lang.toUpperCase()}
          </button>

          <div className="flex flex-col items-center mb-6">
            <QvexLogo size={64} />
            <h1 className="text-2xl font-bold tracking-[0.2em] text-gray-100 mt-4">QVEX</h1>
            <p className="text-sm text-gray-400 mt-1">{t.subtitle}</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">{t.nickname}</label>
                <input
                  type="text"
                  required
                  placeholder={t.nickPlaceholder}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1c1f26] border border-[#2e323d] rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:border-gray-400"
                />
              </div>
            )}
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1c1f26] border border-[#2e323d] rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:border-gray-400"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">{t.password}</label>
              <input
                type="password"
                required
                placeholder={t.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#1c1f26] border border-[#2e323d] rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:border-gray-400"
              />
            </div>

            {authError && <p className="text-red-400 text-sm">{authError}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-gray-200 to-gray-400 text-black font-semibold py-3 rounded-xl hover:opacity-90 transition"
            >
              {loading ? t.loading : isRegister ? t.createAccount : t.loginBtn}
            </button>
          </form>

          <button
            onClick={() => setIsRegister(!isRegister)}
            className="w-full text-center text-sm text-gray-400 hover:text-gray-200 mt-5"
          >
            {isRegister ? t.hasAccount : t.noAccount}
          </button>

          {!isAppInstalled && (
            <button
              onClick={handleInstallClick}
              className="w-full mt-4 pt-4 border-t border-[#23262f] flex items-center justify-center gap-2 text-xs text-gray-400 hover:text-white transition"
            >
              <Download size={14} /> {t.downloadApp}
            </button>
          )}
        </div>
      </div>
    );
  }

  const canPost = !activeRoom?.is_channel || activeRoom?.owner_id === session.user.id;
  const activePeerOnline = !activeRoom?.is_channel && isPeerOnline(activeRoom?.peer?.id);

  return (
    <div className={`h-screen flex ${bgMain} text-gray-100 overflow-hidden`}>
      {/* ЛЕВАЯ ПАНЕЛЬ */}
      <div className={`${activeRoom ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col ${bgSidebar} border-r border-[#23262f]`}>
        {/* Карточка текущего пользователя */}
        <div className="p-3.5 border-b border-[#23262f] flex items-center justify-between gap-2">
          <button
            onClick={openMyProfile}
            className="flex items-center gap-3 text-left hover:bg-[#1b1e26] p-1.5 rounded-xl transition flex-1 min-w-0"
            title={t.profileTitle}
          >
            <Avatar profile={profile} size="md" isOnline={true} />
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-sm truncate flex items-center gap-1.5">
                {profile?.display_name || profile?.username || 'QVEX'}
              </div>
              <div className="text-xs text-gray-400 truncate">
                {profile?.custom_status || `@${profile?.username}`}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowSettingsModal(true)}
              title={t.settingsTitle}
              className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-[#1e2129]"
            >
              <Settings size={17} />
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              title={t.logout}
              className="p-2 text-gray-400 hover:text-red-400 rounded-lg hover:bg-[#1e2129]"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>

        {/* Переключатель: Личные / Каналы */}
        <div className={`grid grid-cols-2 gap-1 p-2 ${bgMain} m-3 rounded-xl border border-[#23262f]`}>
          <button
            onClick={() => { setTab('chats'); setActiveRoom(null); activeRoomRef.current = null; }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition ${
              tab === 'chats' ? 'bg-[#232731] text-white shadow' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <MessageSquare size={15} /> {t.chats}
          </button>
          <button
            onClick={() => { setTab('channels'); setActiveRoom(null); activeRoomRef.current = null; }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition ${
              tab === 'channels' ? 'bg-[#232731] text-white shadow' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Radio size={15} /> {t.channels}
          </button>
        </div>

        {/* Поиск или создание канала */}
        {tab === 'chats' ? (
          <div className="px-3 mb-2 relative">
            <div className="flex items-center bg-[#1b1e25] border border-[#2a2e39] rounded-xl px-3 py-2">
              <Search size={16} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-sm w-full focus:outline-none text-gray-200"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="absolute left-3 right-3 mt-1 bg-[#1e2129] border border-[#323744] rounded-xl shadow-xl z-20 overflow-hidden">
                {searchResults.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => startDirectChat(u)}
                    className="w-full px-3 py-2.5 text-left text-sm hover:bg-[#2a2e39] flex items-center gap-2.5"
                  >
                    <Avatar profile={u} size="sm" isOnline={isPeerOnline(u.id)} />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{u.display_name || u.username}</div>
                      <div className="text-xs text-gray-400 truncate">@{u.username}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="px-3 mb-2">
            <button
              onClick={() => setShowCreateChannel(true)}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1e222b] hover:bg-[#282c37] border border-[#323744] rounded-xl text-sm font-medium transition"
            >
              <Plus size={16} /> {t.createChannel}
            </button>
          </div>
        )}

        {/* Список диалогов / каналов */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          {rooms.length === 0 && (
            <div className="flex flex-col items-center text-center text-xs text-gray-500 mt-8 px-4 gap-3">
              <QvexMascot size={64} />
              <p>{tab === 'chats' ? t.noChats : t.noChannels}</p>
            </div>
          )}
          {rooms.map((r) => {
            const title = r.is_channel ? r.name : r.peer?.display_name || `@${r.peer?.username || 'User'}`;
            const isSelected = activeRoom?.id === r.id;
            const peerOnline = !r.is_channel && isPeerOnline(r.peer?.id);
            const unread = unreadByRoom[r.id] ?? r.unreadCount ?? 0;
            const lastTime = r.lastMessage?.created_at
              ? new Date(r.lastMessage.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : null;

            return (
              <button
                key={r.id}
                onClick={() => openRoom(r)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                  isSelected ? 'bg-[#232731] border border-[#343946]' : 'hover:bg-[#1a1d24]'
                }`}
              >
                {r.is_channel ? (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-gray-600 flex items-center justify-center font-bold text-sm text-gray-200 shrink-0">
                    {r.name?.[0]?.toUpperCase()}
                  </div>
                ) : (
                  <Avatar profile={r.peer} size="md" isOnline={peerOnline} />
                )}
                <div className="overflow-hidden flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm truncate ${unread > 0 ? 'font-bold text-white' : 'font-medium'}`}>
                      {title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {lastTime && (
                        <span className={`text-[11px] ${unread > 0 ? 'text-gray-200 font-semibold' : 'text-gray-500'}`}>
                          {lastTime}
                        </span>
                      )}
                      {!r.is_channel && (
                        <span className={`text-[11px] ${peerOnline ? 'text-emerald-400' : 'text-gray-500'}`}>
                          {peerOnline ? t.onlineStatus : t.offlineStatus}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span className={`text-xs truncate ${unread > 0 ? 'text-gray-100 font-medium' : r.lastMessage ? 'text-gray-300' : 'text-gray-500'}`}>
                      {formatRoomPreview(r)}
                    </span>
                    {unread > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gray-200 text-black text-[11px] font-bold flex items-center justify-center shrink-0">
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Кнопка скачивания приложения */}
        {!isAppInstalled && (
          <div className="p-3 border-t border-[#23262f]">
            <button
              onClick={handleInstallClick}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-[#1b1f28] hover:bg-[#252a36] border border-[#303543] rounded-xl text-xs font-medium text-gray-200 transition"
            >
              <Download size={15} className="text-gray-300" />
              <span>{t.downloadApp}</span>
            </button>
          </div>
        )}
      </div>

      {/* ПРАВАЯ ПАНЕЛЬ */}
      <div className={`${!activeRoom ? 'hidden md:flex' : 'flex'} flex-1 flex-col ${bgMain}`}>
        {!activeRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
            <div className="max-w-lg w-full text-center">
              <div className="flex items-center justify-center gap-3">
                <QvexMascot size={92} />
              </div>
              <h2 className="text-2xl font-bold tracking-wide text-gray-100 mt-4">
                {t.welcomeTitle}
              </h2>
              <p className="text-sm text-gray-400 mt-1.5">
                {t.welcomeDesc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 text-left">
                <div className={`${bgCard} border border-[#252934] rounded-2xl p-4`}>
                  <div className="flex items-center gap-2 text-gray-100 font-semibold text-sm">
                    <MessageSquare size={16} className="text-gray-300" />
                    {t.featChatsTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featChatsDesc}
                  </p>
                </div>

                <div className={`${bgCard} border border-[#252934] rounded-2xl p-4`}>
                  <div className="flex items-center gap-2 text-gray-100 font-semibold text-sm">
                    <Radio size={16} className="text-gray-300" />
                    {t.featChannelsTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featChannelsDesc}
                  </p>
                </div>

                <div className={`${bgCard} border border-[#252934] rounded-2xl p-4`}>
                  <div className="flex items-center gap-2 text-gray-200 font-semibold text-sm">
                    <Flame size={16} className="text-gray-300" />
                    {t.featBurnTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featBurnDesc}
                  </p>
                </div>

                <div className={`${bgCard} border border-[#252934] rounded-2xl p-4`}>
                  <div className="flex items-center gap-2 text-gray-100 font-semibold text-sm">
                    <Pin size={16} className="text-gray-300" />
                    {t.featReactTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featReactDesc}
                  </p>
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-6">
                {t.welcomeHint}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Шапка чата */}
            <div className={`h-16 px-4 border-b border-[#23262f] ${bgSidebar} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <button
                  onClick={closeRoom}
                  className="md:hidden text-gray-400 hover:text-white pr-2 text-lg leading-none"
                >
                  ←
                </button>
                <div
                  onClick={() => !activeRoom.is_channel && activeRoom.peer && setViewedProfile(activeRoom.peer)}
                  className={`flex items-center gap-3 ${!activeRoom.is_channel ? 'cursor-pointer hover:opacity-85' : ''}`}
                >
                  {!activeRoom.is_channel && (
                    <Avatar profile={activeRoom.peer} size="sm" isOnline={activePeerOnline} />
                  )}
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-2">
                      {activeRoom.is_channel ? activeRoom.name : activeRoom.peer?.display_name || `@${activeRoom.peer?.username}`}
                      {activeRoom.is_channel && (
                        <span className="text-[10px] uppercase tracking-wider bg-[#262a34] text-gray-300 px-2 py-0.5 rounded">
                          {t.channelBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs flex items-center gap-1.5">
                      {activeRoom.is_channel ? (
                        <span className="text-gray-400">{activeRoom.description || t.communityChannel}</span>
                      ) : (
                        <>
                          <span className={activePeerOnline ? 'text-emerald-400 font-medium' : 'text-gray-500'}>
                            {activePeerOnline ? t.onlineStatus : t.offlineStatus}
                          </span>
                          {activeRoom.peer?.custom_status && (
                            <span className="text-gray-400 truncate">• {activeRoom.peer.custom_status}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Плашка закреплённого сообщения */}
            {pinnedMessage && (
              <div className="px-4 py-2 bg-[#171a22] border-b border-[#262a35] flex items-center justify-between gap-3 text-xs">
                <div
                  onClick={() => document.getElementById(`msg-${pinnedMessage.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                >
                  <Pin size={14} className="text-gray-300 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{t.pinnedMsg}</div>
                    <div className="text-gray-200 truncate">{cleanText(pinnedMessage.content)}</div>
                  </div>
                </div>
                <button
                  onClick={() => togglePin(pinnedMessage)}
                  title={t.unpin}
                  className="text-gray-400 hover:text-white p-1"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Сообщения */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3"
              onClick={() => {
                setOpenReactionPickerId(null);
                setDeleteMenuMsgId(null);
              }}
            >
              {visibleMessages.map((m) => {
                const isMine = m.sender_id === session.user.id;
                const isBurn = m.content?.startsWith('__BURN__');
                const isSched = m.content?.startsWith('__SCHED__') && m.unlock_at && new Date(m.unlock_at) > now;
                const parentMsg = m.reply_to_id ? visibleMessages.find((x) => x.id === m.reply_to_id) : null;
                const secLeft = isBurn && m.unlock_at ? Math.max(0, Math.ceil((new Date(m.unlock_at).getTime() - now.getTime()) / 1000)) : 0;
                const reactionsObj: Record<string, string[]> = m.reactions || {};

                const actionIconSize = fontSize === 'lg' ? 17 : fontSize === 'sm' ? 12 : 14;
                const reactionSvgSize = fontSize === 'lg' ? 18 : fontSize === 'sm' ? 13 : 15;
                const reactionBadgeClass =
                  fontSize === 'lg'
                    ? 'px-3 py-1.5 text-sm gap-2'
                    : fontSize === 'sm'
                    ? 'px-2 py-0.5 text-[11px] gap-1'
                    : 'px-2.5 py-1 text-xs gap-1.5';

                return (
                  <div
                    id={`msg-${m.id}`}
                    key={m.id}
                    className={`group flex flex-col ${isMine && !activeRoom.is_channel ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteMenuMsgId(null);
                        setOpenReactionPickerId(openReactionPickerId === m.id ? null : m.id);
                      }}
                      className={`relative cursor-pointer max-w-[82%] md:max-w-[65%] rounded-2xl px-4 py-2.5 border transition ${
                        m.is_pinned ? 'ring-1 ring-gray-500/60' : ''
                      } ${
                        activeRoom.is_channel
                          ? 'w-full max-w-2xl bg-[#161920] border-[#282c37]'
                          : isMine
                          ? 'bg-[#252934] border-[#383e4d] text-gray-100'
                          : 'bg-[#16181f] border-[#242832] text-gray-200'
                      }`}
                    >
                      {parentMsg && (
                        <div className="mb-1.5 pl-2.5 border-l-2 border-gray-400 text-xs text-gray-400 bg-black/20 py-1 pr-2 rounded-r">
                          <span className="font-semibold">@{parentMsg.sender?.username}: </span>
                          {cleanText(parentMsg.content).slice(0, 60)}
                        </div>
                      )}

                      {isSched && (
                        <div className="flex items-center gap-1.5 text-gray-300 text-[11px] mb-1">
                          <Clock size={12} />
                          <span>
                            {t.scheduledFor}{' '}
                            {new Date(m.unlock_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      )}

                      <div className={`${msgFontClass} whitespace-pre-wrap break-words`}>
                        {cleanText(m.content)}
                      </div>

                      {Object.keys(reactionsObj).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {Object.entries(reactionsObj).map(([rId, userIds]) => {
                            const iReacted = userIds.includes(session.user.id);
                            return (
                              <button
                                key={rId}
                                onClick={(e) => { e.stopPropagation(); toggleReaction(m, rId); }}
                                className={`flex items-center rounded-full border transition ${reactionBadgeClass} ${
                                  iReacted
                                    ? 'bg-gradient-to-r from-[#2e3340] to-[#232731] border-gray-400 text-gray-100 shadow-sm'
                                    : 'bg-[#12141a]/80 border-[#2b303d] text-gray-400 hover:border-gray-500 hover:text-gray-200'
                                }`}
                              >
                                <MetallicReactionIcon id={rId} active={iReacted} size={reactionSvgSize} />
                                <span className={`${fontSize === 'lg' ? 'text-xs' : 'text-[11px]'} font-medium`}>
                                  {userIds.length}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div
                        className={`flex items-center justify-between gap-3 mt-1.5 text-gray-400 ${
                          fontSize === 'lg' ? 'text-xs' : fontSize === 'sm' ? 'text-[10px]' : 'text-[11px]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {m.is_edited && <span className="italic text-gray-400">({t.editedLabel})</span>}
                          {isBurn && (
                            <span className="flex items-center gap-0.5 text-gray-200 font-medium">
                              <Flame size={actionIconSize} /> {secLeft}{t.sec}
                            </span>
                          )}
                          {m.is_pinned && <Pin size={actionIconSize} className="text-gray-300" />}
                        </div>

                        <div className="flex items-center gap-2.5">
                          {isMine && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditMessage(m);
                              }}
                              className="hover:text-white flex items-center gap-1 p-0.5"
                              title={t.editMsgTitle}
                            >
                              <Pencil size={actionIconSize} />
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePin(m);
                            }}
                            className="hover:text-white flex items-center gap-1 p-0.5"
                            title={m.is_pinned ? t.unpin : t.pin}
                          >
                            <Pin size={actionIconSize} />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenReactionPickerId(null);
                              setDeleteMenuMsgId(null);
                              setReplyTo(m);
                            }}
                            className="hover:text-white flex items-center gap-1 p-0.5"
                          >
                            <CornerDownRight size={actionIconSize} /> {t.thread}
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenReactionPickerId(null);
                              setDeleteMenuMsgId(deleteMenuMsgId === m.id ? null : m.id);
                            }}
                            className="hover:text-red-400 flex items-center gap-1 p-0.5"
                            title="Удалить"
                          >
                            <Trash2 size={actionIconSize} />
                          </button>
                        </div>
                      </div>

                      {deleteMenuMsgId === m.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute bottom-8 right-2 bg-[#1a1d26] border border-[#363c4b] rounded-xl p-1.5 shadow-2xl flex flex-col gap-1 z-30 min-w-[160px]"
                        >
                          <button
                            onClick={() => handleDeleteForMe(m.id)}
                            className={`w-full text-left px-3 py-1.5 rounded-lg ${msgFontClass} text-gray-200 hover:bg-[#262a37] transition`}
                          >
                            {t.deleteForMe}
                          </button>
                          {isMine && (
                            <button
                              onClick={() => handleDeleteForEveryone(m.id)}
                              className={`w-full text-left px-3 py-1.5 rounded-lg ${msgFontClass} text-red-400 hover:bg-[#2a1d22] transition`}
                            >
                              {t.deleteForAll}
                            </button>
                          )}
                        </div>
                      )}

                      {openReactionPickerId === m.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute -top-12 right-2 bg-[#1a1d26] border border-[#363c4b] rounded-full px-3 py-1.5 shadow-2xl flex items-center gap-2 z-20"
                        >
                          {QVEX_REACTIONS.map((item) => {
                            const isSelected = (reactionsObj[item.id] || []).includes(session.user.id);
                            return (
                              <button
                                key={item.id}
                                onClick={() => toggleReaction(m, item.id)}
                                title={item.label}
                                className={`p-1 rounded-full transition hover:scale-115 ${
                                  isSelected ? 'bg-[#2f3543] ring-1 ring-gray-400' : 'hover:bg-[#252935]'
                                }`}
                              >
                                <MetallicReactionIcon id={item.id} active={isSelected} size={reactionSvgSize + 2} />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Панель редактирования сообщения */}
            {editingMsg ? (
              <div className={`p-3 ${bgSidebar} border-t border-[#23262f]`}>
                <div className="flex items-center justify-between text-xs text-gray-300 mb-2 px-1">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Pencil size={13} className="text-gray-400" /> {t.editMsgTitle}
                  </span>
                  <button
                    onClick={() => { setEditingMsg(null); setEditText(''); }}
                    className="text-gray-400 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                </div>
                <form onSubmit={handleSaveEditMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="flex-1 bg-[#1b1e25] border border-[#383e4d] rounded-xl px-4 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-gray-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gradient-to-r from-gray-200 to-gray-400 text-black font-semibold rounded-xl hover:opacity-90 transition text-sm"
                  >
                    {t.saveEdit}
                  </button>
                </form>
              </div>
            ) : canPost ? (
              /* Ввод сообщения */
              <div className={`p-3 ${bgSidebar} border-t border-[#23262f]`}>
                {(replyTo || burnSeconds > 0 || scheduleMinutes > 0) && (
                  <div className="flex items-center justify-between bg-[#1b1e26] px-3 py-1.5 rounded-lg mb-2 text-xs text-gray-300">
                    <div className="flex items-center gap-3 flex-wrap">
                      {replyTo && (
                        <span className="flex items-center gap-1">
                          <CornerDownRight size={13} className="text-gray-400" />
                          {t.threadTo} «{cleanText(replyTo.content).slice(0, 28)}...»
                        </span>
                      )}
                      {burnSeconds > 0 && (
                        <span className="flex items-center gap-1 text-gray-200">
                          <Flame size={13} /> {t.burnTimer}{' '}
                          {burnSeconds < 60 ? `${burnSeconds} ${t.sec}` : `${burnSeconds / 60} ${t.min}`}
                        </span>
                      )}
                      {scheduleMinutes > 0 && (
                        <span className="flex items-center gap-1 text-gray-200">
                          <Clock size={13} /> {t.scheduleTimer} {scheduleMinutes} {t.min}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => { setReplyTo(null); setBurnSeconds(0); setScheduleMinutes(0); }}
                      className="text-gray-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={sendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleMinutes(0);
                      setBurnSeconds(burnSeconds === 0 ? 15 : burnSeconds === 15 ? 60 : burnSeconds === 60 ? 3600 : 0);
                    }}
                    title={t.featBurnTitle}
                    className={`p-2.5 rounded-xl border transition ${
                      burnSeconds > 0
                        ? 'bg-[#2d323e] border-gray-400 text-white'
                        : 'bg-[#1b1e25] border-[#2a2e39] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Flame size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBurnSeconds(0);
                      setScheduleMinutes(scheduleMinutes === 0 ? 10 : scheduleMinutes === 10 ? 60 : 0);
                    }}
                    title={t.scheduleTimer}
                    className={`p-2.5 rounded-xl border transition ${
                      scheduleMinutes > 0
                        ? 'bg-[#2d323e] border-gray-400 text-white'
                        : 'bg-[#1b1e25] border-[#2a2e39] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Clock size={18} />
                  </button>

                  <input
                    type="text"
                    placeholder={activeRoom.is_channel ? t.postPlaceholder : t.msgPlaceholder}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 bg-[#1b1e25] border border-[#2a2e39] rounded-xl px-4 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-gray-500"
                  />

                  <button
                    type="submit"
                    className="p-2.5 bg-gradient-to-r from-gray-200 to-gray-400 text-black rounded-xl hover:opacity-90 transition"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            ) : (
              <div className={`p-3 ${bgSidebar} border-t border-[#23262f] text-center text-xs text-gray-500`}>
                {t.onlyOwnerPost}
              </div>
            )}
          </>
        )}
      </div>

      {/* МОДАЛЬНОЕ ОКНО: УСТАНОВКА ПРИЛОЖЕНИЯ НА ПК И ТЕЛЕФОН */}
      {showInstallModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <QvexLogo size={32} />
                <h3 className="font-bold text-lg">{t.installModalTitle}</h3>
              </div>
              <button onClick={() => setShowInstallModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              {t.installModalDesc}
            </p>

            {deferredPrompt && (
              <button
                onClick={async () => {
                  deferredPrompt.prompt();
                  const { outcome } = await deferredPrompt.userChoice;
                  if (outcome === 'accepted') {
                    setDeferredPrompt(null);
                    setIsAppInstalled(true);
                    localStorage.setItem('qvex_installed', 'true');
                  }
                  setShowInstallModal(false);
                }}
                className="w-full py-2.5 bg-gradient-to-r from-gray-200 to-gray-400 text-black font-semibold rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2 text-sm"
              >
                <Download size={16} /> {t.installNowBtn}
              </button>
            )}

            <div className="space-y-3 pt-1">
              <div className="p-3.5 bg-[#1e212b] border border-[#313644] rounded-xl">
                <div className="flex items-center gap-2 font-semibold text-sm text-gray-100">
                  <Monitor size={16} className="text-gray-300" />
                  {t.installPcTitle}
                </div>
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                  {t.installPcSteps}
                </p>
              </div>

              <div className="p-3.5 bg-[#1e212b] border border-[#313644] rounded-xl">
                <div className="flex items-center gap-2 font-semibold text-sm text-gray-100">
                  <Smartphone size={16} className="text-gray-300" />
                  {t.installPhoneTitle}
                </div>
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                  {t.installPhoneSteps}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО: БАЗОВЫЕ НАСТРОЙКИ ПРИЛОЖЕНИЯ */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Settings size={19} /> {t.settingsTitle}
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <button
              onClick={() => { setShowSettingsModal(false); openMyProfile(); }}
              className="w-full flex items-center justify-between p-3 bg-[#1e212b] hover:bg-[#262a37] border border-[#313644] rounded-xl transition"
            >
              <div className="flex items-center gap-3">
                <Avatar profile={profile} size="sm" />
                <div className="text-left">
                  <div className="text-sm font-semibold">{profile?.display_name || profile?.username}</div>
                  <div className="text-xs text-gray-400">{t.editProfileShortcut}</div>
                </div>
              </div>
              <UserCog size={18} className="text-gray-400" />
            </button>

            <div>
              <label className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <Globe size={14} /> {t.langLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLang('ru')}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition ${
                    lang === 'ru'
                      ? 'bg-gray-200 text-black border-gray-200'
                      : 'bg-[#1e212b] text-gray-300 border-[#313644] hover:bg-[#262a37]'
                  }`}
                >
                  🇷🇺 Русский
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition ${
                    lang === 'en'
                      ? 'bg-gray-200 text-black border-gray-200'
                      : 'bg-[#1e212b] text-gray-300 border-[#313644] hover:bg-[#262a37]'
                  }`}
                >
                  🇬🇧 English
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <Palette size={14} /> {t.themeLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTheme('graphite')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition ${
                    theme === 'graphite'
                      ? 'bg-gray-200 text-black border-gray-200'
                      : 'bg-[#1e212b] text-gray-300 border-[#313644] hover:bg-[#262a37]'
                  }`}
                >
                  {t.themeGraphite}
                </button>
                <button
                  onClick={() => setTheme('oled')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition ${
                    theme === 'oled'
                      ? 'bg-gray-200 text-black border-gray-200'
                      : 'bg-[#1e212b] text-gray-300 border-[#313644] hover:bg-[#262a37]'
                  }`}
                >
                  {t.themeOled}
                </button>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <Type size={14} /> {t.fontSizeLabel}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`py-2 px-3 rounded-xl border text-xs font-medium transition ${
                      fontSize === sz
                        ? 'bg-gray-200 text-black border-gray-200'
                        : 'bg-[#1e212b] text-gray-300 border-[#313644] hover:bg-[#262a37]'
                    }`}
                  >
                    {sz === 'sm' ? t.fontSm : sz === 'md' ? t.fontMd : t.fontLg}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1e212b] border border-[#313644] rounded-xl">
              <div className="flex items-center gap-3">
                <Volume2 size={18} className="text-gray-300 shrink-0" />
                <div>
                  <div className="text-sm font-medium">{t.soundLabel}</div>
                  <div className="text-xs text-gray-400">{t.soundDesc}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playNotifySound();
                }}
                className={`w-11 h-6 rounded-full transition relative shrink-0 ${
                  soundEnabled ? 'bg-gray-300' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full transition ${
                    soundEnabled ? 'left-6 bg-black' : 'left-1 bg-white'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1e212b] border border-[#313644] rounded-xl">
              <div className="flex items-center gap-3">
                <SmartphoneNfc size={18} className="text-gray-300 shrink-0" />
                <div>
                  <div className="text-sm font-medium">{t.vibrateLabel}</div>
                  <div className="text-xs text-gray-400">{t.vibrateDesc}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  const next = !vibrateEnabled;
                  setVibrateEnabled(next);
                  if (next) triggerVibration();
                }}
                className={`w-11 h-6 rounded-full transition relative shrink-0 ${
                  vibrateEnabled ? 'bg-gray-300' : 'bg-gray-700'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full transition ${
                    vibrateEnabled ? 'left-6 bg-black' : 'left-1 bg-white'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#1e212b] border border-[#313644] rounded-xl gap-3">
              <div className="flex items-center gap-3">
                <Bell size={18} className="text-gray-300 shrink-0" />
                <div>
                  <div className="text-sm font-medium">{t.pushLabel}</div>
                  <div className="text-xs text-gray-400">{t.pushDesc}</div>
                </div>
              </div>
              {notifPermission === 'granted' ? (
                <span className="text-xs px-2.5 py-1 rounded-lg bg-[#2a303d] text-gray-200 font-medium shrink-0">
                  {t.pushEnabled}
                </span>
              ) : notifPermission === 'denied' ? (
                <span className="text-[11px] text-red-400 text-right shrink-0">
                  {t.pushBlocked}
                </span>
              ) : (
                <button
                  onClick={requestPushPermission}
                  className="text-xs px-3 py-1.5 rounded-lg bg-gray-200 text-black font-semibold hover:bg-white transition shrink-0"
                >
                  {t.pushEnableBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО: НАСТРОЙКА СВОЕГО ПРОФИЛЯ + ССЫЛКА И QR-КОД */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg">{t.profileTitle}</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex flex-col items-center gap-2.5">
                <div className="relative group">
                  <Avatar profile={{ ...profile, avatar_url: pAvatar, display_name: pDisplayName || pUsername }} size="lg" />
                  <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
                    <Camera size={22} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-gray-400 hover:text-gray-200 cursor-pointer underline">
                    {t.choosePhoto}
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                  {pAvatar && (
                    <button
                      type="button"
                      onClick={() => setPAvatar('')}
                      className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 underline"
                    >
                      <Trash2 size={12} /> {t.deletePhoto}
                    </button>
                  )}
                </div>
              </div>

              {currentNickForLink && (
                <div className="p-3.5 bg-[#1b1e27] border border-[#2e3342] rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-300 flex items-center gap-1.5">
                      <Link2 size={14} className="text-gray-400" /> {t.inviteSectionTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowProfileQr(!showProfileQr)}
                      className="text-xs text-gray-300 hover:text-white bg-[#252936] border border-[#353b4d] px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
                    >
                      <QrCode size={13} /> {showProfileQr ? t.hideQr : t.showQr}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={inviteLink}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="flex-1 bg-[#13151c] border border-[#2a2f3d] rounded-lg px-2.5 py-1.5 text-xs text-gray-300 focus:outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={handleCopyInviteLink}
                      className="px-3 py-1.5 bg-[#282d3b] hover:bg-[#323849] border border-[#3b4256] rounded-lg text-xs font-medium text-gray-100 flex items-center gap-1.5 shrink-0 transition"
                    >
                      {copiedInvite ? <Check size={13} className="text-gray-200" /> : <Copy size={13} />}
                      {copiedInvite ? t.copied : t.copyLink}
                    </button>
                  </div>

                  {showProfileQr && (
                    <div className="pt-2 flex flex-col items-center gap-2">
                      <div className="p-2.5 bg-[#161920] border border-[#343a4b] rounded-2xl shadow-inner">
                        <img
                          src={qrImageUrl}
                          alt="QVEX QR"
                          className="w-40 h-40 rounded-lg"
                        />
                      </div>
                      <span className="text-[11px] text-gray-400 text-center">@{currentNickForLink}</span>
                    </div>
                  )}

                  <p className="text-[11px] text-gray-500 leading-snug">
                    {t.inviteHint}
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.displayName}</label>
                <input
                  type="text"
                  placeholder={t.displayNamePlaceholder}
                  value={pDisplayName}
                  onChange={(e) => setPDisplayName(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.usernameLabel}</label>
                <input
                  type="text"
                  required
                  placeholder="chech_ya"
                  value={pUsername}
                  onChange={(e) => setPUsername(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.statusLabel}</label>
                <input
                  type="text"
                  placeholder={t.statusPlaceholder}
                  value={pStatus}
                  onChange={(e) => setPStatus(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-gray-400 mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_PRESETS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPStatus(st)}
                      className="text-xs bg-[#222631] hover:bg-[#2c313f] border border-[#343949] px-2.5 py-1 rounded-lg text-gray-300 transition"
                    >
                      {st}
                    </button>
                  ))}
                  {pStatus && (
                    <button
                      type="button"
                      onClick={() => setPStatus('')}
                      className="text-xs bg-[#2a1d21] hover:bg-[#38242a] border border-[#4a2e36] px-2.5 py-1 rounded-lg text-red-300 transition"
                    >
                      {t.removeStatus}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.bioLabel}</label>
                <textarea
                  rows={2}
                  placeholder={t.bioPlaceholder}
                  value={pBio}
                  onChange={(e) => setPBio(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-gray-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full bg-gradient-to-r from-gray-200 to-gray-400 text-black font-semibold py-2.5 rounded-xl hover:opacity-90 transition"
              >
                {savingProfile ? t.saving : t.saveProfile}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО: ПРОСМОТР КАРТОЧКИ СОБЕСЕДНИКА */}
      {viewedProfile && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-sm text-center relative shadow-2xl">
            <button
              onClick={() => setViewedProfile(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <div className="flex justify-center mb-3">
              <Avatar profile={viewedProfile} size="lg" isOnline={isPeerOnline(viewedProfile.id)} />
            </div>
            <h3 className="font-bold text-lg">{viewedProfile.display_name || viewedProfile.username}</h3>
            <p className="text-xs text-gray-400">@{viewedProfile.username}</p>
            <div className="mt-2">
              <span
                className={`inline-block text-xs px-2.5 py-0.5 rounded-full border ${
                  isPeerOnline(viewedProfile.id)
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-[#1d2028] border-[#2d3240] text-gray-400'
                }`}
              >
                {isPeerOnline(viewedProfile.id) ? t.onlineStatus : t.offlineStatus}
              </span>
            </div>
            {viewedProfile.custom_status && (
              <div className="inline-block mt-2 text-xs bg-[#222631] border border-[#343949] px-3 py-1 rounded-full text-gray-200">
                {viewedProfile.custom_status}
              </div>
            )}
            {viewedProfile.bio && (
              <p className="text-sm text-gray-300 mt-4 bg-[#1c2029] p-3 rounded-xl border border-[#2a2f3c]">
                {viewedProfile.bio}
              </p>
            )}
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО СОЗДАНИЯ КАНАЛА */}
      {showCreateChannel && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">{t.newChannelTitle}</h3>
              <button onClick={() => setShowCreateChannel(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.channelNameLabel}</label>
                <input
                  type="text"
                  required
                  placeholder="QVEX News"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">{t.channelDescLabel}</label>
                <input
                  type="text"
                  placeholder={t.channelDescPlaceholder}
                  value={channelDesc}
                  onChange={(e) => setChannelDesc(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gray-200 text-black font-semibold py-2.5 rounded-xl hover:bg-white transition"
              >
                {t.createChannel}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}