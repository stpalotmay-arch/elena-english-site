export const handler = async (event) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ ok: false, error: "Method not allowed" })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");

    const parentName = String(data.parentName || "").trim();
    const childAge = String(data.childAge || "").trim();
    const messenger = String(data.messenger || "").trim();
    const contact = String(data.contact || "").trim();
    const service = String(data.service || "Не указано").trim();

    if (!parentName || !contact) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ ok: false, error: "Заполните имя и контакт" })
      };
    }

    const escapeHtml = (value) =>
      value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);

    const message = [
      "📩 <b>Новая заявка с сайта!</b>",
      "",
      `👤 Имя: ${escapeHtml(parentName)}`,
      `🎂 Возраст: ${escapeHtml(childAge || "Не указан")}`,
      `💬 Мессенджер: ${escapeHtml(messenger || "Не указан")}`,
      `📞 Контакт: ${escapeHtml(contact)}`,
      `📚 Услуга: ${escapeHtml(service)}`
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: "HTML"
        })
      }
    );

    if (!response.ok) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({ ok: false, error: "Telegram не принял сообщение" })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true })
    };
  } catch {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ ok: false, error: "Ошибка обработки заявки" })
    };
  }
};
