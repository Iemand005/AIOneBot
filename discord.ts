import { appendFile, mkdir } from "node:fs/promises";
import { Client, Events, GatewayIntentBits, Partials, type Message } from "discord.js";
import AIOne from "aione-js";

const messageLogDir = "logs";
const messageLogPath = `${messageLogDir}/messages.jsonl`;
const pingOnlyMode = process.env.AIONE_BOT_MODE === "ping-only";

console.log(`Bot mode: ${pingOnlyMode ? "ping-only" : "normal"}`);

await mkdir(messageLogDir, { recursive: true });

async function logMessage(message: Message) {
  try {
    await appendFile(messageLogPath, `${JSON.stringify(message.toJSON())}\n`);
  } catch (error) {
    console.error("Failed to log message:", error);
  }
}

AIOne.setSystemPrompt("You're Foxyz. You're a silly fox :3. You Speak English, you're very smart. You don't talk a lot but you speak natureally.");

const modelPath = process.env.AIONE_MODEL_PATH;

if (modelPath) {
  AIOne.loadModel(modelPath);
  console.log(`Loaded AIOne model from ${modelPath}`);
} else {
  console.log("AIONE_MODEL_PATH is not set; set it to a GGUF model path to enable generation.");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
	GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel],
});

client.once(Events.ClientReady, client => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
  await logMessage(message);

  if (message.author.bot) return; // ignore bots, including itself
  if (pingOnlyMode && (!client.user || !message.mentions.users.has(client.user.id))) return;

  const prompt = message.content.replace(/<@!?\d+>/g, "").trim();
  if (!prompt) {
    await message.reply(pingOnlyMode ? "Ping me with a prompt and I'll generate something." : "Send me a prompt and I'll generate something.");
    return;
  }

  if (!AIOne.isLoaded()) {
    await message.reply("AIOne has no model loaded. Set AIONE_MODEL_PATH and restart the bot.");
    return;
  }

  await message.channel.sendTyping();

  try {
    const response = AIOne.generate(prompt, 128);

    if (pingOnlyMode) {
      await message.reply(response.slice(0, 2000) || "(no output)");
    } else {
      const lines = response.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

      for (const line of lines) {
        await message.reply(line.slice(0, 2000));
      }

      if (lines.length === 0) {
        await message.reply("(no output)");
      }
    }
  } catch (error) {
    await message.reply(`AIOne error: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!message.guild) {
    // This is a DM
    // await message.reply("Hey, you DMed me!");
  }
});

process.on("beforeExit", () => AIOne.unloadModel());

client.login(process.env.DISCORD_TOKEN);