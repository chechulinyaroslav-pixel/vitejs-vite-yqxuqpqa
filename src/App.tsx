import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import {
  MessageSquare, Radio, Search, Send, Plus, LogOut,
  CornerDownRight, Clock, Lock, X, Camera, Settings, Trash2,
  Globe, Palette, Volume2, Type, UserCog, Download, Smartphone, Monitor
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
    noChats: 'Пока нет диалогов. Введи никнейм друга в поиске выше, чтобы начать чат!',
    noChannels: 'Каналов пока нет. Создай первый канал в QVEX!',
    publicChannel: 'Публичный канал QVEX',
    communityChannel: 'Канал сообщества',
    channelBadge: 'Канал',
    welcomeTitle: 'Добро пожаловать в QVEX',
    welcomeDesc: 'Современный мессенджер без лишнего шума. Вот что здесь доступно:',
    featChatsTitle: 'Личные чаты',
    featChatsDesc: 'Мгновенная переписка с друзьями по @никнейму в реальном времени.',
    featChannelsTitle: 'Авторские каналы',
    featChannelsDesc: 'Создавай собственные ленты постов и читай каналы других авторов.',
    featCapsuleTitle: 'Капсулы времени',
    featCapsuleDesc: 'Запечатай сообщение на 1 или 60 минут — оно откроется строго по таймеру.',
    featThreadsTitle: 'Ветки обсуждений',
    featThreadsDesc: 'Отвечай на конкретные сообщения в чатах и каналах, не теряя нить диалога.',
    welcomeHint: 'Выбери диалог слева или введи никнейм друга в поиске, чтобы начать общение.',
    capsuleOpensAt: 'Капсула времени откроется в',
    thread: 'Ветка',
    threadTo: 'Ветка к:',
    capsuleFor: 'Капсула на',
    min: 'мин.',
    postPlaceholder: 'Написать пост в канал...',
    msgPlaceholder: 'Сообщение в QVEX...',
    onlyOwnerPost: 'Только владелец канала может публиковать посты',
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
    fontSizeLabel: 'Размер текста сообщений',
    fontSm: 'Мелкий',
    fontMd: 'Обычный',
    fontLg: 'Крупный',
    soundLabel: 'Звук новых сообщений',
    soundDesc: 'Короткий сигнал при получении сообщения',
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
    noChats: 'No chats yet. Search for a friend by username above to start messaging!',
    noChannels: 'No channels yet. Create the first channel on QVEX!',
    publicChannel: 'Public QVEX channel',
    communityChannel: 'Community channel',
    channelBadge: 'Channel',
    welcomeTitle: 'Welcome to QVEX',
    welcomeDesc: 'Modern messenger without unnecessary noise. Here is what you can do:',
    featChatsTitle: 'Direct Chats',
    featChatsDesc: 'Instant real-time messaging with friends using their @username.',
    featChannelsTitle: 'Creator Channels',
    featChannelsDesc: 'Launch your own post feeds and follow channels from other creators.',
    featCapsuleTitle: 'Time Capsules',
    featCapsuleDesc: 'Seal a message for 1 or 60 minutes — it unlocks strictly on timer.',
    featThreadsTitle: 'Discussion Threads',
    featThreadsDesc: 'Reply to specific messages in chats and channels without losing context.',
    welcomeHint: 'Select a chat on the left or search for a friend to start talking.',
    capsuleOpensAt: 'Time capsule unlocks at',
    thread: 'Thread',
    threadTo: 'Thread to:',
    capsuleFor: 'Capsule for',
    min: 'min.',
    postPlaceholder: 'Write a channel post...',
    msgPlaceholder: 'Message in QVEX...',
    onlyOwnerPost: 'Only the channel owner can publish posts',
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
    fontSizeLabel: 'Message Text Size',
    fontSm: 'Small',
    fontMd: 'Medium',
    fontLg: 'Large',
    soundLabel: 'Notification Sound',
    soundDesc: 'Play a subtle chime on incoming messages',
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

// Компонент аватарки пользователя
const Avatar = ({ profile, size = 'md' }: { profile: any; size?: 'sm' | 'md' | 'lg' }) => {
  const dims = size === 'sm' ? 'w-9 h-9 text-xs' : size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm';
  const letter = (profile?.display_name || profile?.username || 'Q')[0]?.toUpperCase();

  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt="avatar"
        className={`${dims} rounded-full object-cover border border-gray-600 shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br from-gray-600 to-gray-900 border border-gray-600 flex items-center justify-center font-bold text-gray-200 shrink-0`}
    >
      {letter}
    </div>
  );
};

