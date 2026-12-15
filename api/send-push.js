import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!publicKey || !privateKey || !supabaseUrl || !serviceRoleKey) {
      return res.status(500).json({ error: 'Missing environment variables' });
    }

    webpush.setVapidDetails('mailto:admin@qvex.app', publicKey, privateKey);

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const payloadBody = req.body || {};
    const record = payloadBody.record || payloadBody;

    if (!record?.room_id || !record?.sender_id) {
      return res.status(200).json({ ok: true, skipped: 'No message record' });
    }

    // Не шлём мгновенный push для отложенных сообщений из будущего
    if (
      typeof record.content === 'string' &&
      record.content.startsWith('__SCHED__') &&
      record.unlock_at &&
      new Date(record.unlock_at) > new Date()
    ) {
      return res.status(200).json({ ok: true, skipped: 'Scheduled for future' });
    }

    // Находим получателей в комнате (кроме отправителя)
    const { data: members } = await supabase
      .from('room_members')
      .select('user_id')
      .eq('room_id', record.room_id)
      .neq('user_id', record.sender_id);

    const recipientIds = (members || []).map((m) => m.user_id);
    if (recipientIds.length === 0) {
      return res.status(200).json({ ok: true, sent: 0 });
    }

    // Берём подписки этих пользователей
    const { data: subs } = await supabase
      .from('push_subscriptions')
      .select('*')
      .in('user_id', recipientIds);

    if (!subs || subs.length === 0) {
      return res.status(200).json({ ok: true, sent: 0 });
    }

    // Формируем заголовок и текст уведомления
    const [{ data: sender }, { data: room }] = await Promise.all([
      supabase
        .from('profiles')
        .select('display_name, username')
        .eq('id', record.sender_id)
        .maybeSingle(),
      supabase
        .from('rooms')
        .select('name, is_channel')
        .eq('id', record.room_id)
        .maybeSingle(),
    ]);

    const title = room?.is_channel
      ? room.name
      : sender?.display_name || `@${sender?.username || 'QVEX'}`;

    let raw = String(record.content || '');
    let isBurn = false;
    if (raw.startsWith('__BURN__')) {
      isBurn = true;
      raw = raw.slice('__BURN__'.length);
    } else if (raw.startsWith('__SCHED__')) {
      raw = raw.slice('__SCHED__'.length);
    }

    let body = raw;
    if (isBurn) {
      body = '🔥 Секретное сообщение';
    } else if (raw.startsWith('__MEDIA__')) {
      try {
        const media = JSON.parse(raw.slice('__MEDIA__'.length));
        if (media.type === 'image') body = media.caption ? `📷 ${media.caption}` : '📷 Фото';
        else if (media.type === 'video') body = media.caption ? `🎬 ${media.caption}` : '🎬 Видео';
        else body = '🎤 Голосовое сообщение';
      } catch {
        body = 'Вложение';
      }
    }

    const pushPayload = JSON.stringify({
      title,
      body,
      roomId: record.room_id,
      badgeCount: 1,
    });

    let sent = 0;
    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            pushPayload
          );
          sent += 1;
        } catch (err) {
          // Удаляем протухшую подписку (404 / 410)
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            await supabase.from('push_subscriptions').delete().eq('id', sub.id);
          }
        }
      })
    );

    return res.status(200).json({ ok: true, sent });
  } catch (e) {
    return res.status(500).json({ error: String(e?.message || e) });
  }
}
