import { Client, Events, GatewayIntentBits, Partials } from "discord.js";
import * from "aione-js/build/Release/AIOneNode.node" as AIOne;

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

client.on(Events.MessageCreate, (message) => {
  if (message.author.bot) return; // ignore bots, including itself
  message.reply("ok");
});

client.login(process.env.DISCORD_TOKEN);