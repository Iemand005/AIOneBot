import { Client, Events, GatewayIntentBits, Partials } from "discord.js";
// import * as AIOne from "aione-js";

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
  await message.reply("ok");

  if (!message.guild) {
    // This is a DM
    await message.reply("Hey, you DMed me!");
    return;
  }
});

client.login(process.env.DISCORD_TOKEN);