const STATUS_PRESETS = ['🟢 В сети', '🎮 В игре', '🎧 Слушаю музыку', '💻 Занят', '🌙 Не беспокоить'];

// Простой синтезатор звука уведомления без внешних файлов
const playNotifySound = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Игнорируем, если браузер заблокировал автозвук
  }
};

// Проверка, запущено ли приложение как уже установленное PWA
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

  // Состояние установки PWA (ПК / Android / iOS)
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
      // Если браузер сам предлагает установку, значит приложение ещё не установлено в этом браузере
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

  // Базовые настройки приложения (сохраняются в localStorage)
  const [lang, setLang] = useState<'ru' | 'en'>(() => (localStorage.getItem('qvex_lang') as 'ru' | 'en') || 'ru');
  const [theme, setTheme] = useState<'graphite' | 'oled'>(() => (localStorage.getItem('qvex_theme') as 'graphite' | 'oled') || 'graphite');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>(() => (localStorage.getItem('qvex_font') as 'sm' | 'md' | 'lg') || 'md');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => localStorage.getItem('qvex_sound') !== 'false');

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem('qvex_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('qvex_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('qvex_font', fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('qvex_sound', String(soundEnabled));
  }, [soundEnabled]);

  // Модальные окна
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [viewedProfile, setViewedProfile] = useState<any>(null);

  // Поля формы профиля
  const [pUsername, setPUsername] = useState('');
  const [pDisplayName, setPDisplayName] = useState('');
  const [pBio, setPBio] = useState('');
  const [pStatus, setPStatus] = useState('');
  const [pAvatar, setPAvatar] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Авторизация
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Чаты и каналы
  const [tab, setTab] = useState<'chats' | 'channels'>('chats');
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoom, setActiveRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Поиск и создание канала
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');

  // Ветки и капсула времени
  const [replyTo, setReplyTo] = useState<any>(null);
  const [capsuleMinutes, setCapsuleMinutes] = useState<number>(0);
  const [now, setNow] = useState(new Date());

  const messagesEndRef = useRef<HTMLDivElement>(null);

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
      if (session) fetchProfile(session.user.id, session.user.email);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id, session.user.email);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Открыть окно редактирования своего профиля
  const openMyProfile = () => {
    setPUsername(profile?.username || '');
    setPDisplayName(profile?.display_name || '');
    setPBio(profile?.bio || '');
    setPStatus(profile?.custom_status || '');
    setPAvatar(profile?.avatar_url || '');
    setShowProfileModal(true);
  };

  // Сжатие и загрузка аватарки с устройства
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

  // Сохранение профиля в базу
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

  const loadRooms = async () => {
    if (!session) return;
    if (tab === 'channels') {
      const { data } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_channel', true)
        .order('created_at', { ascending: false });
      setRooms(data || []);
    } else {
      const { data: memberRooms } = await supabase
        .from('room_members')
        .select('room_id, rooms(*)')
        .eq('user_id', session.user.id);

      const list: any[] = [];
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
            list.push({ ...r, peer });
          }
        }
      }
      setRooms(list);
    }
  };

  useEffect(() => {
    loadRooms();
  }, [session, tab]);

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
      setActiveRoom(existing);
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
      const roomObj = { ...newRoom, peer };
      setRooms((prev) => [roomObj, ...prev]);
      setActiveRoom(roomObj);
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
      setActiveRoom(newRoom);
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
      setMessages(data || []);
    };

    fetchMessages();

    const channel = supabase
      .channel(`room-${activeRoom.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoom.id}` },
        async (payload) => {
          if (payload.new.sender_id !== session?.user?.id && soundEnabled) {
            playNotifySound();
          }
          const { data: senderData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', payload.new.sender_id)
            .single();
          setMessages((prev) => [...prev, { ...payload.new, sender: senderData }]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeRoom, soundEnabled]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoom) return;

    const unlockAt =
      capsuleMinutes > 0 ? new Date(Date.now() + capsuleMinutes * 60 * 1000).toISOString() : null;

    await supabase.from('messages').insert({
      room_id: activeRoom.id,
      sender_id: session.user.id,
      content: newMessage.trim(),
      reply_to_id: replyTo?.id || null,
      unlock_at: unlockAt,
    });

    setNewMessage('');
    setReplyTo(null);
    setCapsuleMinutes(0);
  };

  // Цвета в зависимости от выбранной темы
  const bgMain = theme === 'oled' ? 'bg-black' : 'bg-[#0e0f12]';
  const bgSidebar = theme === 'oled' ? 'bg-[#07080a]' : 'bg-[#13151a]';
  const bgCard = theme === 'oled' ? 'bg-[#0d0f12]' : 'bg-[#14171e]';
  const msgFontClass = fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm';

  // ЭКРАН ВХОДА / РЕГИСТРАЦИИ
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0c0e] p-4">
        <div className="w-full max-w-md bg-[#14161b] border border-[#262932] rounded-2xl p-8 shadow-2xl relative">
          {/* Переключатель языка прямо на экране входа */}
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
            <Avatar profile={profile} size="md" />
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
            onClick={() => { setTab('chats'); setActiveRoom(null); }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition ${
              tab === 'chats' ? 'bg-[#232731] text-white shadow' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <MessageSquare size={15} /> {t.chats}
          </button>
          <button
            onClick={() => { setTab('channels'); setActiveRoom(null); }}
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
                    <Avatar profile={u} size="sm" />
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
            <div className="text-center text-xs text-gray-500 mt-10 px-4">
              {tab === 'chats' ? t.noChats : t.noChannels}
            </div>
          )}
          {rooms.map((r) => {
            const title = r.is_channel ? r.name : r.peer?.display_name || `@${r.peer?.username || 'User'}`;
            const isSelected = activeRoom?.id === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setActiveRoom(r)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                  isSelected ? 'bg-[#232731] border border-[#343946]' : 'hover:bg-[#1a1d24]'
                }`}
              >
                {r.is_channel ? (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-gray-600 flex items-center justify-center font-bold text-sm text-gray-200 shrink-0">
                    {r.name?.[0]?.toUpperCase()}
                  </div>
                ) : (
                  <Avatar profile={r.peer} size="md" />
                )}
                <div className="overflow-hidden">
                  <div className="font-medium text-sm truncate">{title}</div>
                  <div className="text-xs text-gray-400 truncate">
                    {r.is_channel ? r.description || t.publicChannel : r.peer?.custom_status || `@${r.peer?.username}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Кнопка скачивания приложения (скрывается после установки и внутри PWA) */}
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
              <div className="flex justify-center">
                <QvexLogo size={72} />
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
                  <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                    <Clock size={16} />
                    {t.featCapsuleTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featCapsuleDesc}
                  </p>
                </div>

                <div className={`${bgCard} border border-[#252934] rounded-2xl p-4`}>
                  <div className="flex items-center gap-2 text-gray-100 font-semibold text-sm">
                    <CornerDownRight size={16} className="text-gray-300" />
                    {t.featThreadsTitle}
                  </div>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    {t.featThreadsDesc}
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
                  onClick={() => setActiveRoom(null)}
                  className="md:hidden text-gray-400 hover:text-white pr-2"
                >
                  ←
                </button>
                <div
                  onClick={() => !activeRoom.is_channel && activeRoom.peer && setViewedProfile(activeRoom.peer)}
                  className={`flex items-center gap-3 ${!activeRoom.is_channel ? 'cursor-pointer hover:opacity-85' : ''}`}
                >
                  {!activeRoom.is_channel && <Avatar profile={activeRoom.peer} size="sm" />}
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-2">
                      {activeRoom.is_channel ? activeRoom.name : activeRoom.peer?.display_name || `@${activeRoom.peer?.username}`}
                      {activeRoom.is_channel && (
                        <span className="text-[10px] uppercase tracking-wider bg-[#262a34] text-gray-300 px-2 py-0.5 rounded">
                          {t.channelBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400">
                      {activeRoom.is_channel
                        ? activeRoom.description || t.communityChannel
                        : activeRoom.peer?.custom_status || `@${activeRoom.peer?.username}`}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Сообщения */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m) => {
                const isMine = m.sender_id === session.user.id;
                const isLocked = m.unlock_at && new Date(m.unlock_at) > now;
                const parentMsg = m.reply_to_id ? messages.find((x) => x.id === m.reply_to_id) : null;

                return (
                  <div key={m.id} className={`flex flex-col ${isMine && !activeRoom.is_channel ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[80%] md:max-w-[65%] rounded-2xl px-4 py-2.5 border ${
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
                          {parentMsg.content.slice(0, 60)}
                        </div>
                      )}

                      {isLocked ? (
                        <div className="flex items-center gap-2 text-amber-300/90 text-sm py-1">
                          <Lock size={15} />
                          <span>
                            {t.capsuleOpensAt}{' '}
                            {new Date(m.unlock_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ) : (
                        <div className={`${msgFontClass} whitespace-pre-wrap break-words`}>{m.content}</div>
                      )}

                      <div className="flex items-center justify-between gap-4 mt-1.5 text-[10px] text-gray-400">
                        <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {!isLocked && (
                          <button
                            onClick={() => setReplyTo(m)}
                            className="hover:text-white flex items-center gap-1"
                          >
                            <CornerDownRight size={11} /> {t.thread}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Ввод сообщения */}
            {canPost ? (
              <div className={`p-3 ${bgSidebar} border-t border-[#23262f]`}>
                {(replyTo || capsuleMinutes > 0) && (
                  <div className="flex items-center justify-between bg-[#1b1e26] px-3 py-1.5 rounded-lg mb-2 text-xs text-gray-300">
                    <div className="flex items-center gap-3">
                      {replyTo && (
                        <span className="flex items-center gap-1">
                          <CornerDownRight size={13} className="text-gray-400" />
                          {t.threadTo} «{replyTo.content.slice(0, 30)}...»
                        </span>
                      )}
                      {capsuleMinutes > 0 && (
                        <span className="flex items-center gap-1 text-amber-300">
                          <Clock size={13} /> {t.capsuleFor} {capsuleMinutes} {t.min}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => { setReplyTo(null); setCapsuleMinutes(0); }}
                      className="text-gray-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <form onSubmit={sendMessage} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCapsuleMinutes(capsuleMinutes === 0 ? 1 : capsuleMinutes === 1 ? 60 : 0)}
                    className={`p-2.5 rounded-xl border transition ${
                      capsuleMinutes > 0
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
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

            {/* Быстрый переход к профилю */}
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

            {/* 1. Язык интерфейса */}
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

            {/* 2. Тема оформления */}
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

            {/* 3. Размер шрифта сообщений */}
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

            {/* 4. Звук уведомлений */}
            <div className="flex items-center justify-between p-3 bg-[#1e212b] border border-[#313644] rounded-xl">
              <div className="flex items-center gap-3">
                <Volume2 size={18} className="text-gray-300" />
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
                className={`w-11 h-6 rounded-full transition relative ${
                  soundEnabled ? 'bg-emerald-500' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                    soundEnabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО: НАСТРОЙКА СВОЕГО ПРОФИЛЯ */}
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
              {/* Аватарка */}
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
              <Avatar profile={viewedProfile} size="lg" />
            </div>
            <h3 className="font-bold text-lg">{viewedProfile.display_name || viewedProfile.username}</h3>
            <p className="text-xs text-gray-400">@{viewedProfile.username}</p>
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
