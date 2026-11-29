import { Client, Events, GatewayIntentBits, Partials } from "discord.js";
import * as AIOne from "aione-js";

const modelPath = process.env.AIONE_MODEL_PATH;

if (modelPath) {
  AIOne.loadModel(modelPath);
  console.log(`Loaded AIOne model from ${modelPath}`);
} else {
  console.log("AIONE_MODEL_PATH is not set; set it to a GGUF model path to enable generation.");
}

console.log(`AIOne: ${AIOne.hello()}`);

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
  if (message.author.bot) return; // ignore bots, including itself

  if (message.content === "!hello") {
    await message.reply(AIOne.hello());
    return;
  }

  if (!AIOne.isLoaded()) {
    await message.reply("AIOne has no model loaded. Set AIONE_MODEL_PATH and restart the bot.");
    return;
  }

  try {
    const response = AIOne.generate(message.content, 128);
    await message.reply(response.slice(0, 2000) || "(no output)");
  } catch (error) {
    await message.reply(`AIOne error: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!message.guild) {
    // This is a DM
    await message.reply("Hey, you DMed me!");
  }
});

process.on("beforeExit", () => AIOne.unloadModel());

client.login(process.env.DISCORD_TOKEN);