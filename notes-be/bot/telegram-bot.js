const { Bot } = require("node-telegram-bot-api");
const {
  confirmLoginService,
  confirmLinkTelegramService,
} = require("../services/telegram.service");
const messages = require("../utils/messages");

const token = process.env.TOKEN;
if (!token) console.error("❌ TELEGRAM TOKEN NOT FOUND");

const bot = new Bot(token);

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

bot.command("start", async (ctx) => {
  const msg = ctx.message;
  if (!msg) return;

  const param = ctx.match.trim();
  const reply = (text) => ctx.reply({ text });

  if (!param) {
    return reply(messages.welcome);
  }

  if (param.startsWith("link_")) {
    const linkToken = param.slice(5);

    if (!uuidRegex.test(linkToken)) {
      return reply(messages.invalidLink);
    }

    try {
      await confirmLinkTelegramService({
        linkToken,
        telegramId: msg.from.id.toString(),
        username: msg.from.username || "",
        firstName: msg.from.first_name || "",
        lastName: msg.from.last_name || "",
      });
      return reply(messages.linkSuccess);
    } catch (error) {
      console.error("❌ Link telegram error:", error);
      const errorMessages = {
        "Token expired": messages.tokenExpired,
        "Token already used": messages.tokenUsed,
        "Invalid token": messages.invalidLink,
        "Akun Telegram ini sudah terhubung ke akun lain.":
          messages.alreadyLinkedOther,
        "Akun Telegram sudah terhubung ke akun ini.":
          messages.alreadyLinkedSelf,
      };
      return reply(errorMessages[error.message] || messages.generalError);
    }
  }

  if (!uuidRegex.test(param)) {
    return reply(messages.invalidLink);
  }

  try {
    await confirmLoginService({
      telegramId: msg.from.id.toString(),
      username: msg.from.username || "",
      firstName: msg.from.first_name || "",
      lastName: msg.from.last_name || "",
      loginToken: param,
    });
    return reply(messages.loginSuccess);
  } catch (error) {
    console.error("❌ Bot login error:", error);
    const errorMessages = {
      "Token expired": messages.tokenExpired,
      "Token already used": messages.tokenUsed,
      "Invalid token": messages.invalidLink,
    };
    return reply(errorMessages[error.message] || messages.generalError);
  }
});

module.exports = bot;