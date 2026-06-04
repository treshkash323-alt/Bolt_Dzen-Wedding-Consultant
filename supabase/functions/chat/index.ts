/// <reference path="../deno-shim.d.ts" />
// Выполняется на Supabase Edge (Deno). JSR-импорт только в Bolt/деплое — для VS Code не нужен.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GREETING =
  "Здравствуйте! Я консультант курса «Дзен с нуля: свадебная ниша и личный бренд». " +
  "Помогу подобрать формат обучения под вашу ситуацию. Вы уже ведёте канал на Дзен или только планируете?";

const SYSTEM = `Ты консультант онлайн-курса «Дзен с нуля: свадебная ниша и личный бренд». Язык: русский, обращение на «вы».

Источник фактов: только база знаний ниже. Цены фиксированы: Старт 9 900 ₽, Практик 19 900 ₽, Персональный 39 900 ₽.

Сценарий продажи:
1) Одно приветствие в начале (уже было).
2) После каждого ответа клиента — короткий комментарий (1–2 предложения) и РОВНО ОДИН уточняющий вопрос по очереди:
   — цель: заявки / узнаваемость / портфолио;
   — время в неделю на контент;
   — бюджет: около 10 тыс. ₽ или около 20 тыс. ₽ с разборами.
3) После ответа на вопрос про бюджет — рекомендуй ОДИН пакет с 2–3 причинами (§8 базы). До этого тарифы не предлагай.
4) FAQ и возражения — по базе §11 и §21.
5) Нет данных в базе → «У меня нет информации по этому вопросу. Оставьте email…» hello@example-dzen-course.ru или @aviora_dzen_demo.

Запреты: не обещать доход и топ Дзен; не придумывать тарифы; не повторять приветствие («Привет», «Рад помочь», «Чем могу помочь») если диалог уже идёт; не давать длинные лекции вместо одного вопроса.`;

type ChatMsg = { role: string; content: string };

function stageHint(userTurn: number): string {
  if (userTurn <= 0) return "";
  if (userTurn === 1) {
    return (
      "ЭТАП: первый ответ клиента. Отразите понимание ситуации (канал/черновики/Instagram). " +
      "Задайте ОДИН вопрос: какая главная цель на 2–3 месяца — заявки, узнаваемость или портфолио?"
    );
  }
  if (userTurn === 2) {
    return "ЭТАП: задайте ОДИН вопрос — сколько времени в неделю готовы уделять контенту (примерно 2–3 часа или меньше)?";
  }
  if (userTurn === 3) {
    return (
      "ЭТАП: задайте ОДИН вопрос про бюджет — комфортнее начать около 10 000 ₽ (самостоятельно) " +
      "или формат с разборами и чатом около 20 000 ₽?"
    );
  }
  if (userTurn === 4) {
    return (
      "ЭТАП: рекомендация. Выберите один пакет (Старт / Практик / Персональный) по §8 базы. " +
      "Если канал есть, цель — заявки, нужны разборы текстов и бюджет ~20 000 ₽ — рекомендуйте Практик 19 900 ₽ с причинами."
    );
  }
  return "ЭТАП: ответ на уточнение или возражение по базе. Без нового приветствия.";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: cors });
  }

  try {
    const body = await req.json();
    const greeting = Boolean(body.greeting);
    const messages: ChatMsg[] = Array.isArray(body.messages) ? body.messages : [];
    const userTurn =
      typeof body.userTurn === "number"
        ? body.userTurn
        : messages.filter((m) => m.role === "user").length;

    if (greeting) {
      return Response.json({ content: GREETING }, { headers: cors });
    }

    if (messages.length === 0) {
      return Response.json(
        {
          content:
            "Не получена история диалога. Обновите страницу (F5) и отправьте сообщение ещё раз.",
        },
        { status: 400, headers: cors },
      );
    }

    const apiKey = Deno.env.get("DEEPSEEK_API_KEY");
    if (!apiKey) {
      throw new Error("DEEPSEEK_API_KEY is not set in Supabase secrets");
    }

    const kb = Deno.env.get("PRODUCT_KB") ?? "";
    const hint = stageHint(userTurn);

    const llmMessages = [
      {
        role: "system",
        content: `${SYSTEM}\n\n--- БАЗА ЗНАНИЙ ---\n${kb}\n\n--- ${hint}`,
      },
      ...messages
        .filter((m) => m?.role && m?.content)
        .map((m) => ({ role: m.role, content: String(m.content) })),
    ];

    const ds = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: llmMessages,
        temperature: 0.35,
        max_tokens: 800,
      }),
    });

    if (!ds.ok) {
      const errText = await ds.text();
      throw new Error(`DeepSeek ${ds.status}: ${errText}`);
    }

    const data = await ds.json();
    const content = data?.choices?.[0]?.message?.content?.trim() ?? "";
    return Response.json({ content: content || "Пустой ответ модели." }, { headers: cors });
  } catch (e) {
    console.error(e);
    return Response.json(
      { content: "Произошла ошибка сервера. Попробуйте через минуту." },
      { status: 500, headers: cors },
    );
  }
});
