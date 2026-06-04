# Разбор App.tsx (Version 5) — почему чёрный экран

## Вердикт по циклу, который нашёл Bolt

```javascript
useEffect(() => {
  if (greeted) return;
  const sendGreeting = async () => {
    setGreeted(true);
    ...
  };
  sendGreeting();
}, [greeted]);
```

**Бесконечного цикла здесь нет.**  
Логика: `greeted=false` → эффект запускается → `setGreeted(true)` → эффект снова, но сразу `return`.  
Bolt частично прав по «запутанной логике», но это **не главная** причина 10 часов крутилки Preview.

---

## Реальные проблемы в коде

### 1. Preview ≠ чёрный экран (часто)

«Waiting for preview» — **Vite dev server не стартует** (отдельная проблема Bolt).  
Даже с рабочим `App.tsx` Preview может крутиться.

### 2. Чёрный экран на Publish = чаще env или API

```javascript
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

Если при **сборке** Bolt не подставил `VITE_*`, fetch идёт на `undefined/functions/...`.  
В `catch` должен быть fallback-приветствие — **экран всё равно должен показать шапку + текст**.

Если экран **полностью чёрный без шапки** — падает **до** рендера (`main.tsx`, `#root`, ошибка в бандле) или **высота 0** у родителя.

### 3. `sendMessage` и `[messages]` — баг логики, не цикл

```javascript
setMessages(prev => [...prev, userMsg]);
const history = messages.map(...);  // старый messages без нового сообщения
history.push({ role: 'user', content: userText });
```

На практике `push` спасает, но при быстрых кликах история может **отставать**. Лучше собирать history из `prev` в одном `setMessages`.

### 4. Textarea auto-resize (Version 4)

```javascript
onChange={e => {
  setInput(e.target.value);
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 144) + 'px';
}}
```

Может давать лишние перерисовки; **убрать** — `rows={2}` без resize.

### 5. React Strict Mode

В dev эффект приветствия может вызваться **дважды** → два запроса к API. Не чёрный экран, но путаница.  
Решение: `useRef` для «уже поздоровались», не `useState(greeted)` в deps.

---

## Что сделать в Bolt (одно сообщение)

```
Замени src/App.tsx полностью содержимым из файла App_FIXED.tsx (приложу).
Убери auto-resize textarea. Приветствие — один раз через useRef, не greeted в deps.
Если VITE_SUPABASE_URL пустой — показывай жёлтое предупреждение и FALLBACK_GREETING без API.
После правки: npm run build должен проходить. Publish Update.
```

Локальная копия: `Bolt_Dzen-Wedding-Consultant/App_FIXED.tsx`

---

## Проверка после Publish

1. Update → новый URL → инкогнито.
2. Должны быть: **шапка** + **приветствие** (хотя бы текст из fallback).
3. F12 → Console: нет красных ошибок `undefined is not...`.

Старая ссылка `8mlf.bolt.host` — **404** (unpublish), нужен **новый** URL после Update.
