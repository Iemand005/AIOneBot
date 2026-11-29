import { Client, Events, GatewayIntentBits } from "discord.js";
import * from "aione-js/build/Release/AIOneNode.node" as AnimationEffect

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, client => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on(Events.MessageCreate, (message) => {
  if (message.author.bot) return; // ignore bots, including itself
  message.reply("ok");
});

client.login(process.env.DISCORD_TOKEN);