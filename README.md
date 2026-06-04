# Bolt Dzen Wedding Consultant

Учебный чат-консультант (День 1, летняя школа AI-агентов).

- **Демо:** https://aikivaviora-dzen-cou-vwqr.bolt.host
- **Стек:** React (`App_FIXED.tsx`) + Supabase Edge Function `chat` + DeepSeek

## Файлы

| Файл | Назначение |
|------|------------|
| `01_kb_product.txt` | База знаний |
| `02_TZ_Bolt.md` | ТЗ и промпт |
| `03_test_dialog.md` | Эталонный диалог |
| `App_FIXED.tsx` | Эталон для `src/App.tsx` в Bolt |
| `supabase/functions/chat/index.ts` | Edge Function |

Секреты (`DEEPSEEK_API_KEY`, `PRODUCT_KB`, `VITE_SUPABASE_*`) — только в Bolt/Supabase, **не в git**.

## Локальная проверка API

Скопируйте `_test_chat_api.example.py` → `_test_chat_api.py` и задайте ключи через переменные окружения (файл `.local` в `.gitignore`).
