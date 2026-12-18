import { supabase } from './supabase';

export type AiMode = 'chat' | 'summarize' | 'reply_draft' | 'extract_memory';

export interface AiThread {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thread_id?: string | null;
  created_at: string;
}

export interface AiMemoryItem {
  id: string;
  content: string;
  created_at: string;
}

export async function askQvexAi(params: {
  mode?: AiMode;
  prompt: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  memory?: string[];
  lang?: 'ru' | 'en';
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke('qvex-ai', {
    body: {
      mode: params.mode || 'chat',
      prompt: params.prompt,
      history: params.history || [],
      memory: params.memory || [],
      lang: params.lang || 'ru',
    },
  });

  if (error) {
    throw new Error(error.message || 'AI request failed');
  }
  return data?.reply || '';
}

// --- Вкладки диалогов ---

export async function loadAiThreads(userId: string): Promise<AiThread[]> {
  const { data, error } = await supabase
    .from('ai_threads')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Ошибка загрузки вкладок ИИ:', error);
    return [];
  }
  return data || [];
}

export async function createAiThread(userId: string, title = 'Новый диалог'): Promise<AiThread | null> {
  const { data, error } = await supabase
    .from('ai_threads')
    .insert({ user_id: userId, title })
    .select()
    .single();

  if (error) {
    console.error('Ошибка создания вкладки ИИ:', error);
    return null;
  }
  return data;
}

export async function updateAiThreadTitle(threadId: string, title: string): Promise<void> {
  await supabase
    .from('ai_threads')
    .update({ title: title.slice(0, 48), updated_at: new Date().toISOString() })
    .eq('id', threadId);
}

export async function touchAiThread(threadId: string): Promise<void> {
  await supabase
    .from('ai_threads')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', threadId);
}

export async function deleteAiThread(threadId: string): Promise<void> {
  await supabase.from('ai_threads').delete().eq('id', threadId);
}

export async function clearAiThreadMessages(threadId: string): Promise<void> {
  await supabase.from('ai_messages').delete().eq('thread_id', threadId);
}

// --- Сообщения конкретной вкладки ---

export async function loadAiHistory(userId: string, threadId?: string | null): Promise<AiChatMessage[]> {
  let query = supabase
    .from('ai_messages')
    .select('id, role, content, thread_id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(100);

  if (threadId) {
    query = query.eq('thread_id', threadId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Ошибка загрузки истории ИИ:', error);
    return [];
  }
  return (data || []) as AiChatMessage[];
}

export async function saveAiMessage(
  userId: string,
  role: 'user' | 'assistant',
  content: string,
  threadId?: string | null
): Promise<AiChatMessage | null> {
  const { data, error } = await supabase
    .from('ai_messages')
    .insert({ user_id: userId, role, content, thread_id: threadId || null })
    .select('id, role, content, thread_id, created_at')
    .single();

  if (error) {
    console.error('Ошибка сохранения сообщения ИИ:', error);
    return null;
  }
  if (threadId) {
    touchAiThread(threadId);
  }
  return data as AiChatMessage;
}

// --- Долгосрочная память Векса ---

export async function loadAiMemory(userId: string): Promise<AiMemoryItem[]> {
  const { data, error } = await supabase
    .from('ai_memory')
    .select('id, content, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(40);

  if (error) {
    console.error('Ошибка загрузки памяти ИИ:', error);
    return [];
  }
  return data || [];
}

export async function addAiMemory(userId: string, content: string): Promise<AiMemoryItem | null> {
  const clean = content.trim();
  if (!clean || clean === 'NONE') return null;

  const { data, error } = await supabase
    .from('ai_memory')
    .insert({ user_id: userId, content: clean })
    .select('id, content, created_at')
    .single();

  if (error) return null;
  return data;
}

export async function clearAiMemory(userId: string): Promise<void> {
  await supabase.from('ai_memory').delete().eq('user_id', userId);
}
