// ─────────────────────────────────────────────────────────────────────────────
// Разбор фотографии визитки. Фото уходит в Claude, обратно приходят поля.
//
// Это подсказка, а не истина: результат всегда показывается человеку на правку
// до сохранения. Ошибка в одной букве email делает контакт мусором, а заметить
// её можно только глазами — поэтому автосохранения здесь нет и не будет.
// ─────────────────────────────────────────────────────────────────────────────
'use strict';

const MODEL = 'claude-opus-5-5';

// Все поля обязательны, неизвестное — пустая строка: так ответ всегда одной
// формы и на клиенте не нужно разбирать, чего не хватает.
const SCHEMA = {
  type: 'object',
  properties: {
    name:    { type: 'string', description: 'Имя человека как напечатано, без титулов' },
    company: { type: 'string', description: 'Название компании' },
    title:   { type: 'string', description: 'Должность' },
    email:   { type: 'string', description: 'Email, в нижнем регистре' },
    phone:   { type: 'string', description: 'Телефон в международном формате, если код страны понятен' },
    website: { type: 'string', description: 'Сайт без http://' },
    role: {
      type: 'string',
      enum: ['seeds', 'parts', 'grower', 'distributor', 'other'],
      description: 'Кто это для нас, по роду деятельности компании',
    },
    note:   { type: 'string', description: 'Чем занимается компания, одной строкой, если это видно из визитки' },
    lang:   { type: 'string', enum: ['en', 'cs', ''], description: 'Язык визитки' },
  },
  required: ['name', 'company', 'title', 'email', 'phone', 'website', 'role', 'note', 'lang'],
  additionalProperties: false,
};

const PROMPT = `Это фотография визитной карточки, снятая на выставке.

Выпиши из неё контактные данные. Чего на карточке нет — оставь пустой строкой, не придумывай и не достраивай по догадке: пустое поле человек заполнит сам, а выдуманный адрес он отправит письмо в никуда.

Поле role — кто этот человек для нас. Мы выращиваем зелень и микрозелень в собственных установках и продаём установки клиентам:
- seeds — семена, субстраты, питательные растворы, всё, что мы закупаем для выращивания;
- parts — комплектующие: электроника, светодиоды, насосы, корпуса, пластик;
- grower — ферма, теплица, ресторан, отель, сеть — те, кто сам выращивает или покупает зелень и может купить установку;
- distributor — дистрибьютор, импортёр, торговый представитель, реселлер;
- other — всё остальное, и в том числе когда род деятельности по карточке не понятен.

Если по карточке не ясно, к чему отнести — ставь other, а не угадывай.

В note одной короткой строкой запиши, чем компания занимается, если это видно из карточки (слоган, описание под логотипом). Если не видно — пустая строка.`;

let client = null;
function getClient() {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;
  if (!apiKey) return null;
  const Anthropic = require('@anthropic-ai/sdk');
  client = new Anthropic({ apiKey });
  return client;
}

const available = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY);

async function parseCard(base64, mediaType) {
  const c = getClient();
  if (!c) throw new Error('нет ключа: добавь ANTHROPIC_API_KEY в /etc/c9/env');

  const res = await c.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // Задача простая и механическая — низкого усилия хватает, а ответ приходит
    // заметно быстрее, что на выставке важнее лишней доли точности.
    output_config: {
      effort: 'low',
      format: { type: 'json_schema', schema: SCHEMA },
    },
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
        { type: 'text', text: PROMPT },
      ],
    }],
  });

  if (res.stop_reason === 'refusal') {
    throw new Error('модель отказалась разбирать это изображение');
  }
  const text = (res.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  let out;
  try { out = JSON.parse(text); }
  catch (_) { throw new Error('ответ не разобрался как JSON'); }

  const s = (v) => String(v == null ? '' : v).trim();
  return {
    name: s(out.name), company: s(out.company), title: s(out.title),
    email: s(out.email).toLowerCase(), phone: s(out.phone), website: s(out.website),
    role: SCHEMA.properties.role.enum.includes(out.role) ? out.role : 'other',
    note: s(out.note),
    lang: out.lang === 'cs' ? 'cs' : 'en',
    usage: { in: res.usage?.input_tokens, out: res.usage?.output_tokens },
  };
}

module.exports = { parseCard, available, MODEL };
