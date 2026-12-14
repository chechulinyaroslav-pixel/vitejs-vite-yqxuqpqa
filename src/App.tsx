import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import {
  MessageSquare, Radio, Search, Send, Plus, LogOut,
  CornerDownRight, Clock, Lock, User, X, Edit2, Check
} from 'lucide-react';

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

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  // Редактирование никнейма в шапке
  const [editingNick, setEditingNick] = useState(false);
  const [newNickInput, setNewNickInput] = useState('');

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

  // Поиск и модальные окна
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');

  // Уникальные фишки: Ветки и Капсула времени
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
        .upsert({ id: userId, username: autoNick })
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

  const handleSaveNick = async () => {
    const clean = newNickInput.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!clean || !session) return;
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: session.user.id, username: clean })
      .select()
      .single();
    if (!error && data) {
      setProfile(data);
      setEditingNick(false);
    } else if (error) {
      alert('Этот никнейм уже занят или недопустим');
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
        if (data.user) {
          await fetchProfile(data.user.id, email);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          await fetchProfile(data.user.id, email);
        }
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
        .ilike('username', `%${searchQuery.trim()}%`)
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
        .select('*, sender:profiles(username)')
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
          const { data: senderData } = await supabase
            .from('profiles')
            .select('username')
            .eq('id', payload.new.sender_id)
            .single();
          setMessages((prev) => [...prev, { ...payload.new, sender: senderData }]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeRoom]);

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

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0c0e] p-4">
        <div className="w-full max-w-md bg-[#14161b] border border-[#262932] rounded-2xl p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-6">
            <QvexLogo size={64} />
            <h1 className="text-2xl font-bold tracking-[0.2em] text-gray-100 mt-4">QVEX</h1>
            <p className="text-sm text-gray-400 mt-1">Мессенджер нового поколения</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Никнейм</label>
                <input
                  type="text"
                  required
                  placeholder="например: chech_ya"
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
              <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">Пароль</label>
              <input
                type="password"
                required
                placeholder="Минимум 6 символов"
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
              {loading ? 'Загрузка...' : isRegister ? 'Создать аккаунт QVEX' : 'Войти в QVEX'}
            </button>
          </form>

          <button
            onClick={() => setIsRegister(!isRegister)}
            className="w-full text-center text-sm text-gray-400 hover:text-gray-200 mt-5"
          >
            {isRegister ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
          </button>
        </div>
      </div>
    );
  }

  const canPost = !activeRoom?.is_channel || activeRoom?.owner_id === session.user.id;

  return (
    <div className="h-screen flex bg-[#0e0f12] text-gray-100 overflow-hidden">
      {/* ЛЕВАЯ ПАНЕЛЬ */}
      <div className={`${activeRoom ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col bg-[#13151a] border-r border-[#23262f]`}>
        <div className="p-4 border-b border-[#23262f] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <QvexLogo size={36} />
            <div>
              <div className="font-bold tracking-widest text-sm">QVEX</div>
              {editingNick ? (
                <div className="flex items-center gap-1 mt-0.5">
                  <input
                    type="text"
                    value={newNickInput}
                    onChange={(e) => setNewNickInput(e.target.value)}
                    placeholder="новый_ник"
                    className="bg-[#1e2129] border border-[#363b48] rounded px-1.5 py-0.5 text-xs w-28 focus:outline-none"
                  />
                  <button onClick={handleSaveNick} className="text-emerald-400 hover:text-emerald-300">
                    <Check size={14} />
                  </button>
                  <button onClick={() => setEditingNick(false)} className="text-gray-400 hover:text-white">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setNewNickInput(profile?.username || '');
                    setEditingNick(true);
                  }}
                  className="text-xs text-gray-400 hover:text-gray-200 flex items-center gap-1"
                  title="Изменить никнейм"
                >
                  <span>@{profile?.username || 'загрузка...'}</span>
                  <Edit2 size={10} />
                </button>
              )}
            </div>
          </div>
          <button
            onClick={() => supabase.auth.signOut()}
            title="Выйти"
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-[#1e2129]"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Переключатель: Личные / Каналы */}
        <div className="grid grid-cols-2 gap-1 p-2 bg-[#0e0f12] m-3 rounded-xl border border-[#23262f]">
          <button
            onClick={() => { setTab('chats'); setActiveRoom(null); }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition ${
              tab === 'chats' ? 'bg-[#232731] text-white shadow' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <MessageSquare size={15} /> Личные
          </button>
          <button
            onClick={() => { setTab('channels'); setActiveRoom(null); }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-medium rounded-lg transition ${
              tab === 'channels' ? 'bg-[#232731] text-white shadow' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Radio size={15} /> Каналы
          </button>
        </div>

        {/* Поиск или создание канала */}
        {tab === 'chats' ? (
          <div className="px-3 mb-2 relative">
            <div className="flex items-center bg-[#1b1e25] border border-[#2a2e39] rounded-xl px-3 py-2">
              <Search size={16} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Найти друга по нику..."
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
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#2a2e39] flex items-center gap-2"
                  >
                    <User size={15} className="text-gray-400" />
                    <span>@{u.username}</span>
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
              <Plus size={16} /> Создать канал
            </button>
          </div>
        )}

        {/* Список диалогов / каналов */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          {rooms.length === 0 && (
            <div className="text-center text-xs text-gray-500 mt-10 px-4">
              {tab === 'chats'
                ? 'Пока нет диалогов. Введи никнейм друга в поиске выше, чтобы начать чат!'
                : 'Каналов пока нет. Создай первый канал в QVEX!'}
            </div>
          )}
          {rooms.map((r) => {
            const title = r.is_channel ? r.name : `@${r.peer?.username || 'Собеседник'}`;
            const isSelected = activeRoom?.id === r.id;
            return (
              <button
                key={r.id}
                onClick={() => setActiveRoom(r)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${
                  isSelected ? 'bg-[#232731] border border-[#343946]' : 'hover:bg-[#1a1d24]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-gray-600 flex items-center justify-center font-bold text-sm text-gray-200 shrink-0">
                  {title.replace('@', '')[0]?.toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="font-medium text-sm truncate">{title}</div>
                  <div className="text-xs text-gray-400 truncate">
                    {r.is_channel ? r.description || 'Публичный канал QVEX' : 'Личный чат'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ПРАВАЯ ПАНЕЛЬ */}
      <div className={`${!activeRoom ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-[#0e0f12]`}>
        {!activeRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-6 text-center">
            <QvexLogo size={72} />
            <h2 className="text-lg font-semibold text-gray-300 mt-4">Добро пожаловать в QVEX</h2>
            <p className="text-sm max-w-sm mt-1">
              Выбери чат слева или найди друга по никнейму. Используй ветки ответов и капсулы времени прямо в переписке.
            </p>
          </div>
        ) : (
          <>
            <div className="h-16 px-4 border-b border-[#23262f] bg-[#13151a] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveRoom(null)}
                  className="md:hidden text-gray-400 hover:text-white pr-2"
                >
                  ←
                </button>
                <div>
                  <div className="font-semibold text-sm flex items-center gap-2">
                    {activeRoom.is_channel ? activeRoom.name : `@${activeRoom.peer?.username}`}
                    {activeRoom.is_channel && (
                      <span className="text-[10px] uppercase tracking-wider bg-[#262a34] text-gray-300 px-2 py-0.5 rounded">
                        Канал
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400">
                    {activeRoom.is_channel ? activeRoom.description || 'Канал сообщества' : 'В сети • Защищено QVEX'}
                  </div>
                </div>
              </div>
            </div>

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
                            Капсула времени откроется в{' '}
                            {new Date(m.unlock_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ) : (
                        <div className="text-sm whitespace-pre-wrap break-words">{m.content}</div>
                      )}

                      <div className="flex items-center justify-between gap-4 mt-1.5 text-[10px] text-gray-400">
                        <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {!isLocked && (
                          <button
                            onClick={() => setReplyTo(m)}
                            className="hover:text-white flex items-center gap-1"
                            title="Ответить в ветку"
                          >
                            <CornerDownRight size={11} /> Ветка
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {canPost ? (
              <div className="p-3 bg-[#13151a] border-t border-[#23262f]">
                {(replyTo || capsuleMinutes > 0) && (
                  <div className="flex items-center justify-between bg-[#1b1e26] px-3 py-1.5 rounded-lg mb-2 text-xs text-gray-300">
                    <div className="flex items-center gap-3">
                      {replyTo && (
                        <span className="flex items-center gap-1">
                          <CornerDownRight size={13} className="text-gray-400" />
                          Ветка к: «{replyTo.content.slice(0, 30)}...»
                        </span>
                      )}
                      {capsuleMinutes > 0 && (
                        <span className="flex items-center gap-1 text-amber-300">
                          <Clock size={13} /> Капсула на {capsuleMinutes} мин.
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
                    title="Капсула времени (сообщение с отложенным открытием)"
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
                    placeholder={activeRoom.is_channel ? 'Написать пост в канал...' : 'Сообщение в QVEX...'}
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
              <div className="p-3 bg-[#13151a] border-t border-[#23262f] text-center text-xs text-gray-500">
                Только владелец канала может публиковать посты
              </div>
            )}
          </>
        )}
      </div>

      {/* МОДАЛЬНОЕ ОКНО СОЗДАНИЯ КАНАЛА */}
      {showCreateChannel && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-[#161920] border border-[#2c303c] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg">Новый канал в QVEX</h3>
              <button onClick={() => setShowCreateChannel(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateChannel} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Название канала</label>
                <input
                  type="text"
                  required
                  placeholder="Например: QVEX News"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Описание</label>
                <input
                  type="text"
                  placeholder="О чем этот канал?"
                  value={channelDesc}
                  onChange={(e) => setChannelDesc(e.target.value)}
                  className="w-full bg-[#1e212b] border border-[#313644] rounded-xl px-3 py-2.5 text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gray-200 text-black font-semibold py-2.5 rounded-xl hover:bg-white transition"
              >
                Создать канал
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}