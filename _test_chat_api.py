# -*- coding: utf-8 -*-
"""Проверка Supabase Edge chat: симуляция 03_test_dialog.md"""
import json
import pathlib
import urllib.request

ANON = (
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."
    "eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzcGp4d2V1b3d1em5sZW11dmpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1MTkwOTQsImV4cCI6MjA5NjA5NTA5NH0."
    "hvDWBqNwk5-d0E4VRQGy8up4za7SKb8ydfR3g9QOwdw"
)
URL = "https://bspjxweuowuznlemuvjo.supabase.co/functions/v1/chat"
OUT = pathlib.Path(__file__).with_name("_sim_out.txt")


def chat(payload: dict) -> str:
    req = urllib.request.Request(
        URL,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {ANON}",
            "Apikey": ANON,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode())["content"]


def main() -> None:
    lines: list[str] = []
    messages: list[dict] = []
    steps = [
        ("greeting", None),
        (
            "user",
            "Здравствуйте. Канал завела, но там два черновика и всё. "
            "В Инстаграме клиенты есть, в Дзен не понимаю зачем.",
        ),
        ("user", "Заявки. Хочу, чтобы невесты находили меня не только по сарафану."),
        ("user", "Часа три, не больше. Съёмки по выходным забиты."),
        ("user", "Двадцать могу, если будет обратная связь по текстам. Сама пишу криво."),
    ]
    for i, (kind, text) in enumerate(steps):
        if kind == "greeting":
            reply = chat({"messages": [], "greeting": True})
        else:
            messages.append({"role": "user", "content": text})
            reply = chat({"messages": messages})
            messages.append({"role": "assistant", "content": reply})
        lines.append(f"\n--- turn {i} ({kind}) ---\n{reply}\n")
    OUT.write_text("".join(lines), encoding="utf-8")
    print("written", OUT)


if __name__ == "__main__":
    main()
