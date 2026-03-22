const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Map: Source Channel ID → Destination Webhook URL
const CHANNEL_MAP = {
  '1465905782326562979': 'https://discord.com/api/webhooks/1455550793561411654/89cY2btIh_kQTJ5fskk3LXBSsK8lLc1kKvwAzc8YjbE-HIUqjWJI28_HVyuzKpBbCA9V',  // #cmds
};

client.on('messageCreate', async (message) => {
  if (message.author.bot) return; // optional: skip bots
  
  const webhookUrl = CHANNEL_MAP[message.channelId];
  if (!webhookUrl) return; // not a tracked channel

  const payload = {
    content: message.content || null,
    username: `${message.author.username} (${message.guild.name})`,
    avatar_url: message.author.displayAvatarURL(),
    embeds: message.embeds.map(e => e.toJSON()),
    // Forward attachments as URLs
    ...(message.attachments.size > 0 && {
      content: [
        message.content,
        ...message.attachments.map(a => a.url)
      ].filter(Boolean).join('\n')
    })
  };

  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
});

client.login('YOUR_BOT_TOKEN');