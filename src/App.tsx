import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from './supabase';
import {
  MessageSquare, Radio, Search, Send, Plus, LogOut,
  CornerDownRight, Clock, Flame, Pin, X, Camera, Settings, Trash2,
  Globe, Palette, Volume2, Type, UserCog, Download, Smartphone, Monitor,
  Copy, Check, QrCode, Bell, BellOff, BellRing, SmartphoneNfc, Pencil,
  Paperclip, Mic, Square, Image as ImageIcon, Film, Loader2, ArrowLeft,
  Lock, Users, UserPlus, LogOut as LeaveIcon, FileText,
  Archive, ArchiveRestore, RotateCw, FlipHorizontal, SlidersHorizontal, Sparkles
} from 'lucide-react';

// Утилита преобразования VAPID Public Key для PushManager
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

// Тихая подписка текущего устройства на фоновые Push-уведомления через Supabase push_config
const subscribeDeviceToPush = async (userId: string) => {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission !== 'granted') return;

    const { data: cfg, error: cfgErr } = await supabase
      .from('push_config')
      .select('vapid_public_key')
      .eq('id', 1)
      .maybeSingle();

    if (cfgErr || !cfg?.vapid_public_key) return;

    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(cfg.vapid_public_key.trim()),
      });
    }

    const json = sub.toJSON();
    if (json.endpoint && json.keys?.p256dh && json.keys?.auth) {
      await supabase.from('push_subscriptions').upsert(
        {
          user_id: userId,
          endpoint: json.endpoint,
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'endpoint' }
      );
    }
  } catch {
    // Тихо игнорируем сбой сети или блокировку Push со стороны браузера
  }
};

// Генерация уникального пригласительного кода канала
const generateInviteCode = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let res = '';
  for (let i = 0; i < 10; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
};

// Системные фоны баннера профиля и каналов
const SYSTEM_BANNERS = [
  {
    id: 'preset:graphite',
    labelRu: 'Графит',
    labelEn: 'Graphite',
    style: 'linear-gradient(135deg, #4b5563 0%, #1f242d 55%, #111318 100%)',
  },
  {
    id: 'preset:titanium',
    labelRu: 'Титан',
    labelEn: 'Titanium',
    style: 'linear-gradient(135deg, #9ca3af 0%, #4b5563 45%, #181b22 100%)',
  },
  {
    id: 'preset:obsidian',
    labelRu: 'Обсидиан',
    labelEn: 'Obsidian',
    style: 'linear-gradient(135deg, #272b36 0%, #14171f 50%, #090a0d 100%)',
  },
  {
    id: 'preset:emerald',
    labelRu: 'Изумруд',
    labelEn: 'Emerald',
    style: 'linear-gradient(135deg, #10b981 0%, #065f46 45%, #11181c 100%)',
  },
  {
    id: 'preset:midnight',
    labelRu: 'Полночь',
    labelEn: 'Midnight',
    style: 'linear-gradient(135deg, #3b82f6 0%, #1e3a8a 45%, #11141d 100%)',
  },
] as const;

const getBannerStyle = (bannerUrl?: string | null): React.CSSProperties => {
  if (!bannerUrl) {
    return { background: SYSTEM_BANNERS[0].style };
  }
  if (bannerUrl.startsWith('preset:')) {
    const found = SYSTEM_BANNERS.find((b) => b.id === bannerUrl);
    return { background: found ? found.style : SYSTEM_BANNERS[0].style };
  }
  return {
    backgroundImage: `url(${bannerUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };
};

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
    profileNav: 'Профиль',
    settingsNav: 'Настройки',
    today: 'Сегодня',
    yesterday: 'Вчера',
    searchPlaceholder: 'Найти по @нику или имени...',
    searchChannelsPlaceholder: 'Найти канал по названию или ссылке...',
    unifiedSearchPlaceholder: 'Поиск людей, @ников и каналов...',
    createChannel: 'Создать канал',
    noChats: 'Векс ждёт твоих первых сообщений! Введи @никнейм друга в поиске выше.',
    noChannels: 'Ты пока не подписан ни на один канал. Создай свой или найди публичный канал в поиске выше!',
    noChannelsFound: 'Публичные каналы не найдены. Приватный канал можно открыть только по пригласительной ссылке.',
    openChannelBtn: 'Открыть',
    subscribedBadge: 'Вы подписаны',
    publicChannel: 'Публичный канал',
    privateChannel: 'Приватный канал',
    communityChannel: 'Канал сообщества',
    channelBadge: 'Канал',
    subscribersLabel: 'Подписчики',
    channelTypeLabel: 'Тип канала',
    channelDescRowLabel: 'Описание',
    channelInviteRowLabel: 'Пригласительная ссылка',
    channelProfileTitle: 'Профиль канала',
    editChannelTitle: 'Редактирование канала',
    editChannelBtn: 'Редактировать канал',
    joinChannelBtn: 'Подписаться на канал',
    leaveChannelBtn: 'Выйти из канала',
    channelAccessHint: 'Нажми «Подписаться на канал», чтобы получать новые посты в свой список каналов.',
    privateChannelToggle: 'Приватный канал (только по ссылке)',
    privateChannelHint: 'Не отображается в поиске по названию — вход только по уникальной ссылке или QR-коду.',
    publicChannelHint: 'Виден в поиске по названию и доступен по пригласительной ссылке.',
    channelNotFound: 'Канал по этой ссылке не найден или был удалён.',
    onlineStatus: 'В сети',
    offlineStatus: 'Не в сети',
    youPrefix: 'Вы: ',
    sentStatus: 'Отправлено',
    readStatus: 'Прочитано',
    burnPreview: 'Секретное сообщение',
    photoPreview: '📷 Фото',
    videoPreview: '🎬 Видео',
    audioPreview: '🎤 Голосовое сообщение',
    filePreview: '📎 Файл',
    attachMedia: 'Прикрепить фото или видео',
    attachDoc: 'Прикрепить файл или документ',
    recordVoice: 'Записать голосовое сообщение',
    stopAndSendVoice: 'Остановить и отправить',
    cancelVoice: 'Отменить запись',
    recordingVoice: 'Запись голосового...',
    uploadingMedia: 'Отправка файла...',
    mediaCaptionPlaceholder: 'Добавить подпись...',
    fileTooLarge: 'Файл слишком большой (максимум 50 МБ)',
    micError: 'Нет доступа к микрофону. Разреши использование микрофона в браузере.',
    welcomeTitle: 'Добро пожаловать в QVEX',
    welcomeDesc: 'Быстрый, стильный и без лишнего шума. Маскот Векс уже на связи — вот что доступно:',
    featChatsTitle: 'Личные чаты и ветки',
    featChatsDesc: 'Мгновенная переписка по @никнейму с удобными ветками ответов.',
    featChannelsTitle: 'Уникальные каналы',
    featChannelsDesc: 'Создавай публичные или приватные каналы с профилем, обложкой и ссылкой-приглашением.',
    featBurnTitle: 'Исчезающие сообщения',
    featBurnDesc: 'Секретные сообщения с таймером сгорания и отложенная отправка.',
    featReactTitle: 'Фото, видео, файлы и голосовые',
    featReactDesc: 'Обменивайся медиафайлами, документами и голосовыми прямо в диалогах.',
    welcomeHint: 'Выбери диалог слева или найди друга по @никнейму, чтобы начать общение.',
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
    editProfileTitle: 'Редактирование профиля',
    editProfileBtn: 'Редактировать профиль',
    sendMessageBtn: 'Написать сообщение',
    statusRowLabel: 'Статус',
    bioRowLabel: 'О себе',
    usernameRowLabel: 'Имя пользователя',
    bannerLabel: 'Фон баннера',
    uploadBannerBtn: 'Своё фото',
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
    inviteSectionTitle: 'QR-код и ссылка для быстрого входа',
    inviteHint: 'Отправь ссылку другу или покажи QR-код — откроется автоматически.',
    copied: 'Скопировано!',
    copyLink: 'Копировать ссылку',
    saving: 'Сохранение...',
    saveProfile: 'Сохранить изменения',
    newChannelTitle: 'Новый канал в QVEX',
    channelNameLabel: 'Название канала',
    channelDescLabel: 'Описание',
    channelDescPlaceholder: 'О чем этот канал?',
    settingsTitle: 'Настройки QVEX',
    langLabel: 'Язык интерфейса',
    themeLabel: 'Тема оформления',
    themeGraphite: 'Графит (тёмная)',
    themeOled: 'Чёрная (OLED)',
    themeLight: 'Светлая сталь',
    fontSizeLabel: 'Размер текста и иконок сообщений',
    fontSm: 'Мелкий',
    fontMd: 'Обычный',
    fontLg: 'Крупный',
    soundLabel: 'Громкий звук сообщений',
    soundDesc: 'Чёткий двойной сигнал при получении сообщения',
    vibrateLabel: 'Вибрация при сообщениях',
    vibrateDesc: 'Виброотклик смартфона при входящем сообщении',
    pushLabel: 'Push-уведомления в фоне',
    pushDesc: 'Присылать уведомления и счётчик даже при закрытом приложении',
    pushEnabled: 'Включены',
    pushEnableBtn: 'Разрешить',
    pushBlocked: 'Заблокировано в браузере',
    editProfileShortcut: 'Открыть и редактировать профиль',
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
    profileNav: 'Profile',
    settingsNav: 'Settings',
    today: 'Today',
    yesterday: 'Yesterday',
    searchPlaceholder: 'Find by @username or name...',
    searchChannelsPlaceholder: 'Search public channels by name or link...',
    unifiedSearchPlaceholder: 'Search people, @users & channels...',
    createChannel: 'Create channel',
    noChats: 'Vex is waiting for your first chats! Search for a friend by @username above.',
    noChannels: 'You have not joined any channels yet. Create your own or search for a public channel above!',
    noChannelsFound: 'No public channels found. Private channels can only be opened via an invite link.',
    openChannelBtn: 'Open',
    subscribedBadge: 'Joined',
    publicChannel: 'Public channel',
    privateChannel: 'Private channel',
    communityChannel: 'Community channel',
    channelBadge: 'Channel',
    subscribersLabel: 'Subscribers',
    channelTypeLabel: 'Visibility',
    channelDescRowLabel: 'Description',
    channelInviteRowLabel: 'Invite link',
    channelProfileTitle: 'Channel Profile',
    editChannelTitle: 'Edit Channel',
    editChannelBtn: 'Edit Channel',
    joinChannelBtn: 'Subscribe to Channel',
    leaveChannelBtn: 'Leave Channel',
    channelAccessHint: 'Tap "Subscribe to Channel" to keep it in your channel list.',
    privateChannelToggle: 'Private channel (invite link only)',
    privateChannelHint: 'Hidden from name search — accessible only via unique invite link or QR code.',
    publicChannelHint: 'Discoverable by name in search and via invite link.',
    channelNotFound: 'Channel not found or has been deleted.',
    onlineStatus: 'Online',
    offlineStatus: 'Offline',
    youPrefix: 'You: ',
    sentStatus: 'Sent',
    readStatus: 'Read',
    burnPreview: 'Disappearing message',
    photoPreview: '📷 Photo',
    videoPreview: '🎬 Video',
    audioPreview: '🎤 Voice message',
    filePreview: '📎 File',
    attachMedia: 'Attach photo or video',
    attachDoc: 'Attach file or document',
    recordVoice: 'Record voice message',
    stopAndSendVoice: 'Stop and send',
    cancelVoice: 'Cancel recording',
    recordingVoice: 'Recording voice...',
    uploadingMedia: 'Uploading file...',
    mediaCaptionPlaceholder: 'Add a caption...',
    fileTooLarge: 'File is too large (max 50 MB)',
    micError: 'Microphone access denied. Please allow microphone access in your browser.',
    welcomeTitle: 'Welcome to QVEX',
    welcomeDesc: 'Fast, sleek, and noise-free. Mascot Vex is online — here is what you can do:',
    featChatsTitle: 'Direct Chats & Threads',
    featChatsDesc: 'Instant real-time messaging by @username with clean reply threads.',
    featChannelsTitle: 'Unique Channels',
    featChannelsDesc: 'Create public or private channels with custom banners, avatars, and invite links.',
    featBurnTitle: 'Disappearing & Scheduled',
    featBurnDesc: 'Send self-destructing secret messages or schedule messages for later.',
    featReactTitle: 'Photos, Videos, Files & Voice',
    featReactDesc: 'Share media, documents, and record voice messages right inside your chats.',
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
    editProfileTitle: 'Edit Profile',
    editProfileBtn: 'Edit Profile',
    sendMessageBtn: 'Send Message',
    statusRowLabel: 'Status',
    bioRowLabel: 'Bio',
    usernameRowLabel: 'Username',
    bannerLabel: 'Banner Background',
    uploadBannerBtn: 'Custom photo',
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
    inviteSectionTitle: 'QR Code & Invite Link',
    inviteHint: 'Share this link or scan the QR code to open instantly.',
    copied: 'Copied!',
    copyLink: 'Copy link',
    saving: 'Saving...',
    saveProfile: 'Save Changes',
    newChannelTitle: 'New QVEX Channel',
    channelNameLabel: 'Channel Name',
    channelDescLabel: 'Description',
    channelDescPlaceholder: 'What is this channel about?',
    settingsTitle: 'QVEX Settings',
    langLabel: 'Interface Language',
    themeLabel: 'Appearance Theme',
    themeGraphite: 'Graphite (Dark)',
    themeOled: 'Pure Black (OLED)',
    themeLight: 'Steel Light',
    fontSizeLabel: 'Message Text & Icon Size',
    fontSm: 'Small',
    fontMd: 'Medium',
    fontLg: 'Large',
    soundLabel: 'Loud Notification Sound',
    soundDesc: 'Clear double chime on incoming messages',
    vibrateLabel: 'Vibration on Messages',
    vibrateDesc: 'Vibrate smartphone on incoming messages',
    pushLabel: 'Background Push Notifications',
    pushDesc: 'Deliver notifications and app badge even when app is closed',
    pushEnabled: 'Enabled',
    pushEnableBtn: 'Allow',
    pushBlocked: 'Blocked in browser',
    editProfileShortcut: 'Open & edit profile',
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

// Парсинг вложений в контенте сообщения
type MediaPayload = {
  type: 'image' | 'video' | 'audio' | 'file';
  url: string;
  caption?: string;
  name?: string;
  size?: number;
};

const formatFileSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const parseMessageContent = (raw?: string): {
  isBurn: boolean;
  isSched: boolean;
  media: MediaPayload | null;
  text: string;
} => {
  if (!raw) return { isBurn: false, isSched: false, media: null, text: '' };
  let rest = raw;
  let isBurn = false;
  let isSched = false;

  if (rest.startsWith('__BURN__')) {
    isBurn = true;
    rest = rest.slice('__BURN__'.length);
  } else if (rest.startsWith('__SCHED__')) {
    isSched = true;
    rest = rest.slice('__SCHED__'.length);
  }

  if (rest.startsWith('__MEDIA__')) {
    try {
      const parsed = JSON.parse(rest.slice('__MEDIA__'.length));
      if (parsed && parsed.url && parsed.type) {
        return {
          isBurn,
          isSched,
          media: {
            type: parsed.type,
            url: parsed.url,
            caption: parsed.caption || '',
            name: parsed.name || undefined,
            size: parsed.size || undefined,
          },
          text: parsed.caption || '',
        };
      }
    } catch {
      // Если JSON повреждён, отображаем как текст
    }
  }

  return { isBurn, isSched, media: null, text: rest };
};

const buildMessageContent = (options: {
  text: string;
  media?: MediaPayload | null;
  isBurn?: boolean;
  isSched?: boolean;
}) => {
  const prefix = options.isBurn ? '__BURN__' : options.isSched ? '__SCHED__' : '';
  if (options.media) {
    return `${prefix}__MEDIA__${JSON.stringify({
      type: options.media.type,
      url: options.media.url,
      caption: options.text.trim(),
      ...(options.media.name ? { name: options.media.name } : {}),
      ...(options.media.size ? { size: options.media.size } : {}),
    })}`;
  }
  return `${prefix}${options.text.trim()}`;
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

// Синхронное чтение и запись меток очистки чата ("удалить у себя")
const readClearedAtMapFromStorage = (userId?: string): Record<string, string> => {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(`qvex_cleared_at_${userId}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const writeClearedAtMapToStorage = (userId: string | undefined, map: Record<string, string>) => {
  if (!userId) return;
  try {
    localStorage.setItem(`qvex_cleared_at_${userId}`, JSON.stringify(map));
  } catch {
    // Игнорируем
  }
};

// Галочки прочтения (✓ отправлено / ✓✓ прочитано)
const ReadReceiptIcon = ({
  isRead,
  size = 14,
  title,
  isLight = false,
}: {
  isRead: boolean;
  size?: number;
  title?: string;
  isLight?: boolean;
}) => {
  const strokeColor = isLight
    ? isRead
      ? '#111827'
      : '#6b7280'
    : isRead
    ? '#f3f4f6'
    : '#6b7280';
  const secondStroke = isLight ? '#1f2937' : '#e5e7eb';

  return (
    <span title={title} className="inline-flex items-center shrink-0">
      <svg width={size + 3} height={size} viewBox="0 0 22 14" fill="none">
        <path
          d="M2 7.5L5.8 11.2L13.5 3"
          stroke={strokeColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {isRead && (
          <path
            d="M7.5 7.5L11.3 11.2L19 3"
            stroke={secondStroke}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </span>
  );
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
    className="shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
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
  isLight = false,
}: {
  id: string;
  active?: boolean;
  size?: number;
  isLight?: boolean;
}) => {
  const strokeColor = isLight
    ? active
      ? '#111827'
      : '#6b7280'
    : active
    ? '#f3f4f6'
    : '#9ca3af';
  const fillGrad = active ? (isLight ? 'url(#reactLightGrad)' : 'url(#reactActiveGrad)') : 'none';

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="shrink-0">
      <defs>
        <linearGradient id="reactActiveGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f9fafb" />
          <stop offset="50%" stopColor="#9ca3af" />
          <stop offset="100%" stopColor="#6b7280" />
        </linearGradient>
        <linearGradient id="reactLightGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="50%" stopColor="#1f2937" />
          <stop offset="100%" stopColor="#111827" />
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

// Компонент аватарки пользователя или канала
const Avatar = ({
  profile,
  size = 'md',
  isOnline,
  borderClass = 'border-[#13151a]',
}: {
  profile: any;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isOnline?: boolean;
  borderClass?: string;
}) => {
  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
      ? 'w-20 h-20 text-2xl'
      : size === 'xl'
      ? 'w-24 h-24 text-3xl'
      : 'w-10 h-10 text-sm';
  const dotSize = size === 'xl' || size === 'lg' ? 'w-4 h-4 border-2' : 'w-3 h-3 border-2';
  const ringClass = size === 'xl' ? 'border-[3px] border-[#cbd5e1] shadow-xl' : 'border border-gray-500/70';
  const letter = (profile?.display_name || profile?.name || profile?.username || 'Q')[0]?.toUpperCase();

  return (
    <div className="relative shrink-0 inline-flex">
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt="avatar"
          className={`${dims} rounded-full object-cover ${ringClass} shrink-0 bg-[#161920]`}
        />
      ) : (
        <div
          className={`${dims} rounded-full bg-gradient-to-br from-slate-600 to-slate-900 ${ringClass} flex items-center justify-center font-bold text-gray-100 shrink-0`}
        >
          {letter}
        </div>
      )}
      {typeof isOnline === 'boolean' && (
        <span
          className={`absolute bottom-0.5 right-0.5 ${dotSize} rounded-full ${borderClass} ${
            isOnline ? 'bg-emerald-500' : 'bg-gray-400'
          }`}
        />
      )}
    </div>
  );
};

const STATUS_PRESETS = ['✨ На связи', '🎮 В игре', '🎧 Слушаю музыку', '💻 Занят', '🌙 Не беспокоить'];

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
    // Игнорируем
  }
};

const triggerVibration = () => {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([180, 90, 180]);
    }
  } catch {
    // Игнорируем
  }
};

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
    // Игнорируем
  }
};

const checkIsInstalled = () => {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://');
  return isStandalone || localStorage.getItem('qvex_installed') === 'true';
};

const formatDuration = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const getDateKey = (isoDate: string) => {
  const d = new Date(isoDate);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const formatDaySeparator = (
  isoDate: string,
  lang: 'ru' | 'en',
  todayLabel: string,
  yesterdayLabel: string
) => {
  const date = new Date(isoDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - msgDay.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return todayLabel;
  if (diffDays === 1) return yesterdayLabel;

  const isSameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
    day: 'numeric',
    month: 'long',
    ...(isSameYear ? {} : { year: 'numeric' }),
  });
};

