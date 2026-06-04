# Безопасность публичного репозитория

## Что уже было видно на GitHub (проверено 04.06.2026)

| Риск | Файл | Что делать |
|------|------|------------|
| **Высокий** | `_test_chat_api.py` | В git был **Supabase anon JWT** и URL проекта. Удалить из репо, **сменить anon key** в Supabase Dashboard → Settings → API |
| **Средний** | `README.txt` (старая версия) | Полный путь `C:\Users\kash-\...` и имя пользователя Windows |
| **Низкий** | Коммиты | Email автора в метаданных git |
| **Норма** | `01_kb_product.txt` | Имя автора учебного макета (по заданию) |

Отчёты `ПЗ_День1_Bolt_*.docx` / `ОТЧЁТ_День1_Bolt_*.docx` со скринами **не должны** попадать в git — в них 9 картинок рабочего стола (пути, окна Bolt, Secrets).

## После правок в Cursor

```powershell
cd "...\Bolt_Dzen-Wedding-Consultant"
git rm --cached _test_chat_api.py
git add README.md README.txt .gitignore _test_chat_api.example.py SECURITY_что_убрать_с_GitHub.md
git commit -m "Security: remove anon key from repo, safe README"
git push
```

## Если ключ уже светился

1. Supabase → Project → Settings → API → **Regenerate** `anon` `public` key  
2. Обновить ключ в Bolt Secrets (`VITE_SUPABASE_ANON_KEY`) и пересобрать Publish  
3. (Опционально) очистить историю git от `_test_chat_api.py` через [BFG](https://rtyley.github.io/bfg-repo-cleaner/) или `git filter-repo`, если нужно убрать ключ из старых коммитов

## Что не класть в публичный git

- Скриншоты с путями `C:\Users\...`, проводником, почтой  
- `_test_chat_api.py` с реальным JWT  
- `DEEPSEEK_API_KEY`, `PRODUCT_KB` целиком в файлах (в Bolt — ок)
