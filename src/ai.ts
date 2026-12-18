import { supabase } from './supabase';

export type AiMode = 'chat' | 'summarize' | 'reply_draft';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export async function askQvexAi(params: {
  mode: AiMode;
  prompt: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  lang?: 'ru' | 'en';
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke('qvex-ai', {
    body: params,
  });

  if (error) {
    throw new Error(error.message || 'Ошибка обращения к ИИ');
  }
  if (data?.error) {
    throw new Error(String(data.error));
  }

  return (data?.reply as string) || '';
}

export async function loadAiHistory(userId: string): Promise<AiChatMessage[]> {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('id, role, content, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(100);

  if (error) {
    console.error('Ошибка загрузки истории ИИ:', error);
    return [];
  }
  return (data as AiChatMessage[]) || [];
}

export async function saveAiMessage(
  userId: string,
  role: 'user' | 'assistant',
  content: string
): Promise<AiChatMessage | null> {
  const { data, error } = await supabase
    .from('ai_messages')
    .insert({ user_id: userId, role, content })
    .select('id, role, content, created_at')
    .single();

  if (error) {
    console.error('Ошибка сохранения сообщения ИИ:', error);
    return null;
  }
  return data as AiChatMessage;
}
