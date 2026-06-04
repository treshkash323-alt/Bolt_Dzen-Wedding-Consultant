# «Проект не найден» — что это и что делать

## Две разные ссылки (главная путаница)

| Откуда открыли | Что это | Результат |
|----------------|---------|-----------|
| Иконка «открыть в новой вкладке» **из Preview** | Временный **WebContainer** (dev) | «Could not find project» / «Connect to Project» |
| Панель **Publish** → `https://….bolt.host` | **Публичный сайт** для сдачи | Нужно открывать **это** |

**F5 / Ctrl+Shift+R** на странице WebContainer **не починят** Preview в Bolt — это другой сервис.

Текст про **@webcontainer/api** — как раз про это: встроенный preview Bolt ≠ ваш Deploy.

---

## Version 6 — код ок

Bolt пишет: сборка успешна, `App.tsx` заменён на `App_FIXED`.  
Проблема сейчас **не в React**, а в **открытии не того адреса**.

---

## Правильные шаги (5 мин)

1. В Bolt **закройте** вкладки с «Could not find project» и «Connect to Project».
2. Справа **Publish your project** (не Preview).
3. Если было Unpublish — нажмите **Publish** (синяя кнопка).
4. Если уже публиковали — **Update**.
5. Скопируйте URL **только из этой панели** — вид `https://xxxx.bolt.host` (не stackblitz, не webcontainer, не localhost).
6. **Ctrl+Shift+N** → вставить **только этот** URL.
7. Должны увидеть: шапка «Дзен с нуля…» + приветствие.

Сохраните в `ссылка_Bolt.txt`.

---

## Preview в Bolt

«Waiting for preview to load» — **можно забить**. На сдачу не влияет, если работает **bolt.host**.

---

## Если bolt.host тоже пустой / 404

1. В Bolt чат (коротко):

```
Publish Update не открывается. Дай рабочий публичный URL bolt.host. 
Проверь что production build включает VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY.
```

2. Или запас: **Google AI Studio** + `01_kb_product.txt` + промпт из `02_TZ_Bolt.md` — для школы достаточно.

---

## Иконка «открыть Preview в новой вкладке»

**Не использовать** для проверки и для куратора.