const formatRoomListTime = (
  isoDate: string,
  lang: 'ru' | 'en',
  yesterdayLabel: string
) => {
  const date = new Date(isoDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((today.getTime() - msgDay.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffDays === 1) {
    return yesterdayLabel;
  }

  const isSameYear = date.getFullYear() === now.getFullYear();
  if (isSameYear) {
    return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'short',
    });
  }
  return date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

// Распознавание и рендер кликабельных ссылок в сообщениях и постах каналов
const URL_REGEX =
  /((?:https?:\/\/|www\.)[^\s<]+|(?:[a-zA-Z0-9-]+\.)+(?:com|ru|org|net|io|app|dev|me|gg|xyz|tv|ua|by|kz|de|uk)(?:\/[^\s<]*)?)/gi;

const renderTextWithLinks = (text: string, isLight: boolean) => {
  if (!text) return null;
  const parts = text.split(URL_REGEX);

  return parts.map((part, index) => {
    if (!part) return null;

    const isUrl =
      /^(?:https?:\/\/|www\.)/i.test(part) ||
      /^(?:[a-zA-Z0-9-]+\.)+(?:com|ru|org|net|io|app|dev|me|gg|xyz|tv|ua|by|kz|de|uk)(?:\/[^\s<]*)?$/i.test(
        part
      );

    if (isUrl) {
      const match = part.match(/^(.*?)([.,!?;:)\]"'»]*)$/);
      const cleanUrl = match ? match[1] : part;
      const trailing = match ? match[2] : '';

      if (/^(?:javascript|data|vbscript):/i.test(cleanUrl)) {
        return <React.Fragment key={index}>{part}</React.Fragment>;
      }

      const href = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;

      return (
        <React.Fragment key={index}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={`underline underline-offset-2 break-all cursor-pointer font-medium ${
              isLight ? 'text-sky-600 hover:text-sky-800' : 'text-sky-400 hover:text-sky-300'
            }`}
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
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

  // Разблокировка AudioContext при первом тапе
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

  // Перехват пригласительных ссылок ?add=username, ?channel=code или перехода из push ?roomId=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addNick = params.get('add');
    const channelInvite = params.get('channel');
    const roomIdParam = params.get('roomId');
    if (addNick) {
      localStorage.setItem('qvex_invite_add', addNick.trim().toLowerCase());
    }
    if (channelInvite) {
      localStorage.setItem('qvex_invite_channel', channelInvite.trim());
    }
    if (roomIdParam) {
      localStorage.setItem('qvex_open_room_id', roomIdParam.trim());
    }
    if (addNick || channelInvite || roomIdParam) {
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
  const [theme, setTheme] = useState<'graphite' | 'oled' | 'light'>(
    () => (localStorage.getItem('qvex_theme') as 'graphite' | 'oled' | 'light') || 'graphite'
  );
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>(() => (localStorage.getItem('qvex_font') as 'sm' | 'md' | 'lg') || 'md');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => localStorage.getItem('qvex_sound') !== 'false');
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(() => localStorage.getItem('qvex_vibrate') !== 'false');
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  const isLight = theme === 'light';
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
      if (res === 'granted' && session?.user?.id) {
        await subscribeDeviceToPush(session.user.id);
      }
    } catch {
      // Игнорируем
    }
  };

  useEffect(() => {
    if (!session?.user?.id || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      subscribeDeviceToPush(session.user.id);
    } else if (Notification.permission === 'default') {
      Notification.requestPermission()
        .then((res) => {
          setNotifPermission(res);
          if (res === 'granted') subscribeDeviceToPush(session.user.id);
        })
        .catch(() => {});
    }
  }, [session?.user?.id]);

  // Единый просмотр профиля пользователя + редактирование профиля + QR-модалка
  const [viewedProfile, setViewedProfile] = useState<any>(null);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [qrModalData, setQrModalData] = useState<{
    title: string;
    subtitle: string;
    link: string;
  } | null>(null);
  const [copiedNick, setCopiedNick] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Единый просмотр профиля канала + редактирование канала
  const [viewedChannel, setViewedChannel] = useState<any>(null);
  const [channelSubCount, setChannelSubCount] = useState<number>(0);
  const [isChannelMember, setIsChannelMember] = useState<boolean>(false);
  const [showEditChannelModal, setShowEditChannelModal] = useState(false);
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cAvatar, setCAvatar] = useState('');
  const [cBanner, setCBanner] = useState('preset:graphite');
  const [cIsPrivate, setCIsPrivate] = useState(false);
  const [savingChannel, setSavingChannel] = useState(false);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  // Истории (Stories) для личных аккаунтов и каналов
  const [stories, setStories] = useState<any[]>([]);
  const [showCreateStoryModal, setShowCreateStoryModal] = useState(false);
  const [storyTargetRoom, setStoryTargetRoom] = useState<any>(null);
  const [storyFile, setStoryFile] = useState<File | null>(null);
  const [storyPreview, setStoryPreview] = useState<string | null>(null);
  const [storyMediaType, setStoryMediaType] = useState<'image' | 'video'>('image');
  const [storyCaption, setStoryCaption] = useState('');
  const [isUploadingStory, setIsUploadingStory] = useState(false);
  const [activeStoryList, setActiveStoryList] = useState<any[] | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [activeStoryTitle, setActiveStoryTitle] = useState('');
  const [storyProgress, setStoryProgress] = useState(0);
  const STORY_DURATION_MS = 5000;
  const storyFileInputRef = useRef<HTMLInputElement>(null);

  // Вкладка историй в профиле: активные или архив
  const [profileStoryTab, setProfileStoryTab] = useState<'active' | 'archive'>('active');

  // Встроенный редактор фото/видео перед отправкой в чат
  const [showMediaEditor, setShowMediaEditor] = useState(false);
  const [editorRotation, setEditorRotation] = useState(0);
  const [editorFlipX, setEditorFlipX] = useState(false);
  const [editorFilter, setEditorFilter] = useState<'none' | 'bw' | 'sepia' | 'warm' | 'vivid' | 'cool'>('none');
  const [editorBrightness, setEditorBrightness] = useState(100);
  const [editorContrast, setEditorContrast] = useState(100);
  const [editorCropSquare, setEditorCropSquare] = useState(false);

  // Поля формы редактирования профиля пользователя
  const [pUsername, setPUsername] = useState('');
  const [pDisplayName, setPDisplayName] = useState('');
  const [pBio, setPBio] = useState('');
  const [pStatus, setPStatus] = useState('');
  const [pAvatar, setPAvatar] = useState('');
  const [pBanner, setPBanner] = useState<string>('preset:graphite');
  const [savingProfile, setSavingProfile] = useState(false);

  // Авторизация
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Чаты, каналы, непрочитанные и метки очистки ("удалить у себя")
  const [tab, setTab] = useState<'chats' | 'channels'>('chats');
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoom, setActiveRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [lastReadMap, setLastReadMap] = useState<Record<string, string>>({});
  const [clearedAtByRoom, setClearedAtByRoom] = useState<Record<string, string>>({});
  const [unreadByRoom, setUnreadByRoom] = useState<Record<string, number>>({});

  // Фото, видео, документы и голосовые сообщения
  const [selectedMediaFile, setSelectedMediaFile] = useState<File | null>(null);
  const [selectedMediaPreview, setSelectedMediaPreview] = useState<string | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'image' | 'video' | 'file' | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceChunksRef = useRef<Blob[]>([]);
  const voiceCancelledRef = useRef<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null); // только для фото и видео
  const docInputRef = useRef<HTMLInputElement>(null);  // для документов (Word, PDF, архивы и т.д.)

  // Редактирование и удаление сообщений
  const [editingMsg, setEditingMsg] = useState<any>(null);
  const [editText, setEditText] = useState('');
  const [deleteMenuMsgId, setDeleteMenuMsgId] = useState<string | null>(null);
  const [hiddenMessageIds, setHiddenMessageIds] = useState<string[]>([]);

  // Контекстное меню чата/канала (долгое нажатие или правый клик)
  const [roomActionTarget, setRoomActionTarget] = useState<any>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef<boolean>(false);

  // Отключённые уведомления по комнатам
  const [mutedRooms, setMutedRooms] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('qvex_muted_rooms') || '{}');
    } catch {
      return {};
    }
  });
  const mutedRoomsRef = useRef<Record<string, string>>(mutedRooms);

  useEffect(() => {
    mutedRoomsRef.current = mutedRooms;
    localStorage.setItem('qvex_muted_rooms', JSON.stringify(mutedRooms));
  }, [mutedRooms]);

  const isRoomMuted = (roomId?: string) => {
    if (!roomId) return false;
    const val = mutedRoomsRef.current[roomId] ?? mutedRooms[roomId];
    if (!val) return false;
    if (val === 'forever') return true;
    return new Date(val).getTime() > Date.now();
  };

  const setRoomMute = (roomId: string, duration: '1h' | '8h' | '24h' | 'forever' | 'unmute') => {
    setMutedRooms((prev) => {
      const next = { ...prev };
      if (duration === 'unmute') {
        delete next[roomId];
      } else if (duration === 'forever') {
        next[roomId] = 'forever';
      } else {
        const hours = duration === '1h' ? 1 : duration === '8h' ? 8 : 24;
        next[roomId] = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
      }
      mutedRoomsRef.current = next;
      return next;
    });
    setRoomActionTarget(null);
  };

  const handleRoomPressStart = (room: any) => {
    longPressTriggeredRef.current = false;
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
    }
    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(35);
      }
      setRoomActionTarget(room);
    }, 480);
  };

  const handleRoomPressEnd = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  // Рефы для актуальных значений
  const sessionRef = useRef<any>(null);
  const lastReadMapRef = useRef<Record<string, string>>({});
  const clearedAtMapRef = useRef<Record<string, string>>({});
  const activeRoomRef = useRef<any>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const vibrateEnabledRef = useRef<boolean>(vibrateEnabled);

  useEffect(() => { sessionRef.current = session; }, [session]);
  useEffect(() => { lastReadMapRef.current = lastReadMap; }, [lastReadMap]);
  useEffect(() => { clearedAtMapRef.current = clearedAtByRoom; }, [clearedAtByRoom]);
  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { vibrateEnabledRef.current = vibrateEnabled; }, [vibrateEnabled]);

  useEffect(() => {
    if (!isRecordingVoice) {
      setRecordingSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  const clearSelectedMedia = () => {
    if (selectedMediaPreview) {
      URL.revokeObjectURL(selectedMediaPreview);
    }
    setSelectedMediaFile(null);
    setSelectedMediaPreview(null);
    setSelectedMediaType(null);
    setShowMediaEditor(false);
  };

  const handleMediaFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      alert(t.fileTooLarge);
      return;
    }

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (selectedMediaPreview) {
      URL.revokeObjectURL(selectedMediaPreview);
    }
    setSelectedMediaFile(file);
    setSelectedMediaType(isVideo ? 'video' : isImage ? 'image' : 'file');
    setSelectedMediaPreview(URL.createObjectURL(file));
  };

  const getEditorFilterCss = () => {
    const base = `brightness(${editorBrightness}%) contrast(${editorContrast}%)`;
    if (editorFilter === 'bw') return `grayscale(100%) ${base}`;
    if (editorFilter === 'sepia') return `sepia(90%) ${base}`;
    if (editorFilter === 'warm') return `sepia(35%) saturate(135%) ${base}`;
    if (editorFilter === 'vivid') return `saturate(165%) ${base}`;
    if (editorFilter === 'cool') return `hue-rotate(185deg) saturate(110%) ${base}`;
    return base;
  };

  const resetMediaEditor = () => {
    setEditorRotation(0);
    setEditorFlipX(false);
    setEditorFilter('none');
    setEditorBrightness(100);
    setEditorContrast(100);
    setEditorCropSquare(false);
  };

  const applyMediaEditorChanges = async () => {
    if (!selectedMediaFile || !selectedMediaPreview) return;

    if (selectedMediaType === 'image') {
      const img = new Image();
      img.src = selectedMediaPreview;
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const isRotated = editorRotation % 180 !== 0;
      const srcW = editorCropSquare ? Math.min(img.width, img.height) : img.width;
      const srcH = editorCropSquare ? Math.min(img.width, img.height) : img.height;
      const sx = (img.width - srcW) / 2;
      const sy = (img.height - srcH) / 2;

      const canvas = document.createElement('canvas');
      canvas.width = isRotated ? srcH : srcW;
      canvas.height = isRotated ? srcW : srcH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.filter = getEditorFilterCss();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((editorRotation * Math.PI) / 180);
        if (editorFlipX) ctx.scale(-1, 1);
        ctx.drawImage(img, sx, sy, srcW, srcH, -srcW / 2, -srcH / 2, srcW, srcH);

        const blob: Blob | null = await new Promise((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
        );
        if (blob) {
          const editedFile = new File([blob], `edited_${selectedMediaFile.name.replace(/\.[^.]+$/, '')}.jpg`, {
            type: 'image/jpeg',
          });
          URL.revokeObjectURL(selectedMediaPreview);
          setSelectedMediaFile(editedFile);
          setSelectedMediaPreview(URL.createObjectURL(blob));
        }
      }
    }

    setShowMediaEditor(false);
  };

  const uploadMediaBlob = async (blob: Blob, ext: string, contentType: string): Promise<string | null> => {
    if (!session?.user?.id || !activeRoom?.id) return null;
    const filePath = `${activeRoom.id}/${session.user.id}_${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('chat-media')
      .upload(filePath, blob, { contentType, upsert: false });

    if (error) {
      alert(`Ошибка загрузки файла: ${error.message}`);
      return null;
    }

    const { data } = supabase.storage.from('chat-media').getPublicUrl(filePath);
    return data?.publicUrl || null;
  };

  const startVoiceRecording = async () => {
    if (isRecordingVoice || isUploadingMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      voiceChunksRef.current = [];
      voiceCancelledRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          voiceChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setIsRecordingVoice(false);

        if (voiceCancelledRef.current || voiceChunksRef.current.length === 0) {
          voiceChunksRef.current = [];
          return;
        }

        const mimeType = recorder.mimeType || 'audio/webm';
        const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('ogg') ? 'ogg' : 'webm';
        const audioBlob = new Blob(voiceChunksRef.current, { type: mimeType });
        voiceChunksRef.current = [];

        if (!activeRoomRef.current || !sessionRef.current) return;
        setIsUploadingMedia(true);
        const publicUrl = await uploadMediaBlob(audioBlob, ext, mimeType);
        if (publicUrl) {
          const finalContent = buildMessageContent({
            text: '',
            media: { type: 'audio', url: publicUrl },
            isBurn: burnSeconds > 0,
            isSched: scheduleMinutes > 0,
          });
          const unlockAt =
            burnSeconds > 0
              ? new Date(Date.now() + burnSeconds * 1000).toISOString()
              : scheduleMinutes > 0
              ? new Date(Date.now() + scheduleMinutes * 60 * 1000).toISOString()
              : null;

          const { data: inserted } = await supabase
            .from('messages')
            .insert({
              room_id: activeRoomRef.current.id,
              sender_id: sessionRef.current.user.id,
              content: finalContent,
              reply_to_id: replyTo?.id || null,
              unlock_at: unlockAt,
            })
            .select()
            .single();

          if (inserted) {
            markRoomAsRead(activeRoomRef.current.id, inserted.created_at || new Date().toISOString());
            setRooms((prev) =>
              prev.map((r) =>
                r.id === activeRoomRef.current.id ? { ...r, lastMessage: inserted, unreadCount: 0 } : r
              )
            );
          }
          setReplyTo(null);
          setBurnSeconds(0);
          setScheduleMinutes(0);
        }
        setIsUploadingMedia(false);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecordingVoice(true);
    } catch {
      alert(t.micError);
    }
  };

  const stopVoiceRecording = (cancel = false) => {
    voiceCancelledRef.current = cancel;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      setIsRecordingVoice(false);
    }
  };

  // Отправка статуса прочтения входящих сообщений в Supabase
  const markIncomingMessagesAsReadInDb = async (roomId: string, isChannel?: boolean) => {
    const userId = sessionRef.current?.user?.id;
    if (!roomId || !userId || isChannel || document.hidden) return;

    const readTimestamp = new Date().toISOString();
    setMessages((prev) =>
      prev.map((m) =>
        m.room_id === roomId && m.sender_id !== userId && !m.read_at
          ? { ...m, read_at: readTimestamp }
          : m
      )
    );

    await supabase
      .from('messages')
      .update({ read_at: readTimestamp })
      .eq('room_id', roomId)
      .neq('sender_id', userId)
      .is('read_at', null);
  };

  const markRoomAsRead = (roomId: string, readAtIso = new Date().toISOString()) => {
    if (!roomId) return;
    const userId = sessionRef.current?.user?.id;
    const storedMap = readLastReadMapFromStorage(userId);
    const currentMap = Object.keys(lastReadMapRef.current).length > 0 ? lastReadMapRef.current : storedMap;

    const existingIso = currentMap[roomId];
    const nowIso = new Date().toISOString();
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
      setClearedAtByRoom({});
      clearedAtMapRef.current = {};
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

    const initialClearedMap = readClearedAtMapFromStorage(session.user.id);
    clearedAtMapRef.current = initialClearedMap;
    setClearedAtByRoom(initialClearedMap);
  }, [session?.user?.id]);

  useEffect(() => {
    const totalUnread = Object.values(unreadByRoom).reduce((acc, n) => acc + (n || 0), 0);
    syncAppBadge(totalUnread);
    document.title = totalUnread > 0 ? `(${totalUnread}) QVEX` : 'QVEX';
  }, [unreadByRoom]);

  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && activeRoomRef.current?.id) {
        markRoomAsRead(activeRoomRef.current.id);
        markIncomingMessagesAsReadInDb(activeRoomRef.current.id, activeRoomRef.current.is_channel);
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

  const openRoom = async (room: any) => {
    if (!activeRoom) {
      window.history.pushState({ qvexView: 'room' }, '');
    }
    if (isRecordingVoice) {
      stopVoiceRecording(true);
    }
    clearSelectedMedia();
    setActiveRoom(room);
    activeRoomRef.current = room;
    setEditingMsg(null);
    setDeleteMenuMsgId(null);
    setOpenReactionPickerId(null);

    if (room?.is_channel && session?.user?.id) {
      const { count } = await supabase
        .from('room_members')
        .select('*', { count: 'exact', head: true })
        .eq('room_id', room.id);
      setChannelSubCount(count || 0);

      const { data: memberRow } = await supabase
        .from('room_members')
        .select('room_id')
        .eq('room_id', room.id)
        .eq('user_id', session.user.id)
        .maybeSingle();
      setIsChannelMember(Boolean(memberRow) || room.owner_id === session.user.id);
    }

    if (room?.id) {
      const lmCreatedAt = room.lastMessage?.created_at || new Date().toISOString();
      markRoomAsRead(room.id, lmCreatedAt);
      markIncomingMessagesAsReadInDb(room.id, room.is_channel);
      setRooms((prev) =>
        prev.map((item) => (item.id === room.id ? { ...item, unreadCount: 0 } : item))
      );
    }
  };

  const closeRoom = () => {
    if (isRecordingVoice) {
      stopVoiceRecording(true);
    }
    clearSelectedMedia();
    if (window.history.state?.qvexView === 'room') {
      window.history.back();
    } else {
      setActiveRoom(null);
      activeRoomRef.current = null;
    }
  };

  // Удаление чата (только у себя / у обоих) или выход/удаление канала
  const handleDeleteOrLeaveRoom = async (room: any, forEveryone = false) => {
    if (!room?.id || !session?.user?.id) return;
    setRoomActionTarget(null);

    const isChannel = Boolean(room.is_channel);
    const isOwner = room.owner_id === session.user.id;

    if (isChannel && !isOwner) {
      await supabase
        .from('room_members')
        .delete()
        .eq('room_id', room.id)
        .eq('user_id', session.user.id);
    } else if (!isChannel && !forEveryone) {
      const clearedAt = new Date().toISOString();
      setClearedAtByRoom((prev) => {
        const next = { ...prev, [room.id]: clearedAt };
        clearedAtMapRef.current = next;
        writeClearedAtMapToStorage(session.user.id, next);
        return next;
      });
      markRoomAsRead(room.id, clearedAt);
    } else {
      await supabase.from('messages').delete().eq('room_id', room.id);
      await supabase.from('room_members').delete().eq('room_id', room.id);
      await supabase.from('rooms').delete().eq('id', room.id);
    }

    setRooms((prev) => prev.filter((r) => r.id !== room.id));
    setUnreadByRoom((prev) => {
      const next = { ...prev };
      delete next[room.id];
      return next;
    });
    setMutedRooms((prev) => {
      const next = { ...prev };
      delete next[room.id];
      return next;
    });

    if (activeRoomRef.current?.id === room.id) {
      closeRoom();
    }
    loadRooms();
  };

  // Единый поиск пользователей / каналов и создание канала
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [channelSearchResults, setChannelSearchResults] = useState<any[]>([]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');
  const [channelIsPrivate, setChannelIsPrivate] = useState(false);

  // Ветки, исчезающие сообщения, отложенная отправка и реакции
  const [replyTo, setReplyTo] = useState<any>(null);
  const [burnSeconds, setBurnSeconds] = useState<number>(0);
  const [scheduleMinutes, setScheduleMinutes] = useState<number>(0);
  const [openReactionPickerId, setOpenReactionPickerId] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePopState = () => {
      if (showMediaEditor) {
        setShowMediaEditor(false);
        return;
      }
      if (activeStoryList) {
        setActiveStoryList(null);
        return;
      }
      if (showCreateStoryModal) {
        setShowCreateStoryModal(false);
        return;
      }
      if (roomActionTarget) {
        setRoomActionTarget(null);
        return;
      }
      if (lightboxImageUrl) {
        setLightboxImageUrl(null);
        return;
      }
      if (qrModalData) {
        setQrModalData(null);
        return;
      }
      if (showEditChannelModal) {
        setShowEditChannelModal(false);
        return;
      }
      if (viewedChannel) {
        setViewedChannel(null);
        return;
      }
      if (showEditProfileModal) {
        setShowEditProfileModal(false);
        return;
      }
      if (viewedProfile) {
        setViewedProfile(null);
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
  }, [
    showMediaEditor,
    activeStoryList,
    showCreateStoryModal,
    roomActionTarget,
    activeRoom,
    viewedProfile,
    showEditProfileModal,
    viewedChannel,
    showEditChannelModal,
    qrModalData,
    showSettingsModal,
    showCreateChannel,
    showInstallModal,
    lightboxImageUrl,
  ]);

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
        .upsert({
          id: userId,
          username: autoNick,
          display_name: autoNick,
          custom_status: null,
          banner_url: 'preset:graphite',
        })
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

  // Загрузка, создание, закрепление, архивация, удаление и просмотр историй
  const loadStories = async () => {
    if (!session?.user?.id) return;
    const { data } = await supabase
      .from('stories')
      .select('*, author:profiles(*), room:rooms(id, name, avatar_url, owner_id)')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: true });

    setStories(data || []);
  };

  const handleTogglePinStory = async (story: any) => {
    const nextVal = !story.is_pinned;
    setStories((prev) =>
      prev
        .map((s) => (s.id === story.id ? { ...s, is_pinned: nextVal } : s))
        .sort((a, b) => Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned)))
    );
    setActiveStoryList((prev) =>
      prev
        ? prev.map((s) => (s.id === story.id ? { ...s, is_pinned: nextVal } : s))
        : null
    );
    await supabase.from('stories').update({ is_pinned: nextVal }).eq('id', story.id);
  };

  const handleToggleArchiveStory = async (story: any) => {
    const nextVal = !story.is_archived;
    setStories((prev) =>
      prev.map((s) =>
        s.id === story.id ? { ...s, is_archived: nextVal, is_pinned: nextVal ? false : s.is_pinned } : s
      )
    );
    setActiveStoryList((prev) => {
      if (!prev) return null;
      const next = prev.filter((s) => s.id !== story.id);
      if (next.length === 0) return null;
      setActiveStoryIndex((idx) => Math.min(idx, next.length - 1));
      return next;
    });
    await supabase
      .from('stories')
      .update({ is_archived: nextVal, is_pinned: nextVal ? false : story.is_pinned })
      .eq('id', story.id);
  };

  useEffect(() => {
    if (!session?.user?.id) return;
    loadStories();
    const storyChannel = supabase
      .channel('qvex-stories-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'stories' }, () => {
        loadStories();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(storyChannel);
    };
  }, [session?.user?.id]);

  const openStoryCreator = (channelRoom: any = null) => {
    setStoryTargetRoom(channelRoom);
    setStoryFile(null);
    if (storyPreview) URL.revokeObjectURL(storyPreview);
    setStoryPreview(null);
    setStoryCaption('');
    setShowCreateStoryModal(true);
  };

  const handleStoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      alert(t.fileTooLarge);
      return;
    }
    const isVideo = file.type.startsWith('video/');
    if (storyPreview) URL.revokeObjectURL(storyPreview);
    setStoryFile(file);
    setStoryMediaType(isVideo ? 'video' : 'image');
    setStoryPreview(URL.createObjectURL(file));
  };

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyFile || !session?.user?.id || isUploadingStory) return;

    setIsUploadingStory(true);
    const ext = storyFile.name.split('.').pop()?.toLowerCase() || (storyMediaType === 'video' ? 'mp4' : 'jpg');
    const filePath = `stories/${session.user.id}_${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('chat-media')
      .upload(filePath, storyFile, { contentType: storyFile.type, upsert: false });

    if (uploadErr) {
      setIsUploadingStory(false);
      alert(`Ошибка загрузки истории: ${uploadErr.message}`);
      return;
    }

    const { data: urlData } = supabase.storage.from('chat-media').getPublicUrl(filePath);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { error: insertErr } = await supabase.from('stories').insert({
      user_id: session.user.id,
      room_id: storyTargetRoom?.id || null,
      media_url: urlData.publicUrl,
      media_type: storyMediaType,
      caption: storyCaption.trim() || null,
      expires_at: expiresAt,
      is_pinned: false,
      is_archived: false,
    });

    setIsUploadingStory(false);
    if (insertErr) {
      alert(`Ошибка публикации истории: ${insertErr.message}`);
      return;
    }

    setShowCreateStoryModal(false);
    setStoryFile(null);
    if (storyPreview) URL.revokeObjectURL(storyPreview);
    setStoryPreview(null);
    setStoryCaption('');
    await loadStories();
  };

  const handleDeleteStory = async (storyId: string) => {
    await supabase.from('stories').delete().eq('id', storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    setActiveStoryList((prev) => {
      if (!prev) return null;
      const next = prev.filter((s) => s.id !== storyId);
      if (next.length === 0) return null;
      setActiveStoryIndex((idx) => Math.min(idx, next.length - 1));
      return next;
    });
  };

  const openStoryViewer = (list: any[], title: string, startIdx = 0) => {
    if (!list || list.length === 0) return;
    setActiveStoryTitle(title);
    setActiveStoryIndex(startIdx);
    setStoryProgress(0);
    setActiveStoryList(list);
  };

  // Автопрокрутка историй и закрытие после последней
  useEffect(() => {
    if (!activeStoryList || !activeStoryList[activeStoryIndex]) {
      setStoryProgress(0);
      return;
    }

    const currentStory = activeStoryList[activeStoryIndex];
    setStoryProgress(0);

    if (currentStory.media_type === 'video') {
      return;
    }

    const startTime = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const percent = Math.min(100, (elapsed / STORY_DURATION_MS) * 100);
      setStoryProgress(percent);

      if (elapsed >= STORY_DURATION_MS) {
        window.clearInterval(interval);
        if (activeStoryIndex < activeStoryList.length - 1) {
          setActiveStoryIndex((idx) => idx + 1);
        } else {
          setActiveStoryList(null);
        }
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [activeStoryList, activeStoryIndex]);

  const nowIsoMs = now.getTime();
  const isStoryActive = (s: any) =>
    !s.is_archived && (Boolean(s.is_pinned) || new Date(s.expires_at).getTime() > nowIsoMs);

  const myPersonalStories = stories.filter(
    (s) => !s.room_id && s.user_id === session?.user?.id && isStoryActive(s)
  );
  const myArchivedStories = stories.filter(
    (s) =>
      !s.room_id &&
      s.user_id === session?.user?.id &&
      (Boolean(s.is_archived) || (!s.is_pinned && new Date(s.expires_at).getTime() <= nowIsoMs))
  );
  const viewedUserStories = viewedProfile
    ? stories.filter((s) => !s.room_id && s.user_id === viewedProfile.id && isStoryActive(s))
    : [];
  const viewedChannelStories = viewedChannel
    ? stories.filter((s) => s.room_id === viewedChannel.id && isStoryActive(s))
    : [];

  const storyFeedGroups = useMemo(() => {
    const map = new Map<string, { key: string; title: string; profile: any; isChannel: boolean; items: any[] }>();
    stories.filter(isStoryActive).forEach((st) => {
      if (!st.room_id && st.user_id === session?.user?.id) return;
      if (st.room_id) {
        const key = `ch_${st.room_id}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            title: st.room?.name || 'Канал',
            profile: st.room,
            isChannel: true,
            items: [],
          });
        }
        map.get(key)!.items.push(st);
      } else if (st.author) {
        const key = `u_${st.user_id}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            title: st.author.display_name || st.author.username,
            profile: st.author,
            isChannel: false,
            items: [],
          });
        }
        map.get(key)!.items.push(st);
      }
    });
    return Array.from(map.values());
  }, [stories, session?.user?.id, nowIsoMs]);

  // Обработка пригласительной ссылки в канал (?channel=invite_code)
  useEffect(() => {
    if (!session?.user?.id) return;
    const pendingChannelCode = localStorage.getItem('qvex_invite_channel');
    if (!pendingChannelCode) return;

    localStorage.removeItem('qvex_invite_channel');
    const joinChannelByCode = async () => {
      const { data: ch } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_channel', true)
        .eq('invite_code', pendingChannelCode)
        .maybeSingle();

      if (!ch) {
        alert(t.channelNotFound);
        return;
      }

      const { data: existingMember } = await supabase
        .from('room_members')
        .select('room_id')
        .eq('room_id', ch.id)
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (!existingMember) {
        await supabase.from('room_members').insert({
          room_id: ch.id,
          user_id: session.user.id,
          role: ch.owner_id === session.user.id ? 'admin' : 'member',
        });
      }

      setTab('channels');
      await openRoom({ ...ch, lastMessage: null, unreadCount: 0 });
      loadRooms();
    };

    joinChannelByCode();
  }, [session?.user?.id]);

  // Открытие единого профиля пользователя
  const openUnifiedProfile = async (targetProfile: any) => {
    if (!targetProfile) return;
    setCopiedNick(false);
    setProfileStoryTab('active');
    setViewedProfile(targetProfile);

    if (targetProfile.id) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', targetProfile.id)
        .maybeSingle();
      if (data) {
        setViewedProfile(data);
        if (data.id === session?.user?.id) {
          setProfile(data);
        }
      }
    }
  };

  // Открытие единого профиля канала
  const openUnifiedChannelProfile = async (channelRoom: any) => {
    if (!channelRoom?.id || !session?.user?.id) return;
    setCopiedInvite(false);
    setViewedChannel(channelRoom);

    const [{ data: freshRoom }, { count }, { data: memberRow }] = await Promise.all([
      supabase.from('rooms').select('*').eq('id', channelRoom.id).maybeSingle(),
      supabase.from('room_members').select('*', { count: 'exact', head: true }).eq('room_id', channelRoom.id),
      supabase
        .from('room_members')
        .select('room_id')
        .eq('room_id', channelRoom.id)
        .eq('user_id', session.user.id)
        .maybeSingle(),
    ]);

    const merged = { ...channelRoom, ...(freshRoom || {}) };
    if (!merged.invite_code && merged.owner_id === session.user.id) {
      const newCode = generateInviteCode();
      const { data: updated } = await supabase
        .from('rooms')
        .update({ invite_code: newCode })
        .eq('id', merged.id)
        .select()
        .single();
      if (updated) {
        Object.assign(merged, updated);
      }
    }

    setViewedChannel(merged);
    if (activeRoomRef.current?.id === merged.id) {
      setActiveRoom((prev: any) => (prev ? { ...prev, ...merged } : prev));
    }
    setChannelSubCount(count || 0);
    setIsChannelMember(Boolean(memberRow) || merged.owner_id === session.user.id);
  };

  // Подписка / выход из канала
  const handleJoinChannel = async (channelRoom: any) => {
    if (!channelRoom?.id || !session?.user?.id) return;
    const { data: existing } = await supabase
      .from('room_members')
      .select('room_id')
      .eq('room_id', channelRoom.id)
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (!existing) {
      await supabase.from('room_members').insert({
        room_id: channelRoom.id,
        user_id: session.user.id,
        role: 'member',
      });
    }

    setIsChannelMember(true);
    setChannelSubCount((prev) => prev + (existing ? 0 : 1));
    loadRooms();
  };

  const handleLeaveChannel = async (channelRoom: any) => {
    if (!channelRoom?.id || !session?.user?.id) return;
    if (channelRoom.owner_id === session.user.id) return;

    await supabase
      .from('room_members')
      .delete()
      .eq('room_id', channelRoom.id)
      .eq('user_id', session.user.id);

    setIsChannelMember(false);
    setChannelSubCount((prev) => Math.max(0, prev - 1));
    setViewedChannel(null);
    if (activeRoom?.id === channelRoom.id) {
      closeRoom();
    }
    loadRooms();
  };

  // Открытие окна редактирования канала
  const openEditChannel = (channelRoom: any) => {
    setCName(channelRoom?.name || '');
    setCDesc(channelRoom?.description || '');
    setCAvatar(channelRoom?.avatar_url || '');
    setCBanner(channelRoom?.banner_url || 'preset:graphite');
    setCIsPrivate(Boolean(channelRoom?.is_private));
    setShowEditChannelModal(true);
  };

  const handleChannelAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setCAvatar(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleChannelBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetW = 600;
        const targetH = 240;
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        const targetRatio = targetW / targetH;
        const imgRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sWidth = img.width;
        let sHeight = img.height;

        if (imgRatio > targetRatio) {
          sWidth = img.height * targetRatio;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / targetRatio;
          sy = (img.height - sHeight) / 2;
        }

        ctx?.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
        setCBanner(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewedChannel?.id || !cName.trim()) return;

    setSavingChannel(true);
    const inviteCode = viewedChannel.invite_code || generateInviteCode();
    const { data, error } = await supabase
      .from('rooms')
      .update({
        name: cName.trim(),
        description: cDesc.trim(),
        avatar_url: cAvatar || null,
        banner_url: cBanner || 'preset:graphite',
        is_private: cIsPrivate,
        invite_code: inviteCode,
      })
      .eq('id', viewedChannel.id)
      .select()
      .single();

    setSavingChannel(false);
    if (error) {
      alert(`Ошибка обновления канала: ${error.message}`);
    } else if (data) {
      const updatedRoom = { ...viewedChannel, ...data };
      setViewedChannel(updatedRoom);
      setActiveRoom((prev: any) => (prev?.id === data.id ? { ...prev, ...data } : prev));
      setRooms((prev) => prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)));
      setShowEditChannelModal(false);
    }
  };

  // Открытие отдельного окна редактирования профиля пользователя
  const openEditProfile = () => {
    setPUsername(profile?.username || '');
    setPDisplayName(profile?.display_name || '');
    setPBio(profile?.bio || '');
    setPStatus(profile?.custom_status || '');
    setPAvatar(profile?.avatar_url || '');
    setPBanner(profile?.banner_url || 'preset:graphite');
    setShowEditProfileModal(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setPAvatar(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetW = 600;
        const targetH = 240;
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        const targetRatio = targetW / targetH;
        const imgRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sWidth = img.width;
        let sHeight = img.height;

        if (imgRatio > targetRatio) {
          sWidth = img.height * targetRatio;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / targetRatio;
          sy = (img.height - sHeight) / 2;
        }

        ctx?.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
        setPBanner(canvas.toDataURL('image/jpeg', 0.82));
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
        banner_url: pBanner || 'preset:graphite',
      })
      .select()
      .single();

    setSavingProfile(false);
    if (error) {
      alert('Этот @никнейм уже занят другим пользователем или не добавлена колонка banner_url');
    } else if (data) {
      setProfile(data);
      setViewedProfile(data);
      setShowEditProfileModal(false);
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

  const loadRoomStats = async (roomId: string, readMapSnapshot: Record<string, string>) => {
    const { data: recentMsgs } = await supabase
      .from('messages')
      .select('id, sender_id, content, created_at, read_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: false })
      .limit(25);

    const list = recentMsgs || [];
    const lastMessage = list[0] || null;
    const lastReadIso = readMapSnapshot[roomId];
    const lastReadMs = lastReadIso ? new Date(lastReadIso).getTime() : 0;

    const clearedAtIso = clearedAtMapRef.current[roomId];
    const clearedAtMs = clearedAtIso ? new Date(clearedAtIso).getTime() : 0;

    const unreadCount = list.filter((m) => {
      if (m.sender_id === session?.user?.id) return false;
      if (hiddenMessageIds.includes(m.id)) return false;
      if (clearedAtMs && new Date(m.created_at).getTime() <= clearedAtMs) return false;
      if (m.content?.startsWith('__BURN__')) return false;
      if (m.content?.startsWith('__SCHED__') && new Date(m.created_at) > new Date()) return false;
      if (!lastReadIso) return true;
      return new Date(m.created_at).getTime() > lastReadMs;
    }).length;

    return { lastMessage, unreadCount };
  };

  const loadRooms = async (overrideReadMap?: Record<string, string>) => {
    if (!session?.user?.id) return;
    const latestStoredMap = readLastReadMapFromStorage(session.user.id);
    const effectiveReadMap = {
      ...latestStoredMap,
      ...lastReadMapRef.current,
      ...(overrideReadMap || {}),
    };
    lastReadMapRef.current = effectiveReadMap;

    const latestClearedMap = {
      ...readClearedAtMapFromStorage(session.user.id),
      ...clearedAtMapRef.current,
    };
    clearedAtMapRef.current = latestClearedMap;

    if (tab === 'channels') {
      const [{ data: memberChannels }, { data: ownedChannels }] = await Promise.all([
        supabase
          .from('room_members')
          .select('room_id, rooms(*)')
          .eq('user_id', session.user.id),
        supabase
          .from('rooms')
          .select('*')
          .eq('is_channel', true)
          .eq('owner_id', session.user.id),
      ]);

      const channelMap = new Map<string, any>();
      (memberChannels || []).forEach((item: any) => {
        if (item.rooms && item.rooms.is_channel) {
          channelMap.set(item.rooms.id, item.rooms);
        }
      });
      (ownedChannels || []).forEach((ch: any) => {
        channelMap.set(ch.id, ch);
      });

      const userChannels = Array.from(channelMap.values()).sort(
        (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      );

      const nextUnread: Record<string, number> = {};
      const enriched = await Promise.all(
        userChannels.map(async (ch) => {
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

            const clearedAtIso = latestClearedMap[r.id];
            if (clearedAtIso) {
              const clearedMs = new Date(clearedAtIso).getTime();
              const lastMsgMs = lastMessage?.created_at ? new Date(lastMessage.created_at).getTime() : 0;
              if (lastMsgMs <= clearedMs) {
                nextUnread[r.id] = 0;
                continue;
              }
            }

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

      const pendingRoomId = localStorage.getItem('qvex_open_room_id');
      if (pendingRoomId) {
        localStorage.removeItem('qvex_open_room_id');
        const foundRoom = list.find((r) => r.id === pendingRoomId);
        if (foundRoom) {
          openRoom(foundRoom);
        }
      }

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

  // Глобальный слушатель входящих сообщений и обновлений статуса прочтения
  useEffect(() => {
    if (!session) return;

    const globalSub = supabase
      .channel(`qvex-global-${session.user.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updated = payload.new;
          if (!updated) return;
          setRooms((prev) =>
            prev.map((r) =>
              r.id === updated.room_id && r.lastMessage?.id === updated.id
                ? { ...r, lastMessage: { ...r.lastMessage, ...updated } }
                : r
            )
          );
        }
      )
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

          const { data: roomData } = await supabase
            .from('rooms')
            .select('*')
            .eq('id', msg.room_id)
            .maybeSingle();

          const isOwnChannel =
            Boolean(roomData?.is_channel) && roomData?.owner_id === session.user.id;

          if (isOwnChannel) {
            loadRooms();
            return;
          }

          const isCurrentOpenRoom = !document.hidden && activeRoomRef.current?.id === msg.room_id;
          if (isCurrentOpenRoom) {
            markRoomAsRead(msg.room_id, msg.created_at || new Date().toISOString());
            markIncomingMessagesAsReadInDb(msg.room_id, activeRoomRef.current?.is_channel);
          } else {
            setUnreadByRoom((prev) => ({
              ...prev,
              [msg.room_id]: (prev[msg.room_id] || 0) + 1,
            }));
          }

          const mutedNow = isRoomMuted(msg.room_id);

          if (!mutedNow && soundEnabledRef.current) {
            playNotifySound();
          }

          if (!mutedNow && vibrateEnabledRef.current) {
            triggerVibration();
          }

          loadRooms();

          const isAnotherChatOrHidden =
            document.hidden || activeRoomRef.current?.id !== msg.room_id;

          if (
            !mutedNow &&
            isAnotherChatOrHidden &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            const { data: sender } = await supabase
              .from('profiles')
              .select('display_name, username')
              .eq('id', msg.sender_id)
              .maybeSingle();

            const title = roomData?.is_channel
              ? roomData.name
              : sender?.display_name || `@${sender?.username || 'QVEX'}`;

            const parsed = parseMessageContent(msg.content);
            const bodyText = parsed.media
              ? parsed.media.type === 'image'
                ? parsed.text ? `📷 ${parsed.text}` : t.photoPreview
                : parsed.media.type === 'video'
                ? parsed.text ? `🎬 ${parsed.text}` : t.videoPreview
                : parsed.media.type === 'audio'
                ? t.audioPreview
                : parsed.media.name ? `📎 ${parsed.media.name}` : t.filePreview
              : `${parsed.isBurn ? '🔥 ' : ''}${parsed.text}`;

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

  // Единый глобальный поиск: пользователи + публичные каналы / каналы по ссылке
  useEffect(() => {
    const runUnifiedSearch = async () => {
      const raw = searchQuery.trim();
      if (!raw || !session?.user?.id) {
        setSearchResults([]);
        setChannelSearchResults([]);
        return;
      }

      const cleanQuery = raw.replace(/^@+/, '').replace(/[%_]/g, '\\$&');

      // 1. Поиск пользователей
      let userQuery = supabase
        .from('profiles')
        .select('*')
        .neq('id', session.user.id)
        .order('username', { ascending: true })
        .limit(12);

      if (cleanQuery.length > 0) {
        if (raw.startsWith('@')) {
          userQuery = userQuery.ilike('username', `%${cleanQuery}%`);
        } else {
          userQuery = userQuery.or(
            `username.ilike.%${cleanQuery}%,display_name.ilike.%${cleanQuery}%`
          );
        }
      }

      // 2. Поиск каналов (по коду/ссылке или по названию)
      let extractedCode: string | null = null;
      const urlMatch = raw.match(/[?&]channel=([a-zA-Z0-9_-]+)/);
      if (urlMatch) {
        extractedCode = urlMatch[1];
      } else if (/^[a-z0-9]{8,16}$/i.test(raw)) {
        extractedCode = raw;
      }

      const channelPromise = extractedCode
        ? supabase
            .from('rooms')
            .select('*')
            .eq('is_channel', true)
            .eq('invite_code', extractedCode)
            .limit(5)
        : supabase
            .from('rooms')
            .select('*')
            .eq('is_channel', true)
            .or('is_private.is.null,is_private.eq.false')
            .ilike('name', `%${cleanQuery}%`)
            .order('created_at', { ascending: false })
            .limit(12);

      const [{ data: usersData, error: usersErr }, { data: channelsData, error: chErr }] =
        await Promise.all([userQuery, channelPromise]);

      if (!usersErr) setSearchResults(usersData || []);
      if (!chErr) setChannelSearchResults(channelsData || []);
    };

    const debounce = setTimeout(runUnifiedSearch, 180);
    return () => clearTimeout(debounce);
  }, [searchQuery, session?.user?.id]);

  const startDirectChat = async (peer: any) => {
    setSearchQuery('');
    setSearchResults([]);
    setChannelSearchResults([]);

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

  const handleOpenSearchedChannel = async (ch: any) => {
    setSearchQuery('');
    setSearchResults([]);
    setChannelSearchResults([]);
    await openRoom({ ...ch, lastMessage: null, unreadCount: 0 });
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;
    const inviteCode = generateInviteCode();

    const { data: newRoom, error } = await supabase
      .from('rooms')
      .insert({
        name: channelName.trim(),
        description: channelDesc.trim(),
        is_channel: true,
        is_private: channelIsPrivate,
        invite_code: inviteCode,
        banner_url: 'preset:graphite',
        owner_id: session.user.id,
      })
      .select()
      .single();

    if (error) {
      alert(`Ошибка создания канала: ${error.message}`);
      return;
    }

    if (newRoom) {
      await supabase.from('room_members').insert({
        room_id: newRoom.id,
        user_id: session.user.id,
        role: 'admin',
      });
      setChannelName('');
      setChannelDesc('');
      setChannelIsPrivate(false);
      setShowCreateChannel(false);
      setTab('channels');
      await loadRooms();
      await openRoom({ ...newRoom, lastMessage: null, unreadCount: 0 });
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
      markIncomingMessagesAsReadInDb(activeRoom.id, activeRoom.is_channel);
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
          const isIncomingInOpenRoom =
            !document.hidden &&
            payload.new.sender_id !== sessionRef.current?.user?.id &&
            !activeRoom.is_channel;
          const readStamp = isIncomingInOpenRoom ? new Date().toISOString() : payload.new.read_at;

          setMessages((prev) => [...prev, { ...payload.new, read_at: readStamp, sender: senderData }]);
          markRoomAsRead(activeRoom.id, payload.new.created_at || new Date().toISOString());
          if (isIncomingInOpenRoom) {
            markIncomingMessagesAsReadInDb(activeRoom.id, activeRoom.is_channel);
          }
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
    if ((!newMessage.trim() && !selectedMediaFile) || !activeRoom || isUploadingMedia) return;

    let unlockAt: string | null = null;
    if (burnSeconds > 0) {
      unlockAt = new Date(Date.now() + burnSeconds * 1000).toISOString();
    } else if (scheduleMinutes > 0) {
      unlockAt = new Date(Date.now() + scheduleMinutes * 60 * 1000).toISOString();
    }

    let mediaPayload: MediaPayload | null = null;
    if (selectedMediaFile && selectedMediaType) {
      setIsUploadingMedia(true);
      const ext =
        selectedMediaFile.name.split('.').pop()?.toLowerCase() ||
        (selectedMediaType === 'video' ? 'mp4' : selectedMediaType === 'image' ? 'jpg' : 'bin');
      const contentType = selectedMediaFile.type || 'application/octet-stream';
      const publicUrl = await uploadMediaBlob(selectedMediaFile, ext, contentType);
      setIsUploadingMedia(false);
      if (!publicUrl) return;
      mediaPayload = {
        type: selectedMediaType,
        url: publicUrl,
        caption: newMessage.trim(),
        name: selectedMediaFile.name,
        size: selectedMediaFile.size,
      };
    }

    const finalContent = buildMessageContent({
      text: newMessage.trim(),
      media: mediaPayload,
      isBurn: burnSeconds > 0,
      isSched: scheduleMinutes > 0,
    });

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

    clearSelectedMedia();
    setNewMessage('');
    setReplyTo(null);
    setBurnSeconds(0);
    setScheduleMinutes(0);
  };

  const startEditMessage = (msg: any) => {
    setDeleteMenuMsgId(null);
    setOpenReactionPickerId(null);
    const parsed = parseMessageContent(msg.content);
    setEditingMsg(msg);
    setEditText(parsed.text);
  };

  const handleSaveEditMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMsg) return;

    const parsed = parseMessageContent(editingMsg.content);
    if (!parsed.media && !editText.trim()) return;

    const updatedContent = buildMessageContent({
      text: editText.trim(),
      media: parsed.media,
      isBurn: parsed.isBurn,
      isSched: parsed.isSched,
    });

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

  const getPreviewSummary = (raw?: string) => {
    const parsed = parseMessageContent(raw);
    if (parsed.isBurn) return t.burnPreview;
    if (parsed.media) {
      if (parsed.media.type === 'image') return parsed.text ? `📷 ${parsed.text}` : t.photoPreview;
      if (parsed.media.type === 'video') return parsed.text ? `🎬 ${parsed.text}` : t.videoPreview;
      if (parsed.media.type === 'audio') return t.audioPreview;
      return parsed.media.name ? `📎 ${parsed.media.name}` : t.filePreview;
    }
    return parsed.text;
  };

  const formatRoomPreview = (room: any) => {
    const lm = room.lastMessage;
    if (!lm) {
      return room.is_channel
        ? room.description || (room.is_private ? t.privateChannel : t.publicChannel)
        : room.peer?.custom_status || `@${room.peer?.username}`;
    }

    const parsed = parseMessageContent(lm.content);
    const summary = getPreviewSummary(lm.content);
    const prefix = !room.is_channel && lm.sender_id === session?.user?.id ? t.youPrefix : '';
    return `${parsed.isBurn ? '🔥 ' : ''}${prefix}${summary}`;
  };

  const visibleMessages = messages.filter((m) => {
    if (hiddenMessageIds.includes(m.id)) {
      return false;
    }
    const clearedAtIso = activeRoom?.id ? clearedAtByRoom[activeRoom.id] : undefined;
    if (clearedAtIso && new Date(m.created_at).getTime() <= new Date(clearedAtIso).getTime()) {
      return false;
    }
    const parsed = parseMessageContent(m.content);
    const isMine = m.sender_id === session?.user?.id;

    if (parsed.isBurn && m.unlock_at && new Date(m.unlock_at) <= now) {
      return false;
    }
    if (parsed.isSched && m.unlock_at && new Date(m.unlock_at) > now && !isMine) {
      return false;
    }
    return true;
  });

  const pinnedMessage = [...visibleMessages].reverse().find((m) => m.is_pinned);

  // Адаптивная палитра под 3 темы: Графит, OLED и Светлая сталь
  const bgMain = isLight ? 'bg-[#e8ecf2]' : theme === 'oled' ? 'bg-black' : 'bg-[#0e0f12]';
  const bgSidebar = isLight ? 'bg-[#f4f6f9]' : theme === 'oled' ? 'bg-[#07080a]' : 'bg-[#13151a]';
  const bgCard = isLight ? 'bg-white' : theme === 'oled' ? 'bg-[#0d0f12]' : 'bg-[#14171e]';
  const bgModal = isLight ? 'bg-[#f8fafc]' : 'bg-[#161920]';
  const bgSubCard = isLight ? 'bg-[#edf1f6]' : 'bg-[#1e212b]';
  const bgInput = isLight ? 'bg-white' : 'bg-[#1b1e25]';
  const borderBase = isLight ? 'border-[#d2d8e2]' : 'border-[#23262f]';
  const borderStrong = isLight ? 'border-[#c3cbd8]' : 'border-[#2c303c]';
  const textPrimary = isLight ? 'text-slate-900' : 'text-gray-100';
  const textSecondary = isLight ? 'text-slate-600' : 'text-gray-400';
  const textMuted = isLight ? 'text-slate-500' : 'text-gray-500';
  const hoverSurface = isLight ? 'hover:bg-[#e5eaf1]' : 'hover:bg-[#1e2129]';
  const avatarRingBorder = isLight ? 'border-[#f4f6f9]' : theme === 'oled' ? 'border-[#07080a]' : 'border-[#13151a]';
  const msgFontClass = fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm';

  const isPeerOnline = (peerId?: string) => Boolean(peerId && onlineUserIds.includes(peerId));

  const qrImageUrl = qrModalData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&bgcolor=${
        isLight ? 'ffffff' : '161920'
      }&color=${isLight ? '0f172a' : 'e5e7eb'}&margin=8&data=${encodeURIComponent(qrModalData.link)}`
    : '';

  const handleCopyQrInviteLink = () => {
    if (!qrModalData) return;
    navigator.clipboard.writeText(qrModalData.link);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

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
  const isViewedSelf = Boolean(viewedProfile && viewedProfile.id === session?.user?.id);
  const viewedOnline = isViewedSelf ? true : isPeerOnline(viewedProfile?.id);
  const isViewedChannelOwner = Boolean(viewedChannel && viewedChannel.owner_id === session?.user?.id);
  const channelInviteLink = viewedChannel?.invite_code
    ? `${window.location.origin}/?channel=${encodeURIComponent(viewedChannel.invite_code)}`
    : `${window.location.origin}/?roomId=${encodeURIComponent(viewedChannel?.id || '')}`;

  const displayedProfileStories =
    isViewedSelf && profileStoryTab === 'archive' ? myArchivedStories : viewedUserStories;

  return (
    <div className={`h-screen flex ${bgMain} ${textPrimary} overflow-hidden transition-colors duration-150`}>
      {/* ЛЕВАЯ ПАНЕЛЬ */}
      <div className={`${activeRoom ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col ${bgSidebar} border-r ${borderBase}`}>
        {/* Единый поиск сверху + кнопка создания канала */}
        <div className={`p-3 border-b ${borderBase} relative`}>
          <div className="flex items-center gap-2">
            <div className={`flex-1 flex items-center ${bgInput} border ${borderStrong} rounded-xl px-3 py-2`}>
              <Search size={16} className={`${textSecondary} mr-2 shrink-0`} />
              <input
                type="text"
                placeholder={t.unifiedSearchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`bg-transparent text-sm w-full focus:outline-none ${textPrimary}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                    setChannelSearchResults([]);
                  }}
                  className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'} ml-1`}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowCreateChannel(true)}
              title={t.createChannel}
              className={`p-2.5 ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800'
                  : 'bg-[#1e222b] hover:bg-[#282c37] border-[#323744] text-gray-100'
              } border rounded-xl transition shrink-0`}
            >
              <Plus size={16} />
            </button>
          </div>

          {searchQuery.trim() && (
            <div
              className={`absolute left-3 right-3 mt-1.5 ${
                isLight ? 'bg-white border-[#c3cbd8]' : 'bg-[#1e2129] border-[#323744]'
              } border rounded-xl shadow-2xl z-30 max-h-80 overflow-y-auto`}
            >
              {searchResults.length === 0 && channelSearchResults.length === 0 ? (
                <div className={`px-3.5 py-3 text-xs ${textSecondary} text-center`}>
                  {lang === 'ru' ? 'Никого и ничего не найдено' : 'No users or channels found'}
                </div>
              ) : (
                <>
                  {searchResults.length > 0 && (
                    <div>
                      <div className={`px-3 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider ${textMuted}`}>
                        {t.chats}
                      </div>
                      {searchResults.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => {
                            setChannelSearchResults([]);
                            startDirectChat(u);
                          }}
                          className={`w-full px-3 py-2 text-left text-sm ${
                            isLight ? 'hover:bg-slate-100' : 'hover:bg-[#2a2e39]'
                          } flex items-center justify-between gap-2.5 transition`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar
                              profile={u}
                              size="sm"
                              isOnline={isPeerOnline(u.id)}
                              borderClass={isLight ? 'border-white' : 'border-[#1e2129]'}
                            />
                            <div className="min-w-0">
                              <div className="font-medium truncate">
                                {u.display_name || u.username}
                              </div>
                              <div className={`text-xs ${textSecondary} truncate`}>
                                @{u.username}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-md ${
                              isLight ? 'bg-slate-200 text-slate-700' : 'bg-[#282d3a] text-gray-300'
                            } shrink-0`}
                          >
                            {lang === 'ru' ? 'Чат' : 'Chat'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {channelSearchResults.length > 0 && (
                    <div className={searchResults.length > 0 ? `border-t ${borderBase} mt-1 pt-1` : ''}>
                      <div className={`px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider ${textMuted}`}>
                        {t.channels}
                      </div>
                      {channelSearchResults.map((ch) => {
                        const alreadyJoined = rooms.some((r) => r.id === ch.id);
                        return (
                          <button
                            key={ch.id}
                            onClick={() => handleOpenSearchedChannel(ch)}
                            className={`w-full px-3 py-2 text-left text-sm ${
                              isLight ? 'hover:bg-slate-100' : 'hover:bg-[#2a2e39]'
                            } flex items-center justify-between gap-2.5 transition`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar profile={ch} size="sm" />
                              <div className="min-w-0">
                                <div className="font-medium truncate flex items-center gap-1.5">
                                  <span>{ch.name}</span>
                                  {ch.is_private && <Lock size={12} className={textSecondary} />}
                                </div>
                                <div className={`text-xs ${textSecondary} truncate`}>
                                  {ch.description || (ch.is_private ? t.privateChannel : t.publicChannel)}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-md ${
                                isLight ? 'bg-slate-200 text-slate-700' : 'bg-[#282d3a] text-gray-300'
                              } shrink-0`}
                            >
                              {alreadyJoined ? t.subscribedBadge : t.openChannelBtn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Полоса историй сверху списка чатов */}
        <div className={`px-3 py-2.5 border-b ${borderBase} flex items-center gap-3 overflow-x-auto`}>
          <div className="flex flex-col items-center gap-1 shrink-0 w-14">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (myPersonalStories.length > 0) {
                    openStoryViewer(myPersonalStories, profile?.display_name || profile?.username || 'Вы');
                  } else {
                    openStoryCreator(null);
                  }
                }}
                className={`rounded-full p-[2px] transition ${
                  myPersonalStories.length > 0
                    ? 'bg-gradient-to-tr from-sky-400 via-emerald-400 to-indigo-400'
                    : 'bg-transparent'
                }`}
              >
                <div className={`rounded-full p-[1.5px] ${bgSidebar}`}>
                  <Avatar profile={profile} size="md" />
                </div>
              </button>
              <button
                type="button"
                onClick={() => openStoryCreator(null)}
                title={lang === 'ru' ? 'Добавить историю' : 'Add story'}
                className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 ${avatarRingBorder} ${
                  isLight ? 'bg-slate-900 text-white' : 'bg-gray-100 text-black'
                } hover:scale-105 transition`}
              >
                <Plus size={12} strokeWidth={3} />
              </button>
            </div>
            <span className={`text-[10px] truncate w-full text-center ${textSecondary}`}>
              {lang === 'ru' ? 'Моя' : 'You'}
            </span>
          </div>

          {storyFeedGroups.map((group) => (
            <button
              key={group.key}
              type="button"
              onClick={() => openStoryViewer(group.items, group.title)}
              className="flex flex-col items-center gap-1 shrink-0 w-14 group"
            >
              <div className="rounded-full p-[2px] bg-gradient-to-tr from-sky-400 via-emerald-400 to-indigo-400 group-hover:scale-105 transition">
                <div className={`rounded-full p-[1.5px] ${bgSidebar}`}>
                  <Avatar profile={group.profile} size="md" />
                </div>
              </div>
              <span className={`text-[10px] truncate w-full text-center ${textPrimary}`}>
                {group.title}
              </span>
            </button>
          ))}
        </div>

        {/* Список диалогов / каналов */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
          {rooms.length === 0 && (
            <div className={`flex flex-col items-center text-center text-xs ${textMuted} mt-8 px-4 gap-3`}>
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
              ? formatRoomListTime(r.lastMessage.created_at, lang, t.yesterday)
              : null;
            const isLastMine = !r.is_channel && r.lastMessage?.sender_id === session?.user?.id;
            const isLastRead = Boolean(r.lastMessage?.read_at);

            return (
              <button
                key={r.id}
                onClick={() => {
                  if (longPressTriggeredRef.current) {
                    longPressTriggeredRef.current = false;
                    return;
                  }
                  openRoom(r);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setRoomActionTarget(r);
                }}
                onTouchStart={() => handleRoomPressStart(r)}
                onTouchEnd={handleRoomPressEnd}
                onTouchMove={handleRoomPressEnd}
                onTouchCancel={handleRoomPressEnd}
                onMouseDown={(e) => {
                  if (e.button === 0) handleRoomPressStart(r);
                }}
                onMouseUp={handleRoomPressEnd}
                onMouseLeave={handleRoomPressEnd}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition select-none ${
                  isSelected
                    ? isLight
                      ? 'bg-white border border-[#c5cedb] shadow-xs'
                      : 'bg-[#232731] border border-[#343946]'
                    : isLight
                    ? 'hover:bg-[#e7ecf3]'
                    : 'hover:bg-[#1a1d24]'
                }`}
              >
                {r.is_channel ? (
                  <Avatar profile={r} size="md" />
                ) : (
                  <Avatar
                    profile={r.peer}
                    size="md"
                    isOnline={peerOnline}
                    borderClass={isSelected && isLight ? 'border-white' : avatarRingBorder}
                  />
                )}
                <div className="overflow-hidden flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm truncate flex items-center gap-1.5 ${
                        unread > 0
                          ? isLight
                            ? 'font-bold text-slate-950'
                            : 'font-bold text-white'
                          : 'font-medium'
                      }`}
                    >
                      <span className="truncate">{title}</span>
                      {r.is_channel && r.is_private && (
                        <Lock size={12} className={`${textSecondary} shrink-0`} />
                      )}
                      {isRoomMuted(r.id) && (
                        <BellOff size={12} className={`${textMuted} shrink-0`} />
                      )}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isLastMine && (
                        <ReadReceiptIcon
                          isRead={isLastRead}
                          size={12}
                          isLight={isLight}
                          title={isLastRead ? t.readStatus : t.sentStatus}
                        />
                      )}
                      {lastTime && (
                        <span
                          className={`text-[11px] ${
                            unread > 0
                              ? isLight
                                ? 'text-slate-900 font-semibold'
                                : 'text-gray-200 font-semibold'
                              : textMuted
                          }`}
                        >
                          {lastTime}
                        </span>
                      )}
                      {!r.is_channel && (
                        <span
                          className={`text-[11px] ${
                            peerOnline ? (isLight ? 'text-emerald-600 font-medium' : 'text-emerald-400') : textMuted
                          }`}
                        >
                          {peerOnline ? t.onlineStatus : t.offlineStatus}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <span
                      className={`text-xs truncate ${
                        unread > 0
                          ? isLight
                            ? 'text-slate-900 font-medium'
                            : 'text-gray-100 font-medium'
                          : r.lastMessage
                          ? textSecondary
                          : textMuted
                      }`}
                    >
                      {formatRoomPreview(r)}
                    </span>
                    {unread > 0 && (
                      <span
                        className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          isLight ? 'bg-slate-800 text-white' : 'bg-gray-200 text-black'
                        }`}
                      >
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
          <div className={`p-3 border-t ${borderBase}`}>
            <button
              onClick={handleInstallClick}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 ${
                isLight
                  ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800'
                  : 'bg-[#1b1f28] hover:bg-[#252a36] border-[#303543] text-gray-200'
              } border rounded-xl text-xs font-medium transition`}
            >
              <Download size={15} className={textSecondary} />
              <span>{t.downloadApp}</span>
            </button>
          </div>
        )}

        {/* Нижняя панель навигации */}
        <div className={`px-2 py-2 border-t ${borderBase} ${bgSidebar} grid grid-cols-5 gap-1 shrink-0`}>
          <button
            onClick={() => {
              setTab('chats');
              setActiveRoom(null);
              activeRoomRef.current = null;
            }}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${
              tab === 'chats'
                ? isLight
                  ? 'bg-white text-slate-900 shadow-2xs border border-[#d2d8e2]'
                  : 'bg-[#232731] text-white'
                : `${textSecondary} ${hoverSurface}`
            }`}
          >
            <MessageSquare size={18} />
            <span className="truncate max-w-full">{t.chats}</span>
          </button>

          <button
            onClick={() => {
              setTab('channels');
              setActiveRoom(null);
              activeRoomRef.current = null;
            }}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${
              tab === 'channels'
                ? isLight
                  ? 'bg-white text-slate-900 shadow-2xs border border-[#d2d8e2]'
                  : 'bg-[#232731] text-white'
                : `${textSecondary} ${hoverSurface}`
            }`}
          >
            <Radio size={18} />
            <span className="truncate max-w-full">{t.channels}</span>
          </button>

          <button
            onClick={() => openUnifiedProfile(profile)}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${textSecondary} ${hoverSurface}`}
          >
            <div className="w-5 h-5 rounded-full overflow-hidden flex items-center justify-center">
              <Avatar profile={profile} size="sm" />
            </div>
            <span className="truncate max-w-full">{t.profileNav}</span>
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${textSecondary} ${hoverSurface}`}
          >
            <Settings size={18} />
            <span className="truncate max-w-full">{t.settingsNav}</span>
          </button>

          <button
            onClick={() => supabase.auth.signOut()}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition ${textSecondary} hover:text-red-500 ${hoverSurface}`}
          >
            <LogOut size={18} />
            <span className="truncate max-w-full">{t.logout}</span>
          </button>
        </div>
      </div>

      {/* ПРАВАЯ ПАНЕЛЬ */}
      <div className={`${!activeRoom ? 'hidden md:flex' : 'flex'} flex-1 flex-col ${bgMain}`}>
        {!activeRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
            <div className="max-w-lg w-full text-center">
              <div className="flex items-center justify-center gap-3">
                <QvexMascot size={92} />
              </div>
              <h2 className={`text-2xl font-bold tracking-wide ${textPrimary} mt-4`}>
                {t.welcomeTitle}
              </h2>
              <p className={`text-sm ${textSecondary} mt-1.5`}>
                {t.welcomeDesc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 text-left">
                <div className={`${bgCard} border ${borderBase} rounded-2xl p-4 shadow-xs`}>
                  <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                    <MessageSquare size={16} className={textSecondary} />
                    {t.featChatsTitle}
                  </div>
                  <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>
                    {t.featChatsDesc}
                  </p>
                </div>

                <div className={`${bgCard} border ${borderBase} rounded-2xl p-4 shadow-xs`}>
                  <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                    <Radio size={16} className={textSecondary} />
                    {t.featChannelsTitle}
                  </div>
                  <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>
                    {t.featChannelsDesc}
                  </p>
                </div>

                <div className={`${bgCard} border ${borderBase} rounded-2xl p-4 shadow-xs`}>
                  <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                    <Flame size={16} className={textSecondary} />
                    {t.featBurnTitle}
                  </div>
                  <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>
                    {t.featBurnDesc}
                  </p>
                </div>

                <div className={`${bgCard} border ${borderBase} rounded-2xl p-4 shadow-xs`}>
                  <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                    <ImageIcon size={16} className={textSecondary} />
                    {t.featReactTitle}
                  </div>
                  <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>
                    {t.featReactDesc}
                  </p>
                </div>
              </div>

              <p className={`text-xs ${textMuted} mt-6`}>
                {t.welcomeHint}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Шапка чата или канала */}
            <div className={`h-16 px-4 border-b ${borderBase} ${bgSidebar} flex items-center justify-between`}>
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={closeRoom}
                  className={`md:hidden ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'} pr-2 text-lg leading-none`}
                >
                  ←
                </button>
                <div
                  onClick={() => {
                    if (activeRoom.is_channel) {
                      openUnifiedChannelProfile(activeRoom);
                    } else if (activeRoom.peer) {
                      openUnifiedProfile(activeRoom.peer);
                    }
                  }}
                  className="flex items-center gap-3 cursor-pointer hover:opacity-85 min-w-0 flex-1"
                >
                  {activeRoom.is_channel ? (
                    <Avatar profile={activeRoom} size="sm" />
                  ) : (
                    <Avatar
                      profile={activeRoom.peer}
                      size="sm"
                      isOnline={activePeerOnline}
                      borderClass={avatarRingBorder}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <span className="truncate">
                        {activeRoom.is_channel ? activeRoom.name : activeRoom.peer?.display_name || `@${activeRoom.peer?.username}`}
                      </span>
                      {activeRoom.is_channel && (
                        <span
                          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1 shrink-0 ${
                            isLight ? 'bg-slate-200 text-slate-700' : 'bg-[#262a34] text-gray-300'
                          }`}
                        >
                          {activeRoom.is_private && <Lock size={10} />}
                          {t.channelBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs flex items-center gap-1.5">
                      {activeRoom.is_channel ? (
                        <span className={`${textSecondary} truncate`}>
                          {channelSubCount > 0
                            ? `${t.subscribersLabel}: ${channelSubCount}`
                            : activeRoom.description || (activeRoom.is_private ? t.privateChannel : t.publicChannel)}
                        </span>
                      ) : (
                        <>
                          <span
                            className={
                              activePeerOnline
                                ? isLight
                                  ? 'text-emerald-600 font-medium'
                                  : 'text-emerald-400 font-medium'
                                : textMuted
                            }
                          >
                            {activePeerOnline ? t.onlineStatus : t.offlineStatus}
                          </span>
                          {activeRoom.peer?.custom_status && (
                            <span className={`${textSecondary} truncate`}>• {activeRoom.peer.custom_status}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {activeRoom.is_channel && (
                <button
                  onClick={() => openUnifiedChannelProfile(activeRoom)}
                  title={t.channelProfileTitle}
                  className={`p-2 rounded-xl ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'} ${hoverSurface} shrink-0`}
                >
                  <QrCode size={18} />
                </button>
              )}
            </div>

            {/* Плашка закреплённого сообщения */}
            {pinnedMessage && (
              <div
                className={`px-4 py-2 border-b flex items-center justify-between gap-3 text-xs ${
                  isLight ? 'bg-[#eef2f7] border-[#d2d8e2]' : 'bg-[#171a22] border-[#262a35]'
                }`}
              >
                <div
                  onClick={() => document.getElementById(`msg-${pinnedMessage.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                >
                  <Pin size={14} className={`${textSecondary} shrink-0`} />
                  <div className="min-w-0">
                    <div className={`text-[10px] uppercase tracking-wider ${textSecondary} font-semibold`}>{t.pinnedMsg}</div>
                    <div className={`${textPrimary} truncate`}>{getPreviewSummary(pinnedMessage.content)}</div>
                  </div>
                </div>
                <button
                  onClick={() => togglePin(pinnedMessage)}
                  title={t.unpin}
                  className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'} p-1`}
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
              {visibleMessages.map((m, index) => {
                const prevMsg = index > 0 ? visibleMessages[index - 1] : null;
                const showDateSeparator =
                  !prevMsg || getDateKey(prevMsg.created_at) !== getDateKey(m.created_at);

                const isMine = m.sender_id === session.user.id;
                const parsed = parseMessageContent(m.content);
                const isSched = parsed.isSched && m.unlock_at && new Date(m.unlock_at) > now;
                const parentMsg = m.reply_to_id ? visibleMessages.find((x) => x.id === m.reply_to_id) : null;
                const secLeft = parsed.isBurn && m.unlock_at ? Math.max(0, Math.ceil((new Date(m.unlock_at).getTime() - now.getTime()) / 1000)) : 0;
                const reactionsObj: Record<string, string[]> = m.reactions || {};

                const isMessageRead = Boolean(m.read_at);
                const readTooltip = isMessageRead
                  ? `${t.readStatus} • ${new Date(m.read_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : t.sentStatus;

                const actionIconSize = fontSize === 'lg' ? 17 : fontSize === 'sm' ? 12 : 14;
                const reactionSvgSize = fontSize === 'lg' ? 18 : fontSize === 'sm' ? 13 : 15;
                const reactionBadgeClass =
                  fontSize === 'lg'
                    ? 'px-3 py-1.5 text-sm gap-2'
                    : fontSize === 'sm'
                    ? 'px-2 py-0.5 text-[11px] gap-1'
                    : 'px-2.5 py-1 text-xs gap-1.5';

                const bubbleClass = activeRoom.is_channel
                  ? isLight
                    ? 'w-full max-w-2xl bg-white border-[#cfd6e2] text-slate-900 shadow-xs'
                    : 'w-full max-w-2xl bg-[#161920] border-[#282c37]'
                  : isMine
                  ? isLight
                    ? 'bg-gradient-to-br from-[#dce3ee] to-[#cfd8e6] border-[#b7c3d6] text-slate-900 shadow-xs'
                    : 'bg-[#252934] border-[#383e4d] text-gray-100'
                  : isLight
                  ? 'bg-white border-[#d3d9e4] text-slate-900 shadow-xs'
                  : 'bg-[#16181f] border-[#242832] text-gray-200';

                return (
                  <React.Fragment key={m.id}>
                    {showDateSeparator && (
                      <div className="flex justify-center my-2 select-none">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-medium border ${
                            isLight
                              ? 'bg-white/85 border-[#d2d8e2] text-slate-600 shadow-2xs'
                              : 'bg-[#1a1d26]/90 border-[#2b303e] text-gray-300'
                          }`}
                        >
                          {formatDaySeparator(m.created_at, lang, t.today, t.yesterday)}
                        </span>
                      </div>
                    )}
                    <div
                      id={`msg-${m.id}`}
                      className={`group flex flex-col ${isMine && !activeRoom.is_channel ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteMenuMsgId(null);
                          setOpenReactionPickerId(openReactionPickerId === m.id ? null : m.id);
                        }}
                        className={`relative cursor-pointer max-w-[85%] md:max-w-[65%] rounded-2xl px-4 py-2.5 border transition ${
                          m.is_pinned ? 'ring-1 ring-slate-400/70' : ''
                        } ${bubbleClass}`}
                      >
                        {parentMsg && (
                          <div
                            className={`mb-1.5 pl-2.5 border-l-2 ${
                              isLight
                                ? 'border-slate-500 text-slate-600 bg-slate-900/5'
                                : 'border-gray-400 text-gray-400 bg-black/20'
                            } text-xs py-1 pr-2 rounded-r`}
                          >
                            <span className="font-semibold">@{parentMsg.sender?.username}: </span>
                            {getPreviewSummary(parentMsg.content).slice(0, 60)}
                          </div>
                        )}

                        {isSched && (
                          <div className={`flex items-center gap-1.5 ${textSecondary} text-[11px] mb-1`}>
                            <Clock size={12} />
                            <span>
                              {t.scheduledFor}{' '}
                              {new Date(m.unlock_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )}

                        {/* Вложения: Фото / Видео / Голосовое / Документ */}
                        {parsed.media?.type === 'image' && (
                          <div className="mb-1.5">
                            <img
                              src={parsed.media.url}
                              alt="photo"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLightboxImageUrl(parsed.media!.url);
                              }}
                              className="rounded-xl max-h-80 w-auto object-contain border border-black/10 cursor-zoom-in"
                            />
                          </div>
                        )}

                        {parsed.media?.type === 'video' && (
                          <div className="mb-1.5" onClick={(e) => e.stopPropagation()}>
                            <video
                              src={parsed.media.url}
                              controls
                              playsInline
                              preload="metadata"
                              className="rounded-xl max-h-80 w-full bg-black border border-black/10"
                            />
                          </div>
                        )}

                        {parsed.media?.type === 'audio' && (
                          <div className="my-1 min-w-[220px] sm:min-w-[260px]" onClick={(e) => e.stopPropagation()}>
                            <audio
                              src={parsed.media.url}
                              controls
                              preload="metadata"
                              className="w-full h-9 rounded-lg"
                            />
                          </div>
                        )}

                        {parsed.media?.type === 'file' && (
                          <a
                            href={parsed.media.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={parsed.media.name || 'file'}
                            onClick={(e) => e.stopPropagation()}
                            className={`mb-1.5 flex items-center gap-3 p-2.5 rounded-xl border transition min-w-[200px] max-w-full ${
                              isLight
                                ? 'bg-slate-100/90 hover:bg-slate-200/80 border-slate-300 text-slate-900'
                                : 'bg-black/25 hover:bg-black/40 border-white/10 text-gray-100'
                            }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                                isLight ? 'bg-sky-100 text-sky-700' : 'bg-sky-500/20 text-sky-400'
                              }`}
                            >
                              <FileText size={20} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold truncate">
                                {parsed.media.name || (lang === 'ru' ? 'Документ' : 'Document')}
                              </div>
                              <div className={`text-[10px] ${textSecondary} mt-0.5`}>
                                {formatFileSize(parsed.media.size) || (lang === 'ru' ? 'Скачать файл' : 'Download file')}
                              </div>
                            </div>
                            <Download size={16} className={`${textSecondary} shrink-0`} />
                          </a>
                        )}

                        {parsed.text && (
                          <div className={`${msgFontClass} whitespace-pre-wrap break-words`}>
                            {renderTextWithLinks(parsed.text, isLight)}
                          </div>
                        )}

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
                                      ? isLight
                                        ? 'bg-slate-200 border-slate-500 text-slate-900 shadow-2xs'
                                        : 'bg-gradient-to-r from-[#2e3340] to-[#232731] border-gray-400 text-gray-100 shadow-sm'
                                      : isLight
                                      ? 'bg-slate-100/90 border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900'
                                      : 'bg-[#12141a]/80 border-[#2b303d] text-gray-400 hover:border-gray-500 hover:text-gray-200'
                                  }`}
                                >
                                  <MetallicReactionIcon id={rId} active={iReacted} size={reactionSvgSize} isLight={isLight} />
                                  <span className={`${fontSize === 'lg' ? 'text-xs' : 'text-[11px]'} font-medium`}>
                                    {userIds.length}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div
                          className={`flex items-center justify-between gap-3 mt-1.5 ${
                            isLight ? 'text-slate-500' : 'text-gray-400'
                          } ${fontSize === 'lg' ? 'text-xs' : fontSize === 'sm' ? 'text-[10px]' : 'text-[11px]'}`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {m.is_edited && <span className="italic">({t.editedLabel})</span>}
                            {parsed.isBurn && (
                              <span className={`flex items-center gap-0.5 ${textPrimary} font-medium`}>
                                <Flame size={actionIconSize} /> {secLeft}{t.sec}
                              </span>
                            )}
                            {m.is_pinned && <Pin size={actionIconSize} className={textSecondary} />}
                            {isMine && !activeRoom.is_channel && (
                              <ReadReceiptIcon
                                isRead={isMessageRead}
                                size={actionIconSize}
                                isLight={isLight}
                                title={readTooltip}
                              />
                            )}
                          </div>

                          <div className="flex items-center gap-2.5">
                            {isMine && parsed.media?.type !== 'audio' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditMessage(m);
                                }}
                                className={`${isLight ? 'hover:text-slate-900' : 'hover:text-white'} flex items-center gap-1 p-0.5`}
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
                              className={`${isLight ? 'hover:text-slate-900' : 'hover:text-white'} flex items-center gap-1 p-0.5`}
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
                              className={`${isLight ? 'hover:text-slate-900' : 'hover:text-white'} flex items-center gap-1 p-0.5`}
                            >
                              <CornerDownRight size={actionIconSize} /> {t.thread}
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenReactionPickerId(null);
                                setDeleteMenuMsgId(deleteMenuMsgId === m.id ? null : m.id);
                              }}
                              className="hover:text-red-500 flex items-center gap-1 p-0.5"
                              title="Удалить"
                            >
                              <Trash2 size={actionIconSize} />
                            </button>
                          </div>
                        </div>

                        {deleteMenuMsgId === m.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute bottom-8 right-2 ${
                              isLight ? 'bg-white border-slate-300' : 'bg-[#1a1d26] border-[#363c4b]'
                            } border rounded-xl p-1.5 shadow-2xl flex flex-col gap-1 z-30 min-w-[160px]`}
                          >
                            <button
                              onClick={() => handleDeleteForMe(m.id)}
                              className={`w-full text-left px-3 py-1.5 rounded-lg ${msgFontClass} ${
                                isLight ? 'text-slate-800 hover:bg-slate-100' : 'text-gray-200 hover:bg-[#262a37]'
                              } transition`}
                            >
                              {t.deleteForMe}
                            </button>
                            {isMine && (
                              <button
                                onClick={() => handleDeleteForEveryone(m.id)}
                                className={`w-full text-left px-3 py-1.5 rounded-lg ${msgFontClass} text-red-500 ${
                                  isLight ? 'hover:bg-red-50' : 'hover:bg-[#2a1d22]'
                                } transition`}
                              >
                                {t.deleteForAll}
                              </button>
                            )}
                          </div>
                        )}

                        {openReactionPickerId === m.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute -top-12 right-2 ${
                              isLight ? 'bg-white border-slate-300' : 'bg-[#1a1d26] border-[#363c4b]'
                            } border rounded-full px-3 py-1.5 shadow-2xl flex items-center gap-2 z-20`}
                          >
                            {QVEX_REACTIONS.map((item) => {
                              const isSelected = (reactionsObj[item.id] || []).includes(session.user.id);
                              return (
                                <button
                                  key={item.id}
                                  onClick={() => toggleReaction(m, item.id)}
                                  title={item.label}
                                  className={`p-1 rounded-full transition hover:scale-115 ${
                                    isSelected
                                      ? isLight
                                        ? 'bg-slate-200 ring-1 ring-slate-500'
                                        : 'bg-[#2f3543] ring-1 ring-gray-400'
                                      : isLight
                                      ? 'hover:bg-slate-100'
                                      : 'hover:bg-[#252935]'
                                  }`}
                                >
                                  <MetallicReactionIcon
                                    id={item.id}
                                    active={isSelected}
                                    size={reactionSvgSize + 2}
                                    isLight={isLight}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Панель редактирования сообщения */}
            {editingMsg ? (
              <div className={`p-3 ${bgSidebar} border-t ${borderBase}`}>
                <div className={`flex items-center justify-between text-xs ${textSecondary} mb-2 px-1`}>
                  <span className="flex items-center gap-1.5 font-medium">
                    <Pencil size={13} /> {t.editMsgTitle}
                  </span>
                  <button
                    onClick={() => { setEditingMsg(null); setEditText(''); }}
                    className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
                  >
                    <X size={14} />
                  </button>
                </div>
                <form onSubmit={handleSaveEditMessage} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className={`flex-1 ${bgInput} border ${borderStrong} rounded-xl px-4 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                  />
                  <button
                    type="submit"
                    className={`px-4 py-2.5 font-semibold rounded-xl transition text-sm ${
                      isLight
                        ? 'bg-slate-800 text-white hover:bg-slate-700'
                        : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black hover:opacity-90'
                    }`}
                  >
                    {t.saveEdit}
                  </button>
                </form>
              </div>
            ) : canPost ? (
              /* Ввод сообщения + галерея + скрепка документов + голосовые */
              <div className={`p-3 ${bgSidebar} border-t ${borderBase}`}>
                {(replyTo || burnSeconds > 0 || scheduleMinutes > 0) && (
                  <div
                    className={`flex items-center justify-between ${
                      isLight ? 'bg-slate-200/80 text-slate-700' : 'bg-[#1b1e26] text-gray-300'
                    } px-3 py-1.5 rounded-lg mb-2 text-xs`}
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      {replyTo && (
                        <span className="flex items-center gap-1">
                          <CornerDownRight size={13} />
                          {t.threadTo} «{getPreviewSummary(replyTo.content).slice(0, 28)}...»
                        </span>
                      )}
                      {burnSeconds > 0 && (
                        <span className="flex items-center gap-1 font-medium">
                          <Flame size={13} /> {t.burnTimer}{' '}
                          {burnSeconds < 60 ? `${burnSeconds} ${t.sec}` : `${burnSeconds / 60} ${t.min}`}
                        </span>
                      )}
                      {scheduleMinutes > 0 && (
                        <span className="flex items-center gap-1 font-medium">
                          <Clock size={13} /> {t.scheduleTimer} {scheduleMinutes} {t.min}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => { setReplyTo(null); setBurnSeconds(0); setScheduleMinutes(0); }}
                      className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {selectedMediaPreview && selectedMediaFile && (
                  <div
                    className={`flex items-center justify-between gap-3 ${
                      isLight ? 'bg-slate-200/70 border-slate-300' : 'bg-[#1b1e26] border-[#2f3545]'
                    } border p-2 rounded-xl mb-2`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {selectedMediaType === 'image' ? (
                        <img
                          src={selectedMediaPreview}
                          alt="preview"
                          className="w-14 h-14 rounded-lg object-cover border border-black/10 shrink-0"
                        />
                      ) : selectedMediaType === 'video' ? (
                        <div className="w-14 h-14 rounded-lg bg-slate-800/80 border border-black/10 flex items-center justify-center shrink-0">
                          <Film size={22} className="text-gray-200" />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center shrink-0">
                          <FileText size={24} className={isLight ? 'text-sky-600' : 'text-sky-400'} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className={`text-xs font-medium ${textPrimary} truncate`}>
                          {selectedMediaFile.name}
                        </div>
                        <div className={`text-[11px] ${textSecondary}`}>
                          {formatFileSize(selectedMediaFile.size)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(selectedMediaType === 'image' || selectedMediaType === 'video') && (
                        <button
                          type="button"
                          onClick={() => {
                            resetMediaEditor();
                            setShowMediaEditor(true);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                            isLight
                              ? 'bg-slate-800 text-white hover:bg-slate-700'
                              : 'bg-[#2a3040] text-gray-100 hover:bg-[#363e52]'
                          }`}
                        >
                          <SlidersHorizontal size={13} />
                          <span>{lang === 'ru' ? 'Редактор' : 'Edit'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={clearSelectedMedia}
                        className={`p-1.5 ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'} rounded-lg`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Только фото и видео */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaFileSelect}
                  className="hidden"
                />

                {/* Документы и любые другие файлы */}
                <input
                  ref={docInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.7z"
                  onChange={handleMediaFileSelect}
                  className="hidden"
                />

                {isRecordingVoice ? (
                  <div className={`flex items-center justify-between gap-3 ${bgInput} border border-red-500/40 rounded-xl px-4 py-2.5`}>
                    <div className={`flex items-center gap-2.5 text-sm ${textPrimary}`}>
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                      <span>{t.recordingVoice}</span>
                      <span className={`font-mono text-xs ${textSecondary}`}>{formatDuration(recordingSeconds)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stopVoiceRecording(true)}
                        title={t.cancelVoice}
                        className={`p-2 rounded-lg ${
                          isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-700' : 'bg-[#262a35] hover:bg-[#323746] text-gray-300'
                        } transition`}
                      >
                        <X size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => stopVoiceRecording(false)}
                        title={t.stopAndSendVoice}
                        className={`px-3.5 py-2 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition ${
                          isLight
                            ? 'bg-slate-800 text-white hover:bg-slate-700'
                            : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black hover:opacity-90'
                        }`}
                      >
                        <Square size={13} fill="currentColor" /> {t.stopAndSendVoice}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={sendMessage} className="flex items-center gap-1.5 sm:gap-2">
                    {/* Значок галереи: фото и видео */}
                    <button
                      type="button"
                      disabled={isUploadingMedia}
                      onClick={() => fileInputRef.current?.click()}
                      title={t.attachMedia}
                      className={`p-2.5 rounded-xl border transition shrink-0 ${
                        selectedMediaType === 'image' || selectedMediaType === 'video'
                          ? isLight
                            ? 'bg-slate-200 border-slate-500 text-slate-900'
                            : 'bg-[#2d323e] border-gray-400 text-white'
                          : isLight
                          ? 'bg-white border-[#c3cbd8] text-slate-600 hover:text-slate-900'
                          : 'bg-[#1b1e25] border-[#2a2e39] text-gray-400 hover:text-white'
                      }`}
                    >
                      <ImageIcon size={18} />
                    </button>

                    {/* Скрепка: документы (Word, PDF, архивы и т.д.) */}
                    <button
                      type="button"
                      disabled={isUploadingMedia}
                      onClick={() => docInputRef.current?.click()}
                      title={t.attachDoc}
                      className={`p-2.5 rounded-xl border transition shrink-0 ${
                        selectedMediaType === 'file'
                          ? isLight
                            ? 'bg-slate-200 border-slate-500 text-slate-900'
                            : 'bg-[#2d323e] border-gray-400 text-white'
                          : isLight
                          ? 'bg-white border-[#c3cbd8] text-slate-600 hover:text-slate-900'
                          : 'bg-[#1b1e25] border-[#2a2e39] text-gray-400 hover:text-white'
                      }`}
                    >
                      <Paperclip size={18} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setScheduleMinutes(0);
                        setBurnSeconds(burnSeconds === 0 ? 15 : burnSeconds === 15 ? 60 : burnSeconds === 60 ? 3600 : 0);
                      }}
                      title={t.featBurnTitle}
                      className={`hidden sm:inline-flex p-2.5 rounded-xl border transition shrink-0 ${
                        burnSeconds > 0
                          ? isLight
                            ? 'bg-slate-200 border-slate-500 text-slate-900'
                            : 'bg-[#2d323e] border-gray-400 text-white'
                          : isLight
                          ? 'bg-white border-[#c3cbd8] text-slate-600 hover:text-slate-900'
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
                      className={`hidden sm:inline-flex p-2.5 rounded-xl border transition shrink-0 ${
                        scheduleMinutes > 0
                          ? isLight
                            ? 'bg-slate-200 border-slate-500 text-slate-900'
                            : 'bg-[#2d323e] border-gray-400 text-white'
                          : isLight
                          ? 'bg-white border-[#c3cbd8] text-slate-600 hover:text-slate-900'
                          : 'bg-[#1b1e25] border-[#2a2e39] text-gray-400 hover:text-white'
                      }`}
                    >
                      <Clock size={18} />
                    </button>

                    <input
                      type="text"
                      disabled={isUploadingMedia}
                      placeholder={
                        isUploadingMedia
                          ? t.uploadingMedia
                          : selectedMediaFile
                          ? t.mediaCaptionPlaceholder
                          : activeRoom.is_channel
                          ? t.postPlaceholder
                          : t.msgPlaceholder
                      }
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className={`flex-1 min-w-0 ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2.5 text-sm ${textPrimary} focus:outline-none ${
                        isLight ? 'focus:border-slate-500' : 'focus:border-gray-500'
                      }`}
                    />

                    {newMessage.trim() || selectedMediaFile ? (
                      <button
                        type="submit"
                        disabled={isUploadingMedia}
                        className={`p-2.5 rounded-xl transition shrink-0 disabled:opacity-50 ${
                          isLight
                            ? 'bg-slate-800 text-white hover:bg-slate-700'
                            : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black hover:opacity-90'
                        }`}
                      >
                        {isUploadingMedia ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isUploadingMedia}
                        onClick={startVoiceRecording}
                        title={t.recordVoice}
                        className={`p-2.5 border rounded-xl transition shrink-0 ${
                          isLight
                            ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-700'
                            : 'bg-[#1b1e25] hover:bg-[#252a35] border-[#2a2e39] text-gray-300 hover:text-white'
                        }`}
                      >
                        <Mic size={18} />
                      </button>
                    )}
                  </form>
                )}
              </div>
            ) : !isChannelMember ? (
              <div className={`p-3.5 ${bgSidebar} border-t ${borderBase} flex flex-col sm:flex-row items-center justify-between gap-3`}>
                <span className={`text-xs ${textSecondary} text-center sm:text-left`}>
                  {t.channelAccessHint}
                </span>
                <button
                  onClick={() => handleJoinChannel(activeRoom)}
                  className={`px-4 py-2 rounded-xl font-semibold text-xs flex items-center gap-1.5 transition shrink-0 ${
                    isLight
                      ? 'bg-slate-800 text-white hover:bg-slate-700'
                      : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black hover:opacity-90'
                  }`}
                >
                  <UserPlus size={14} /> {t.joinChannelBtn}
                </button>
              </div>
            ) : (
              <div className={`p-3 ${bgSidebar} border-t ${borderBase} text-center text-xs ${textMuted}`}>
                {t.onlyOwnerPost}
              </div>
            )}
          </>
        )}
      </div>

      {/* МОДАЛЬНОЕ ОКНО ДЕЙСТВИЙ ПО ЗАЖАТИЮ ЧАТА / КАНАЛА */}
      {roomActionTarget && (
        <div
          onClick={() => setRoomActionTarget(null)}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`${bgModal} border ${borderStrong} rounded-3xl p-5 w-full max-w-xs shadow-2xl space-y-3`}
          >
            <div className={`flex items-center justify-between gap-2 pb-2 border-b ${borderBase}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar
                  profile={roomActionTarget.is_channel ? roomActionTarget : roomActionTarget.peer}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className={`font-semibold text-sm truncate ${textPrimary}`}>
                    {roomActionTarget.is_channel
                      ? roomActionTarget.name
                      : roomActionTarget.peer?.display_name || `@${roomActionTarget.peer?.username}`}
                  </div>
                  <div className={`text-[11px] ${textSecondary}`}>
                    {isRoomMuted(roomActionTarget.id)
                      ? lang === 'ru' ? 'Уведомления отключены' : 'Notifications muted'
                      : lang === 'ru' ? 'Уведомления включены' : 'Notifications on'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setRoomActionTarget(null)}
                className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
              >
                <X size={18} />
              </button>
            </div>

            {isRoomMuted(roomActionTarget.id) ? (
              <button
                onClick={() => setRoomMute(roomActionTarget.id, 'unmute')}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-900' : 'bg-[#222632] hover:bg-[#2d3342] text-gray-100'
                }`}
              >
                <BellRing size={16} />
                <span>{lang === 'ru' ? 'Включить уведомления' : 'Unmute notifications'}</span>
              </button>
            ) : (
              <div className="space-y-1.5">
                <div className={`text-[11px] font-medium px-1 ${textSecondary} flex items-center gap-1.5`}>
                  <BellOff size={13} />
                  <span>{lang === 'ru' ? 'Отключить уведомления:' : 'Mute notifications:'}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setRoomMute(roomActionTarget.id, '1h')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                      isLight ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800' : 'bg-[#1d212b] hover:bg-[#272c39] border-[#303545] text-gray-200'
                    }`}
                  >
                    {lang === 'ru' ? 'На 1 час' : '1 hour'}
                  </button>
                  <button
                    onClick={() => setRoomMute(roomActionTarget.id, '8h')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                      isLight ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800' : 'bg-[#1d212b] hover:bg-[#272c39] border-[#303545] text-gray-200'
                    }`}
                  >
                    {lang === 'ru' ? 'На 8 часов' : '8 hours'}
                  </button>
                  <button
                    onClick={() => setRoomMute(roomActionTarget.id, '24h')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                      isLight ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800' : 'bg-[#1d212b] hover:bg-[#272c39] border-[#303545] text-gray-200'
                    }`}
                  >
                    {lang === 'ru' ? 'На 24 часа' : '24 hours'}
                  </button>
                  <button
                    onClick={() => setRoomMute(roomActionTarget.id, 'forever')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                      isLight ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800' : 'bg-[#1d212b] hover:bg-[#272c39] border-[#303545] text-gray-200'
                    }`}
                  >
                    {lang === 'ru' ? 'Навсегда' : 'Forever'}
                  </button>
                </div>
              </div>
            )}

            {roomActionTarget.is_channel ? (
              <button
                onClick={() => handleDeleteOrLeaveRoom(roomActionTarget, roomActionTarget.owner_id === session.user.id)}
                className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition border ${
                  isLight
                    ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                    : 'bg-[#2a1d22] hover:bg-[#36232a] border-[#492c36] text-red-300'
                }`}
              >
                {roomActionTarget.owner_id !== session.user.id ? (
                  <>
                    <LeaveIcon size={16} />
                    <span>{t.leaveChannelBtn}</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>{lang === 'ru' ? 'Удалить канал' : 'Delete channel'}</span>
                  </>
                )}
              </button>
            ) : (
              <div className="space-y-1.5">
                <button
                  onClick={() => handleDeleteOrLeaveRoom(roomActionTarget, false)}
                  className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition border ${
                    isLight
                      ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-800'
                      : 'bg-[#1d212b] hover:bg-[#272c39] border-[#303545] text-gray-200'
                  }`}
                >
                  <Trash2 size={15} />
                  <span>{lang === 'ru' ? 'Удалить у себя' : 'Delete for me'}</span>
                </button>
                <button
                  onClick={() => handleDeleteOrLeaveRoom(roomActionTarget, true)}
                  className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition border ${
                    isLight
                      ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                      : 'bg-[#2a1d22] hover:bg-[#36232a] border-[#492c36] text-red-300'
                  }`}
                >
                  <Trash2 size={15} />
                  <span>{lang === 'ru' ? 'Удалить у обоих' : 'Delete for both'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ЕДИНАЯ КАРТОЧКА ПРОСМОТРА ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ */}
      {viewedProfile && (
        <div
          onClick={() => setViewedProfile(null)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`${
              isLight ? 'bg-[#f8fafc] border-[#c3cbd8]' : 'bg-[#12141a] border-[#2a2f3d]'
            } border rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative max-h-[92vh] overflow-y-auto`}
          >
            <div className="relative h-36 w-full" style={getBannerStyle(viewedProfile.banner_url)}>
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30" />
              <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
                <span className="text-xs font-bold tracking-[0.22em] text-white/95 drop-shadow">
                  QVEX
                </span>
                <button
                  onClick={() => setViewedProfile(null)}
                  className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-gray-100 hover:text-white flex items-center justify-center transition backdrop-blur-xs"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6 -mt-12 relative z-10 flex flex-col items-center text-center">
              <Avatar
                profile={viewedProfile}
                size="xl"
                isOnline={viewedOnline}
                borderClass={isLight ? 'border-[#f8fafc]' : 'border-[#12141a]'}
              />

              <h3 className={`font-bold text-xl ${textPrimary} mt-3 leading-tight`}>
                {viewedProfile.display_name || viewedProfile.username}
              </h3>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`@${viewedProfile.username}`);
                  setCopiedNick(true);
                  setTimeout(() => setCopiedNick(false), 1800);
                }}
                className={`text-xs ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-gray-200'} mt-1 flex items-center gap-1.5 transition`}
              >
                <span>@{viewedProfile.username}</span>
                {copiedNick && (
                  <span className={isLight ? 'text-emerald-600 font-medium' : 'text-emerald-400 font-medium'}>
                    - {t.copied}
                  </span>
                )}
              </button>

              <div
                className={`w-full mt-5 ${
                  isLight ? 'bg-white border-[#d2d8e2] divide-[#e5eaf1]' : 'bg-[#181b23] border-[#262b38] divide-[#242834]'
                } border rounded-2xl divide-y text-left overflow-hidden shadow-2xs`}
              >
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className={`text-xs ${textSecondary} shrink-0`}>{t.statusRowLabel}</span>
                  <div className="flex items-center gap-2 min-w-0">
                    {viewedProfile.custom_status ? (
                      <span className={`text-xs ${textPrimary} font-medium truncate`}>
                        {viewedProfile.custom_status}
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-medium ${
                          viewedOnline
                            ? isLight
                              ? 'text-emerald-600'
                              : 'text-emerald-400'
                            : textSecondary
                        }`}
                      >
                        {viewedOnline ? t.onlineStatus : t.offlineStatus}
                      </span>
                    )}
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        viewedOnline ? 'bg-emerald-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>
                </div>

                {viewedProfile.bio && (
                  <div className="px-4 py-3 flex items-start justify-between gap-4">
                    <span className={`text-xs ${textSecondary} shrink-0 pt-0.5`}>{t.bioRowLabel}</span>
                    <span className={`text-xs ${textPrimary} text-right leading-relaxed break-words`}>
                      {viewedProfile.bio}
                    </span>
                  </div>
                )}

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className={`text-xs ${textSecondary} shrink-0`}>{t.usernameRowLabel}</span>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`text-xs ${textPrimary} font-medium truncate`}>
                      @{viewedProfile.username}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedInvite(false);
                        const userNick = (viewedProfile.username || '').trim().toLowerCase();
                        setQrModalData({
                          title: viewedProfile.display_name || viewedProfile.username,
                          subtitle: `@${viewedProfile.username}`,
                          link: `${window.location.origin}/?add=${encodeURIComponent(userNick)}`,
                        });
                      }}
                      title="QR-код"
                      className={`p-1.5 rounded-lg transition shrink-0 ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-[#222632] hover:bg-[#2d3342] text-gray-300 hover:text-white'
                      }`}
                    >
                      <QrCode size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Истории в профиле пользователя (Активные + Архив) */}
              {(viewedUserStories.length > 0 || isViewedSelf) && (
                <div className="w-full mt-4 text-left">
                  <div className="flex items-center justify-between mb-2 px-1 gap-2">
                    {isViewedSelf ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProfileStoryTab('active')}
                          className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition ${
                            profileStoryTab === 'active'
                              ? isLight
                                ? 'bg-slate-800 text-white'
                                : 'bg-gray-200 text-black'
                              : `${textSecondary} ${hoverSurface}`
                          }`}
                        >
                          {lang === 'ru' ? 'Активные' : 'Active'} ({viewedUserStories.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setProfileStoryTab('archive')}
                          className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition flex items-center gap-1 ${
                            profileStoryTab === 'archive'
                              ? isLight
                                ? 'bg-slate-800 text-white'
                                : 'bg-gray-200 text-black'
                              : `${textSecondary} ${hoverSurface}`
                          }`}
                        >
                          <Archive size={11} />
                          <span>{lang === 'ru' ? 'Архив' : 'Archive'} ({myArchivedStories.length})</span>
                        </button>
                      </div>
                    ) : (
                      <span className={`text-xs font-semibold ${textSecondary}`}>
                        {lang === 'ru' ? 'Истории' : 'Stories'} ({viewedUserStories.length})
                      </span>
                    )}

                    {isViewedSelf && (
                      <button
                        type="button"
                        onClick={() => openStoryCreator(null)}
                        className={`text-xs flex items-center gap-1 font-medium shrink-0 ${
                          isLight ? 'text-slate-800 hover:text-black' : 'text-gray-200 hover:text-white'
                        }`}
                      >
                        <Plus size={13} />
                        <span>{lang === 'ru' ? 'Добавить' : 'Add'}</span>
                      </button>
                    )}
                  </div>

                  {displayedProfileStories.length > 0 ? (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {displayedProfileStories.map((st, idx) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            openStoryViewer(
                              displayedProfileStories,
                              viewedProfile.display_name || viewedProfile.username,
                              idx
                            )
                          }
                          className="relative w-16 h-24 rounded-xl overflow-hidden shrink-0 border border-white/15 hover:opacity-90 transition bg-black"
                        >
                          {st.media_type === 'video' ? (
                            <video src={st.media_url} className="w-full h-full object-cover" muted playsInline />
                          ) : (
                            <img src={st.media_url} alt="story" className="w-full h-full object-cover" />
                          )}
                          {st.is_pinned && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                              <Pin size={9} />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className={`text-[11px] ${textMuted} px-1 py-1`}>
                      {profileStoryTab === 'archive'
                        ? lang === 'ru'
                          ? 'Архив пока пуст'
                          : 'Archive is empty'
                        : lang === 'ru'
                        ? 'Нет активных историй'
                        : 'No active stories'}
                    </div>
                  )}
                </div>
              )}

              <div className="w-full mt-4">
                {isViewedSelf ? (
                  <button
                    type="button"
                    onClick={() => {
                      setViewedProfile(null);
                      openEditProfile();
                    }}
                    className={`w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                      isLight
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-gradient-to-r from-gray-200 to-gray-300 hover:from-white hover:to-gray-200 text-black'
                    }`}
                  >
                    <Pencil size={15} />
                    <span>{t.editProfileBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewedProfile;
                      setViewedProfile(null);
                      if (activeRoom?.peer?.id !== target.id) {
                        startDirectChat(target);
                      }
                    }}
                    className={`w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                      isLight
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-gradient-to-r from-gray-200 to-gray-300 hover:from-white hover:to-gray-200 text-black'
                    }`}
                  >
                    <MessageSquare size={15} />
                    <span>{t.sendMessageBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ЕДИНАЯ КАРТОЧКА ПРОСМОТРА ПРОФИЛЯ КАНАЛА */}
      {viewedChannel && (
        <div
          onClick={() => setViewedChannel(null)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`${
              isLight ? 'bg-[#f8fafc] border-[#c3cbd8]' : 'bg-[#12141a] border-[#2a2f3d]'
            } border rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative max-h-[92vh] overflow-y-auto`}
          >
            <div className="relative h-36 w-full" style={getBannerStyle(viewedChannel.banner_url)}>
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/30" />
              <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
                <span className="text-xs font-bold tracking-[0.22em] text-white/95 drop-shadow">
                  QVEX • {t.channelBadge.toUpperCase()}
                </span>
                <button
                  onClick={() => setViewedChannel(null)}
                  className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-gray-100 hover:text-white flex items-center justify-center transition backdrop-blur-xs"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="px-5 pb-6 -mt-12 relative z-10 flex flex-col items-center text-center">
              <Avatar
                profile={viewedChannel}
                size="xl"
                borderClass={isLight ? 'border-[#f8fafc]' : 'border-[#12141a]'}
              />

              <h3 className={`font-bold text-xl ${textPrimary} mt-3 leading-tight`}>
                {viewedChannel.name}
              </h3>

              <div className={`text-xs ${textSecondary} mt-1 flex items-center gap-1.5`}>
                {viewedChannel.is_private ? (
                  <>
                    <Lock size={12} />
                    <span>{t.privateChannel}</span>
                  </>
                ) : (
                  <>
                    <Radio size={12} />
                    <span>{t.publicChannel}</span>
                  </>
                )}
              </div>

              <div
                className={`w-full mt-5 ${
                  isLight ? 'bg-white border-[#d2d8e2] divide-[#e5eaf1]' : 'bg-[#181b23] border-[#262b38] divide-[#242834]'
                } border rounded-2xl divide-y text-left overflow-hidden shadow-2xs`}
              >
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className={`text-xs ${textSecondary} flex items-center gap-1.5`}>
                    <Users size={13} /> {t.subscribersLabel}
                  </span>
                  <span className={`text-xs ${textPrimary} font-semibold`}>
                    {Math.max(1, channelSubCount)}
                  </span>
                </div>

                {viewedChannel.description && (
                  <div className="px-4 py-3 flex items-start justify-between gap-4">
                    <span className={`text-xs ${textSecondary} shrink-0 pt-0.5`}>{t.channelDescRowLabel}</span>
                    <span className={`text-xs ${textPrimary} text-right leading-relaxed break-words`}>
                      {viewedChannel.description}
                    </span>
                  </div>
                )}

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className={`text-xs ${textSecondary} shrink-0`}>{t.channelInviteRowLabel}</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(channelInviteLink);
                        setCopiedInvite(true);
                        setTimeout(() => setCopiedInvite(false), 1800);
                      }}
                      className={`text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition truncate ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          : 'bg-[#222632] hover:bg-[#2d3342] text-gray-200'
                      }`}
                    >
                      {copiedInvite ? <Check size={13} className="text-emerald-500 shrink-0" /> : <Copy size={13} className="shrink-0" />}
                      <span className="truncate">{copiedInvite ? t.copied : t.copyLink}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedInvite(false);
                        setQrModalData({
                          title: viewedChannel.name,
                          subtitle: viewedChannel.is_private ? t.privateChannel : t.publicChannel,
                          link: channelInviteLink,
                        });
                      }}
                      title="QR-код"
                      className={`p-1.5 rounded-lg transition shrink-0 ${
                        isLight
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          : 'bg-[#222632] hover:bg-[#2d3342] text-gray-300 hover:text-white'
                      }`}
                    >
                      <QrCode size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Истории в профиле канала */}
              {(viewedChannelStories.length > 0 || isViewedChannelOwner) && (
                <div className="w-full mt-4 text-left">
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className={`text-xs font-semibold ${textSecondary}`}>
                      {lang === 'ru' ? 'Истории канала' : 'Channel stories'} ({viewedChannelStories.length})
                    </span>
                    {isViewedChannelOwner && (
                      <button
                        type="button"
                        onClick={() => openStoryCreator(viewedChannel)}
                        className={`text-xs flex items-center gap-1 font-medium ${
                          isLight ? 'text-slate-800 hover:text-black' : 'text-gray-200 hover:text-white'
                        }`}
                      >
                        <Plus size={13} />
                        <span>{lang === 'ru' ? 'Добавить' : 'Add'}</span>
                      </button>
                    )}
                  </div>
                  {viewedChannelStories.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {viewedChannelStories.map((st, idx) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => openStoryViewer(viewedChannelStories, viewedChannel.name, idx)}
                          className="relative w-16 h-24 rounded-xl overflow-hidden shrink-0 border border-white/15 hover:opacity-90 transition bg-black"
                        >
                          {st.media_type === 'video' ? (
                            <video src={st.media_url} className="w-full h-full object-cover" muted playsInline />
                          ) : (
                            <img src={st.media_url} alt="story" className="w-full h-full object-cover" />
                          )}
                          {st.is_pinned && (
                            <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                              <Pin size={9} />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="w-full mt-4">
                {isViewedChannelOwner ? (
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewedChannel;
                      setViewedChannel(null);
                      openEditChannel(target);
                    }}
                    className={`w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                      isLight
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-gradient-to-r from-gray-200 to-gray-300 hover:from-white hover:to-gray-200 text-black'
                    }`}
                  >
                    <Pencil size={15} />
                    <span>{t.editChannelBtn}</span>
                  </button>
                ) : isChannelMember ? (
                  <button
                    type="button"
                    onClick={() => handleLeaveChannel(viewedChannel)}
                    className={`w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition border ${
                      isLight
                        ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                        : 'bg-[#2a1d22] hover:bg-[#36232a] border-[#492c36] text-red-300'
                    }`}
                  >
                    <LeaveIcon size={15} />
                    <span>{t.leaveChannelBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleJoinChannel(viewedChannel)}
                    className={`w-full py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                      isLight
                        ? 'bg-slate-800 hover:bg-slate-700 text-white'
                        : 'bg-gradient-to-r from-gray-200 to-gray-300 hover:from-white hover:to-gray-200 text-black'
                    }`}
                  >
                    <UserPlus size={15} />
                    <span>{t.joinChannelBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ОКНО РЕДАКТИРОВАНИЯ КАНАЛА (ДЛЯ ВЛАДЕЛЬЦА) */}
      {showEditChannelModal && viewedChannel && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div
            className={`${
              isLight ? 'bg-[#f8fafc] border-[#c3cbd8]' : 'bg-[#14171e] border-[#2c303c]'
            } border rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl`}
          >
            <div
              className={`sticky top-0 z-20 ${
                isLight ? 'bg-[#f8fafc]/95 border-[#d2d8e2]' : 'bg-[#14171e]/95 border-[#242834]'
              } backdrop-blur-xs px-5 py-4 border-b flex items-center justify-between`}
            >
              <button
                type="button"
                onClick={() => {
                  setShowEditChannelModal(false);
                  openUnifiedChannelProfile(viewedChannel);
                }}
                className={`flex items-center gap-1.5 text-xs ${textSecondary} ${
                  isLight ? 'hover:text-slate-900' : 'hover:text-white'
                } transition`}
              >
                <ArrowLeft size={16} />
                <span>{t.cancelEdit}</span>
              </button>
              <h3 className={`font-bold text-sm ${textPrimary}`}>{t.editChannelTitle}</h3>
              <button
                type="button"
                onClick={() => setShowEditChannelModal(false)}
                className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveChannel} className="pb-6">
              <div className="relative h-32 w-full" style={getBannerStyle(cBanner)}>
                <label className="absolute right-3 bottom-3 px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 border border-white/15 text-xs text-gray-100 flex items-center gap-1.5 cursor-pointer transition backdrop-blur-xs">
                  <Camera size={13} />
                  <span>{t.uploadBannerBtn}</span>
                  <input type="file" accept="image/*" onChange={handleChannelBannerUpload} className="hidden" />
                </label>
              </div>

              <div className="px-5 -mt-11 relative z-10 flex flex-col items-center">
                <div className="relative group">
                  <Avatar
                    profile={{ ...viewedChannel, avatar_url: cAvatar, name: cName || viewedChannel.name }}
                    size="lg"
                    borderClass={isLight ? 'border-[#f8fafc]' : 'border-[#14171e]'}
                  />
                  <label className="absolute inset-0 bg-black/55 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
                    <Camera size={20} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleChannelAvatarUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex items-center gap-3 mt-2">
                  <label
                    className={`text-xs ${
                      isLight ? 'text-slate-700 hover:text-slate-950' : 'text-gray-300 hover:text-white'
                    } cursor-pointer underline`}
                  >
                    {t.choosePhoto}
                    <input type="file" accept="image/*" onChange={handleChannelAvatarUpload} className="hidden" />
                  </label>
                  {cAvatar && (
                    <button
                      type="button"
                      onClick={() => setCAvatar('')}
                      className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1 underline"
                    >
                      <Trash2 size={12} /> {t.deletePhoto}
                    </button>
                  )}
                </div>
              </div>

              <div className="px-5 mt-5 space-y-4">
                <div>
                  <label className={`block text-xs ${textSecondary} mb-2`}>{t.bannerLabel}</label>
                  <div className="grid grid-cols-6 gap-2">
                    {SYSTEM_BANNERS.map((b) => {
                      const isSelected = cBanner === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setCBanner(b.id)}
                          title={lang === 'ru' ? b.labelRu : b.labelEn}
                          style={{ background: b.style }}
                          className={`h-10 rounded-xl border transition relative flex items-center justify-center ${
                            isSelected
                              ? isLight
                                ? 'border-slate-900 ring-2 ring-slate-500/40 scale-105'
                                : 'border-white ring-2 ring-white/40 scale-105'
                              : 'border-black/20 hover:opacity-90'
                          }`}
                        >
                          {isSelected && <Check size={14} className="text-white drop-shadow" />}
                        </button>
                      );
                    })}

                    <label
                      title={t.uploadBannerBtn}
                      className={`h-10 rounded-xl border border-dashed flex items-center justify-center cursor-pointer transition ${
                        cBanner && !cBanner.startsWith('preset:')
                          ? isLight
                            ? 'border-slate-900 bg-slate-200 text-slate-900'
                            : 'border-white bg-white/10 text-white'
                          : isLight
                          ? 'border-slate-400 hover:border-slate-700 text-slate-600 bg-white'
                          : 'border-gray-600 hover:border-gray-400 text-gray-400 hover:text-white bg-[#1b1f29]'
                      }`}
                    >
                      <ImageIcon size={15} />
                      <input type="file" accept="image/*" onChange={handleChannelBannerUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.channelNameLabel}</label>
                  <input
                    type="text"
                    required
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.channelDescLabel}</label>
                  <textarea
                    rows={2}
                    placeholder={t.channelDescPlaceholder}
                    value={cDesc}
                    onChange={(e) => setCDesc(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2 text-sm ${textPrimary} focus:outline-none resize-none`}
                  />
                </div>

                <div className={`p-3.5 ${bgSubCard} border ${borderStrong} rounded-2xl flex items-center justify-between gap-3`}>
                  <div className="min-w-0">
                    <div className={`text-xs font-semibold ${textPrimary} flex items-center gap-1.5`}>
                      <Lock size={13} />
                      <span>{t.privateChannelToggle}</span>
                    </div>
                    <p className={`text-[11px] ${textSecondary} mt-1 leading-snug`}>
                      {cIsPrivate ? t.privateChannelHint : t.publicChannelHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCIsPrivate(!cIsPrivate)}
                    className={`w-11 h-6 rounded-full transition relative shrink-0 ${
                      cIsPrivate ? (isLight ? 'bg-slate-800' : 'bg-gray-300') : isLight ? 'bg-slate-300' : 'bg-gray-700'
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 rounded-full transition ${
                        cIsPrivate
                          ? isLight
                            ? 'left-6 bg-white'
                            : 'left-6 bg-black'
                          : 'left-1 bg-white'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={savingChannel}
                  className={`w-full font-semibold py-3 rounded-2xl transition shadow-md ${
                    isLight
                      ? 'bg-slate-800 hover:bg-slate-700 text-white'
                      : 'bg-gradient-to-r from-gray-200 to-gray-300 text-black hover:from-white hover:to-gray-200'
                  }`}
                >
                  {savingChannel ? t.saving : t.saveProfile}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ОТДЕЛЬНОЕ ОКНО: РЕДАКТИРОВАНИЕ ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ */}
      {showEditProfileModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div
            className={`${
              isLight ? 'bg-[#f8fafc] border-[#c3cbd8]' : 'bg-[#14171e] border-[#2c303c]'
            } border rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl`}
          >
            <div
              className={`sticky top-0 z-20 ${
                isLight ? 'bg-[#f8fafc]/95 border-[#d2d8e2]' : 'bg-[#14171e]/95 border-[#242834]'
              } backdrop-blur-xs px-5 py-4 border-b flex items-center justify-between`}
            >
              <button
                type="button"
                onClick={() => {
                  setShowEditProfileModal(false);
                  openUnifiedProfile(profile);
                }}
                className={`flex items-center gap-1.5 text-xs ${textSecondary} ${
                  isLight ? 'hover:text-slate-900' : 'hover:text-white'
                } transition`}
              >
                <ArrowLeft size={16} />
                <span>{t.cancelEdit}</span>
              </button>
              <h3 className={`font-bold text-sm ${textPrimary}`}>{t.editProfileTitle}</h3>
              <button
                type="button"
                onClick={() => setShowEditProfileModal(false)}
                className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="pb-6">
              <div className="relative h-32 w-full" style={getBannerStyle(pBanner)}>
                <label className="absolute right-3 bottom-3 px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 border border-white/15 text-xs text-gray-100 flex items-center gap-1.5 cursor-pointer transition backdrop-blur-xs">
                  <Camera size={13} />
                  <span>{t.uploadBannerBtn}</span>
                  <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                </label>
              </div>

              <div className="px-5 -mt-11 relative z-10 flex flex-col items-center">
                <div className="relative group">
                  <Avatar
                    profile={{ ...profile, avatar_url: pAvatar, display_name: pDisplayName || pUsername }}
                    size="lg"
                    borderClass={isLight ? 'border-[#f8fafc]' : 'border-[#14171e]'}
                  />
                  <label className="absolute inset-0 bg-black/55 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition">
                    <Camera size={20} className="text-white" />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex items-center gap-3 mt-2">
                  <label
                    className={`text-xs ${
                      isLight ? 'text-slate-700 hover:text-slate-950' : 'text-gray-300 hover:text-white'
                    } cursor-pointer underline`}
                  >
                    {t.choosePhoto}
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                  {pAvatar && (
                    <button
                      type="button"
                      onClick={() => setPAvatar('')}
                      className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1 underline"
                    >
                      <Trash2 size={12} /> {t.deletePhoto}
                    </button>
                  )}
                </div>
              </div>

              <div className="px-5 mt-5 space-y-4">
                <div>
                  <label className={`block text-xs ${textSecondary} mb-2`}>{t.bannerLabel}</label>
                  <div className="grid grid-cols-6 gap-2">
                    {SYSTEM_BANNERS.map((b) => {
                      const isSelected = pBanner === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setPBanner(b.id)}
                          title={lang === 'ru' ? b.labelRu : b.labelEn}
                          style={{ background: b.style }}
                          className={`h-10 rounded-xl border transition relative flex items-center justify-center ${
                            isSelected
                              ? isLight
                                ? 'border-slate-900 ring-2 ring-slate-500/40 scale-105'
                                : 'border-white ring-2 ring-white/40 scale-105'
                              : 'border-black/20 hover:opacity-90'
                          }`}
                        >
                          {isSelected && <Check size={14} className="text-white drop-shadow" />}
                        </button>
                      );
                    })}

                    <label
                      title={t.uploadBannerBtn}
                      className={`h-10 rounded-xl border border-dashed flex items-center justify-center cursor-pointer transition ${
                        pBanner && !pBanner.startsWith('preset:')
                          ? isLight
                            ? 'border-slate-900 bg-slate-200 text-slate-900'
                            : 'border-white bg-white/10 text-white'
                          : isLight
                          ? 'border-slate-400 hover:border-slate-700 text-slate-600 bg-white'
                          : 'border-gray-600 hover:border-gray-400 text-gray-400 hover:text-white bg-[#1b1f29]'
                      }`}
                    >
                      <ImageIcon size={15} />
                      <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.displayName}</label>
                  <input
                    type="text"
                    placeholder={t.displayNamePlaceholder}
                    value={pDisplayName}
                    onChange={(e) => setPDisplayName(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.usernameLabel}</label>
                  <input
                    type="text"
                    required
                    placeholder="chech_ya"
                    value={pUsername}
                    onChange={(e) => setPUsername(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.statusLabel}</label>
                  <input
                    type="text"
                    placeholder={t.statusPlaceholder}
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2 text-sm ${textPrimary} focus:outline-none mb-2`}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {STATUS_PRESETS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPStatus(st)}
                        className={`text-xs border px-2.5 py-1 rounded-lg transition ${
                          isLight
                            ? 'bg-white hover:bg-slate-100 border-[#c3cbd8] text-slate-700'
                            : 'bg-[#202531] hover:bg-[#2a3040] border-[#32384a] text-gray-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    {pStatus && (
                      <button
                        type="button"
                        onClick={() => setPStatus('')}
                        className={`text-xs border px-2.5 py-1 rounded-lg transition ${
                          isLight
                            ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600'
                            : 'bg-[#2a1d21] hover:bg-[#38242a] border-[#4a2e36] text-red-300'
                        }`}
                      >
                        {t.removeStatus}
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className={`block text-xs ${textSecondary} mb-1`}>{t.bioLabel}</label>
                  <textarea
                    rows={2}
                    placeholder={t.bioPlaceholder}
                    value={pBio}
                    onChange={(e) => setPBio(e.target.value)}
                    className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2 text-sm ${textPrimary} focus:outline-none resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className={`w-full font-semibold py-3 rounded-2xl transition shadow-md ${
                    isLight
                      ? 'bg-slate-800 hover:bg-slate-700 text-white'
                      : 'bg-gradient-to-r from-gray-200 to-gray-300 text-black hover:from-white hover:to-gray-200'
                  }`}
                >
                  {savingProfile ? t.saving : t.saveProfile}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ОТДЕЛЬНОЕ ОКНО: QR-КОД И ПРИГЛАСИТЕЛЬНАЯ ССЫЛКА */}
      {qrModalData && (
        <div
          onClick={() => setQrModalData(null)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`${bgModal} border ${borderStrong} rounded-3xl p-6 w-full max-w-xs text-center shadow-2xl relative`}
          >
            <button
              onClick={() => setQrModalData(null)}
              className={`absolute right-4 top-4 ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
            >
              <X size={18} />
            </button>

            <div className={`text-xs font-bold tracking-[0.2em] ${textSecondary} mb-1`}>QVEX</div>
            <h3 className={`font-bold text-base ${textPrimary} truncate`}>{qrModalData.title}</h3>
            <p className={`text-xs ${textSecondary} mb-4 truncate`}>{qrModalData.subtitle}</p>

            <div className={`${isLight ? 'bg-white border-[#d2d8e2]' : 'bg-[#0f1116] border-[#262b38]'} border p-3.5 rounded-2xl inline-block mb-4`}>
              <img src={qrImageUrl} alt="QVEX QR" className="w-48 h-48 rounded-xl" />
            </div>

            <div className={`text-[11px] ${textSecondary} break-all mb-3 px-2`}>
              {qrModalData.link}
            </div>

            <button
              type="button"
              onClick={handleCopyQrInviteLink}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                isLight
                  ? 'bg-slate-800 hover:bg-slate-700 text-white'
                  : 'bg-gradient-to-r from-gray-200 to-gray-300 text-black hover:from-white hover:to-gray-200'
              }`}
            >
              {copiedInvite ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copiedInvite ? t.copied : t.copyLink}</span>
            </button>
          </div>
        </div>
      )}

      {/* ВСТРОЕННЫЙ РЕДАКТОР ФОТО / ВИДЕО ПЕРЕД ОТПРАВКОЙ */}
      {showMediaEditor && selectedMediaPreview && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`${bgModal} border ${borderStrong} rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[92vh]`}>
            <div className={`px-5 py-3.5 border-b ${borderBase} flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <Sparkles size={16} className={textSecondary} />
                <h3 className={`font-bold text-sm ${textPrimary}`}>
                  {lang === 'ru' ? 'Редактор медиа' : 'Media Editor'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMediaEditor(false)}
                className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center min-h-[240px] max-h-[45vh] overflow-hidden p-3">
              {selectedMediaType === 'video' ? (
                <video
                  src={selectedMediaPreview}
                  controls
                  className="max-h-[40vh] max-w-full rounded-xl transition-all"
                  style={{
                    transform: `rotate(${editorRotation}deg) scaleX(${editorFlipX ? -1 : 1})`,
                    filter: getEditorFilterCss(),
                  }}
                />
              ) : (
                <img
                  src={selectedMediaPreview}
                  alt="edit preview"
                  className={`max-h-[40vh] max-w-full rounded-xl transition-all ${editorCropSquare ? 'aspect-square object-cover' : 'object-contain'}`}
                  style={{
                    transform: `rotate(${editorRotation}deg) scaleX(${editorFlipX ? -1 : 1})`,
                    filter: getEditorFilterCss(),
                  }}
                />
              )}
            </div>

            <div className="p-4 space-y-4 overflow-y-auto">
              {/* Поворот, отражение и обрезка 1:1 */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorRotation((r) => (r + 90) % 360)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition ${bgSubCard} ${borderStrong} ${textPrimary}`}
                >
                  <RotateCw size={14} /> {lang === 'ru' ? 'Повернуть' : 'Rotate'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorFlipX((f) => !f)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                    editorFlipX ? (isLight ? 'bg-slate-800 text-white border-slate-800' : 'bg-gray-200 text-black border-gray-200') : `${bgSubCard} ${borderStrong} ${textPrimary}`
                  }`}
                >
                  <FlipHorizontal size={14} /> {lang === 'ru' ? 'Отразить' : 'Flip'}
                </button>
                {selectedMediaType === 'image' && (
                  <button
                    type="button"
                    onClick={() => setEditorCropSquare((c) => !c)}
                    className={`flex-1 py-2 rounded-xl border text-xs font-medium transition ${
                      editorCropSquare ? (isLight ? 'bg-slate-800 text-white border-slate-800' : 'bg-gray-200 text-black border-gray-200') : `${bgSubCard} ${borderStrong} ${textPrimary}`
                    }`}
                  >
                    1:1
                  </button>
                )}
              </div>

              {/* Фильтры */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {([
                  { id: 'none', label: lang === 'ru' ? 'Ориг.' : 'Orig' },
                  { id: 'bw', label: lang === 'ru' ? 'Ч/Б' : 'B&W' },
                  { id: 'sepia', label: lang === 'ru' ? 'Сепия' : 'Sepia' },
                  { id: 'warm', label: lang === 'ru' ? 'Тёплый' : 'Warm' },
                  { id: 'vivid', label: lang === 'ru' ? 'Яркий' : 'Vivid' },
                  { id: 'cool', label: lang === 'ru' ? 'Холод' : 'Cool' },
                ] as const).map((flt) => (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setEditorFilter(flt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 border transition ${
                      editorFilter === flt.id
                        ? isLight ? 'bg-slate-800 text-white border-slate-800' : 'bg-gray-200 text-black border-gray-200'
                        : `${bgSubCard} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    {flt.label}
                  </button>
                ))}
              </div>

              {/* Яркость и контраст */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 text-xs">
                  <span className={`${textSecondary} w-20`}>{lang === 'ru' ? 'Яркость' : 'Brightness'}</span>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={editorBrightness}
                    onChange={(e) => setEditorBrightness(Number(e.target.value))}
                    className="flex-1 accent-sky-500"
                  />
                  <span className={`${textPrimary} w-9 text-right`}>{editorBrightness}%</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className={`${textSecondary} w-20`}>{lang === 'ru' ? 'Контраст' : 'Contrast'}</span>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={editorContrast}
                    onChange={(e) => setEditorContrast(Number(e.target.value))}
                    className="flex-1 accent-sky-500"
                  />
                  <span className={`${textPrimary} w-9 text-right`}>{editorContrast}%</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetMediaEditor}
                  className={`px-4 py-2.5 rounded-xl text-xs font-medium border ${bgSubCard} ${borderStrong} ${textSecondary}`}
                >
                  {lang === 'ru' ? 'Сброс' : 'Reset'}
                </button>
                <button
                  type="button"
                  onClick={applyMediaEditorChanges}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isLight ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-gradient-to-r from-gray-200 to-gray-300 text-black hover:from-white hover:to-gray-200'
                  }`}
                >
                  {lang === 'ru' ? 'Применить' : 'Apply'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛКА СОЗДАНИЯ ИСТОРИИ */}
      {showCreateStoryModal && (
        <div
          onClick={() => setShowCreateStoryModal(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handlePublishStory}
            className={`${bgModal} border ${borderStrong} rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h3 className={`font-bold text-base ${textPrimary}`}>
                {storyTargetRoom
                  ? lang === 'ru'
                    ? `История в «${storyTargetRoom.name}»`
                    : `Story in "${storyTargetRoom.name}"`
                  : lang === 'ru'
                  ? 'Новая история (24 ч)'
                  : 'New Story (24h)'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateStoryModal(false)}
                className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
              >
                <X size={18} />
              </button>
            </div>

            <input
              ref={storyFileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleStoryFileChange}
              className="hidden"
            />

            {storyPreview ? (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/14] max-h-80 mx-auto flex items-center justify-center border border-white/10">
                {storyMediaType === 'video' ? (
                  <video src={storyPreview} controls playsInline className="w-full h-full object-contain" />
                ) : (
                  <img src={storyPreview} alt="story preview" className="w-full h-full object-contain" />
                )}
                <button
                  type="button"
                  onClick={() => storyFileInputRef.current?.click()}
                  className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-black/70 text-white text-xs font-medium backdrop-blur-xs"
                >
                  {lang === 'ru' ? 'Заменить' : 'Change'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => storyFileInputRef.current?.click()}
                className={`w-full h-44 rounded-2xl border-2 border-dashed ${borderStrong} flex flex-col items-center justify-center gap-2 ${textSecondary} hover:opacity-85 transition`}
              >
                <ImageIcon size={28} />
                <span className="text-xs font-medium">
                  {lang === 'ru' ? 'Выбрать фото или видео' : 'Choose photo or video'}
                </span>
              </button>
            )}

            <input
              type="text"
              placeholder={lang === 'ru' ? 'Подпись к истории (необязательно)...' : 'Add a caption (optional)...'}
              value={storyCaption}
              onChange={(e) => setStoryCaption(e.target.value)}
              className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-3.5 py-2.5 text-sm ${textPrimary} focus:outline-none`}
            />

            <button
              type="submit"
              disabled={!storyFile || isUploadingStory}
              className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 ${
                isLight
                  ? 'bg-slate-800 hover:bg-slate-700 text-white'
                  : 'bg-gradient-to-r from-gray-200 to-gray-300 text-black hover:from-white hover:to-gray-200'
              }`}
            >
              {isUploadingStory && <Loader2 size={16} className="animate-spin" />}
              <span>
                {isUploadingStory
                  ? lang === 'ru'
                    ? 'Публикация...'
                    : 'Publishing...'
                  : lang === 'ru'
                  ? 'Опубликовать историю'
                  : 'Publish Story'}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* ПОЛНОЭКРАННЫЙ ПРОСМОТРЩИК ИСТОРИЙ (с автопереключением, закрепом и архивом) */}
      {activeStoryList && activeStoryList[activeStoryIndex] && (() => {
        const curStory = activeStoryList[activeStoryIndex];
        const canManageStory =
          curStory.user_id === session?.user?.id ||
          (curStory.room && curStory.room.owner_id === session?.user?.id);

        return (
          <div
            onClick={() => setActiveStoryList(null)}
            className="fixed inset-0 bg-black/95 flex items-center justify-center p-4 z-50"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm h-[85vh] max-h-[720px] bg-black rounded-3xl overflow-hidden flex flex-col border border-white/10 shadow-2xl"
            >
              {/* Полоски прогресса */}
              <div className="absolute top-3 left-3 right-3 flex gap-1 z-20">
                {activeStoryList.map((st, idx) => (
                  <div key={st.id} className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-75"
                      style={{
                        width:
                          idx < activeStoryIndex
                            ? '100%'
                            : idx === activeStoryIndex
                            ? `${storyProgress}%`
                            : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Шапка просмотрщика */}
              <div className="absolute top-6 left-4 right-4 flex items-center justify-between z-20">
                <div className="min-w-0">
                  <div className="text-white text-sm font-semibold truncate drop-shadow flex items-center gap-1.5">
                    <span>{activeStoryTitle}</span>
                    {curStory.is_pinned && <Pin size={12} className="text-sky-400 shrink-0" />}
                  </div>
                  <div className="text-white/70 text-[11px]">
                    {new Date(curStory.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {curStory.is_archived && (lang === 'ru' ? ' • В архиве' : ' • Archived')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {canManageStory && !curStory.is_archived && (
                    <button
                      type="button"
                      onClick={() => handleTogglePinStory(curStory)}
                      title={curStory.is_pinned ? (lang === 'ru' ? 'Открепить' : 'Unpin') : (lang === 'ru' ? 'Закрепить в профиле' : 'Pin to profile')}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                        curStory.is_pinned
                          ? 'bg-sky-500 text-white'
                          : 'bg-black/50 hover:bg-sky-500/80 text-white'
                      }`}
                    >
                      <Pin size={14} />
                    </button>
                  )}
                  {canManageStory && (
                    <button
                      type="button"
                      onClick={() => handleToggleArchiveStory(curStory)}
                      title={curStory.is_archived ? (lang === 'ru' ? 'Восстановить из архива' : 'Restore') : (lang === 'ru' ? 'В архив' : 'Archive')}
                      className="w-8 h-8 rounded-full bg-black/50 hover:bg-amber-500/80 text-white flex items-center justify-center transition"
                    >
                      {curStory.is_archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
                    </button>
                  )}
                  {canManageStory && (
                    <button
                      type="button"
                      onClick={() => handleDeleteStory(curStory.id)}
                      title={lang === 'ru' ? 'Удалить историю' : 'Delete story'}
                      className="w-8 h-8 rounded-full bg-black/50 hover:bg-red-500/80 text-white flex items-center justify-center transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveStoryList(null)}
                    className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Медиа */}
              <div className="flex-1 flex items-center justify-center bg-black relative">
                {curStory.media_type === 'video' ? (
                  <video
                    src={curStory.media_url}
                    controls
                    autoPlay
                    playsInline
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (v.duration > 0) {
                        setStoryProgress((v.currentTime / v.duration) * 100);
                      }
                    }}
                    onEnded={() => {
                      if (activeStoryIndex < activeStoryList.length - 1) {
                        setActiveStoryIndex((idx) => idx + 1);
                      } else {
                        setActiveStoryList(null);
                      }
                    }}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img src={curStory.media_url} alt="story" className="w-full h-full object-contain" />
                )}

                {activeStoryIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveStoryIndex((idx) => idx - 1)}
                    className="absolute left-0 top-16 bottom-16 w-1/4 z-10"
                    aria-label="Prev story"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (activeStoryIndex < activeStoryList.length - 1) {
                      setActiveStoryIndex((idx) => idx + 1);
                    } else {
                      setActiveStoryList(null);
                    }
                  }}
                  className="absolute right-0 top-16 bottom-16 w-1/4 z-10"
                  aria-label="Next story"
                />
              </div>

              {curStory.caption && (
                <div className="p-4 bg-gradient-to-t from-black via-black/85 to-transparent text-center">
                  <p className="text-white text-sm leading-relaxed break-words">{curStory.caption}</p>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ПОЛНОЭКРАННЫЙ ПРОСМОТР ФОТО ИЗ ЧАТА */}
      {lightboxImageUrl && (
        <div
          onClick={() => setLightboxImageUrl(null)}
          className="fixed inset-0 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <button
            onClick={() => setLightboxImageUrl(null)}
            className="absolute top-5 right-5 p-2 rounded-full bg-[#1a1d26]/90 text-gray-200 hover:text-white border border-[#343948]"
          >
            <X size={20} />
          </button>
          <img
            src={lightboxImageUrl}
            alt="fullscreen"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}

      {/* МОДАЛКА УСТАНОВКИ ПРИЛОЖЕНИЯ */}
      {showInstallModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`${bgModal} border ${borderStrong} rounded-2xl p-6 w-full max-w-md relative shadow-2xl`}>
            <button
              onClick={() => setShowInstallModal(false)}
              className={`absolute right-4 top-4 ${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <QvexLogo size={54} />
              <h3 className={`font-bold text-lg ${textPrimary} mt-3`}>{t.installModalTitle}</h3>
              <p className={`text-xs ${textSecondary} mt-1 leading-relaxed`}>{t.installModalDesc}</p>
            </div>

            {deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className={`w-full mb-4 font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 ${
                  isLight ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black hover:opacity-90'
                }`}
              >
                <Download size={16} /> {t.installNowBtn}
              </button>
            )}

            <div className="space-y-3 text-left">
              <div className={`p-3.5 ${bgSubCard} border ${borderStrong} rounded-xl`}>
                <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                  <Monitor size={16} className={textSecondary} /> {t.installPcTitle}
                </div>
                <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>{t.installPcSteps}</p>
              </div>

              <div className={`p-3.5 ${bgSubCard} border ${borderStrong} rounded-xl`}>
                <div className={`flex items-center gap-2 ${textPrimary} font-semibold text-sm`}>
                  <Smartphone size={16} className={textSecondary} /> {t.installPhoneTitle}
                </div>
                <p className={`text-xs ${textSecondary} mt-1.5 leading-relaxed`}>{t.installPhoneSteps}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ОКНО НАСТРОЕК */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`${bgModal} border ${borderStrong} rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl`}>
            <div className="flex items-center justify-between mb-5">
              <h3 className={`font-bold text-lg flex items-center gap-2 ${textPrimary}`}>
                <Settings size={18} className={textSecondary} /> {t.settingsTitle}
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}>
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className={`flex items-center gap-2 text-xs ${textSecondary} mb-2`}>
                  <Globe size={14} /> {t.langLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setLang('ru')}
                    className={`py-2.5 rounded-xl text-sm border transition ${
                      lang === 'ru'
                        ? isLight ? 'bg-slate-800 border-slate-800 text-white font-semibold' : 'bg-[#2a2f3d] border-gray-400 text-white font-semibold'
                        : `${bgInput} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    Русский
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`py-2.5 rounded-xl text-sm border transition ${
                      lang === 'en'
                        ? isLight ? 'bg-slate-800 border-slate-800 text-white font-semibold' : 'bg-[#2a2f3d] border-gray-400 text-white font-semibold'
                        : `${bgInput} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div>
                <label className={`flex items-center gap-2 text-xs ${textSecondary} mb-2`}>
                  <Palette size={14} /> {t.themeLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setTheme('graphite')}
                    className={`py-2.5 px-2 rounded-xl text-xs border transition ${
                      theme === 'graphite'
                        ? isLight ? 'bg-slate-800 border-slate-800 text-white font-semibold' : 'bg-[#2a2f3d] border-gray-400 text-white font-semibold'
                        : `${bgInput} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    {t.themeGraphite}
                  </button>
                  <button
                    onClick={() => setTheme('oled')}
                    className={`py-2.5 px-2 rounded-xl text-xs border transition ${
                      theme === 'oled'
                        ? isLight ? 'bg-slate-800 border-slate-800 text-white font-semibold' : 'bg-[#2a2f3d] border-gray-400 text-white font-semibold'
                        : `${bgInput} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    {t.themeOled}
                  </button>
                  <button
                    onClick={() => setTheme('light')}
                    className={`py-2.5 px-2 rounded-xl text-xs border transition ${
                      theme === 'light'
                        ? 'bg-slate-800 border-slate-800 text-white font-semibold'
                        : `${bgInput} ${borderStrong} ${textSecondary}`
                    }`}
                  >
                    {t.themeLight}
                  </button>
                </div>
              </div>

              <div>
                <label className={`flex items-center gap-2 text-xs ${textSecondary} mb-2`}>
                  <Type size={14} /> {t.fontSizeLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`py-2 rounded-xl text-xs border transition ${
                        fontSize === sz
                          ? isLight ? 'bg-slate-800 border-slate-800 text-white font-semibold' : 'bg-[#2a2f3d] border-gray-400 text-white font-semibold'
                          : `${bgInput} ${borderStrong} ${textSecondary}`
                      }`}
                    >
                      {sz === 'sm' ? t.fontSm : sz === 'md' ? t.fontMd : t.fontLg}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`flex items-center justify-between p-3.5 ${bgSubCard} border ${borderStrong} rounded-xl`}>
                <div className="flex items-center gap-2.5">
                  <Volume2 size={18} className={textSecondary} />
                  <div>
                    <div className={`text-sm font-medium ${textPrimary}`}>{t.soundLabel}</div>
                    <div className={`text-[11px] ${textMuted}`}>{t.soundDesc}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const nextVal = !soundEnabled;
                    setSoundEnabled(nextVal);
                    if (nextVal) playNotifySound();
                  }}
                  className={`w-11 h-6 rounded-full transition relative ${
                    soundEnabled ? (isLight ? 'bg-slate-800' : 'bg-gray-300') : isLight ? 'bg-slate-300' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full transition ${
                      soundEnabled ? (isLight ? 'left-6 bg-white' : 'left-6 bg-black') : 'left-1 bg-white'
                    }`}
                  />
                </button>
              </div>

              <div className={`flex items-center justify-between p-3.5 ${bgSubCard} border ${borderStrong} rounded-xl`}>
                <div className="flex items-center gap-2.5">
                  <SmartphoneNfc size={18} className={textSecondary} />
                  <div>
                    <div className={`text-sm font-medium ${textPrimary}`}>{t.vibrateLabel}</div>
                    <div className={`text-[11px] ${textMuted}`}>{t.vibrateDesc}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const nextVal = !vibrateEnabled;
                    setVibrateEnabled(nextVal);
                    if (nextVal) triggerVibration();
                  }}
                  className={`w-11 h-6 rounded-full transition relative ${
                    vibrateEnabled ? (isLight ? 'bg-slate-800' : 'bg-gray-300') : isLight ? 'bg-slate-300' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full transition ${
                      vibrateEnabled ? (isLight ? 'left-6 bg-white' : 'left-6 bg-black') : 'left-1 bg-white'
                    }`}
                  />
                </button>
              </div>

              <div className={`flex items-center justify-between gap-3 p-3.5 ${bgSubCard} border ${borderStrong} rounded-xl`}>
                <div className="flex items-center gap-2.5">
                  <Bell size={18} className={textSecondary} />
                  <div>
                    <div className={`text-sm font-medium ${textPrimary}`}>{t.pushLabel}</div>
                    <div className={`text-[11px] ${textMuted}`}>{t.pushDesc}</div>
                  </div>
                </div>
                {notifPermission === 'granted' ? (
                  <span className={`text-[11px] px-2.5 py-1 rounded-lg border shrink-0 ${
                    isLight ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-emerald-400 bg-emerald-950/50 border-emerald-800/50'
                  }`}>
                    {t.pushEnabled}
                  </span>
                ) : notifPermission === 'denied' ? (
                  <span className={`text-[11px] ${textMuted} shrink-0`}>{t.pushBlocked}</span>
                ) : (
                  <button
                    onClick={requestPushPermission}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg shrink-0 ${
                      isLight ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black'
                    }`}
                  >
                    {t.pushEnableBtn}
                  </button>
                )}
              </div>

              <div className={`pt-2 border-t ${borderBase} space-y-2`}>
                <button
                  onClick={() => { setShowSettingsModal(false); openUnifiedProfile(profile); }}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 ${bgSubCard} border ${borderStrong} rounded-xl text-sm ${textPrimary} transition`}
                >
                  <UserCog size={16} /> {t.editProfileShortcut}
                </button>
                <button
                  onClick={() => { setShowSettingsModal(false); supabase.auth.signOut(); }}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 border rounded-xl text-sm transition ${
                    isLight ? 'bg-red-50 hover:bg-red-100 border-red-200 text-red-600' : 'bg-[#261b1e] hover:bg-[#332226] border-[#422a30] text-red-300'
                  }`}
                >
                  <LogOut size={16} /> {t.logout}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛКА СОЗДАНИЯ КАНАЛА */}
      {showCreateChannel && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`${bgModal} border ${borderStrong} rounded-2xl p-6 w-full max-w-md shadow-2xl`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-bold text-lg ${textPrimary}`}>{t.newChannelTitle}</h3>
              <button onClick={() => setShowCreateChannel(false)} className={`${textSecondary} ${isLight ? 'hover:text-slate-900' : 'hover:text-white'}`}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div>
                <label className={`block text-xs ${textSecondary} mb-1`}>{t.channelNameLabel}</label>
                <input
                  type="text"
                  required
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-4 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                />
              </div>
              <div>
                <label className={`block text-xs ${textSecondary} mb-1`}>{t.channelDescLabel}</label>
                <textarea
                  rows={3}
                  placeholder={t.channelDescPlaceholder}
                  value={channelDesc}
                  onChange={(e) => setChannelDesc(e.target.value)}
                  className={`w-full ${bgInput} border ${borderStrong} rounded-xl px-4 py-2.5 text-sm ${textPrimary} focus:outline-none`}
                />
              </div>

              <div className={`p-3.5 ${bgSubCard} border ${borderStrong} rounded-2xl flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <div className={`text-xs font-semibold ${textPrimary} flex items-center gap-1.5`}>
                    <Lock size={13} />
                    <span>{t.privateChannelToggle}</span>
                  </div>
                  <p className={`text-[11px] ${textSecondary} mt-1 leading-snug`}>
                    {channelIsPrivate ? t.privateChannelHint : t.publicChannelHint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChannelIsPrivate(!channelIsPrivate)}
                  className={`w-11 h-6 rounded-full transition relative shrink-0 ${
                    channelIsPrivate ? (isLight ? 'bg-slate-800' : 'bg-gray-300') : isLight ? 'bg-slate-300' : 'bg-gray-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full transition ${
                      channelIsPrivate
                        ? isLight
                          ? 'left-6 bg-white'
                          : 'left-6 bg-black'
                        : 'left-1 bg-white'
                    }`}
                  />
                </button>
              </div>

              <button
                type="submit"
                className={`w-full font-semibold py-2.5 rounded-xl transition ${
                  isLight ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-gradient-to-r from-gray-200 to-gray-400 text-black'
                }`}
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
