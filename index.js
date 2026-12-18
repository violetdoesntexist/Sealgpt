const sealgptLogo = `
      █████████                     ████    █████████  ███████████  ███████████  ⠀⠀⠀⠀⡠⠔⠒⠀⠀⠒⠒⠢⠄⡀
     ███░░░░░███                   ░░███   ███░░░░░███░░███░░░░░███░█░░░███░░░█  ⠀⠀⡠⠊⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠑⢄
    ░███    ░░░   ██████   ██████   ░███  ███     ░░░  ░███    ░███░   ░███  ░   ⠀⢰⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠑⣄
    ░░█████████  ███░░███ ░░░░░███  ░███ ░███          ░██████████     ░███      ⠀⣌⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠒⠈⠉⡇
     ░░░░░░░░███░███████   ███████  ░███ ░███    █████ ░███░░░░░░      ░███      ⡈⠸⡗⠀⡀⠀⠀⣿⡆⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠠⡊
     ███    ░███░███░░░   ███░░███  ░███ ░░███  ░░███  ░███            ░███      ⠱⣀⠙⠒⠑⠀⠃⠀⠀⠀⠀⠀⠀⠀⠠⡀⠀⠀⠀⠀⠉⠂
    ░░█████████ ░░██████ ░░████████ █████ ░░█████████  █████           █████     ⠀⠀⠉⠁⠒⠒⠒⠒⠒⠒⠒⠚⠢⢄⡀⠇⠉⠉⠉⠁⠈⠁
     ░░░░░░░░░   ░░░░░░   ░░░░░░░░ ░░░░░   ░░░░░░░░░  ░░░░░           ░░░░░    
                                                                               
                                                                               
                                                                               
`;

console.log(sealgptLogo);
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');
let token;

try {
    ({ token } = require('./config.json'));
} catch (error) {
    if (error.code === 'MODULE_NOT_FOUND') {
        console.error('Missing config.json. Copy the example configuration and add your bot token.');
    } else {
        console.error('Could not load config.json:', error);
    }
    process.exit(1);
}

if (!token || typeof token !== 'string' || token.trim() === '') {
    console.error('The bot token is missing from config.json.');
    process.exit(1);
}

// --- Updated Intents ---
const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages, // Required to receive message events
        GatewayIntentBits.MessageContent,
    ] 
});

client.cooldowns = new Collection();
client.commands = new Collection();

const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        } else {
            console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
        }
    }
}

const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args));
    } else {
        client.on(event.name, (...args) => event.execute(...args));
    }
}
console.log("logging in :3")
client.login(token).catch((error) => {
    console.error('Failed to log in:', error);
    process.exit(1);
});