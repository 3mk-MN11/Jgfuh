const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function ensureModule(name) {
  try {
    require.resolve(name);
  } catch (e) {
    console.log(`📦 Installing missing dependency: ${name}`);
    execSync(`npm install ${name}`, { stdio: "inherit" });
  }
}

["discord.js"].forEach(ensureModule);

const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, Events } = require("discord.js");

// 🗂️ إنشاء مجلد وملف تخزين لو مش موجود
const storageDir = path.join(__dirname, "storage");
if (!fs.existsSync(storageDir)) fs.mkdirSync(storageDir);

const usersFile = path.join(storageDir, "users.json");
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, "{}");

function loadUsers() {
  return JSON.parse(fs.readFileSync(usersFile, "utf8"));
}

function saveUsers(data) {
  fs.writeFileSync(usersFile, JSON.stringify(data, null, 2));
}

let userSelections = loadUsers();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 🛡️ خلي التوكن يجي من متغير خارجي
const TOKEN = process.env.token;

const styles = [
  (txt) => `𝒵𝒶𝓀𝒽𝓇𝒶𝒻𝒶`.replace("Zakhrfa", txt),
  (txt) => `𝓩𝓪𝓴𝓱𝓻𝓪𝓯𝓪`.replace("Zakhrfa", txt),
  (txt) => `ℤ𝕒𝕜𝕙𝕣𝕒𝕗𝕒`.replace("Zakhrfa", txt),
  (txt) => `𝚉𝚊𝚔𝚑𝚛𝚊𝚏𝚊`.replace("Zakhrfa", txt),
  (txt) => `Ｚａｋｈｒａｆａ`.replace("Zakhrfa", txt),
  (txt) => `ᴢᴀᴋʜʀᴀғᴀ`.replace("Zakhrfa", txt),
  (txt) => `𝖅𝖆𝖐𝖍𝖗𝖆𝖋𝖆`.replace("Zakhrfa", txt),
  (txt) => `ⓏⒶⓀⒽⓇⒶⒻⒶ`.replace("Zakhrfa", txt),
  (txt) => `Żąķħŕąƒą`.replace("Zakhrfa", txt),
  (txt) => `『Z』『a』『k』『h』『r』『a』『f』『a』`.replace("Zakhrfa", txt),
];

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (message.content === "!zakhrafa") {
    const row = new ActionRowBuilder();

    styles.forEach((style, i) => {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`style_${i}`)
          .setLabel(style("زخرفة"))
          .setStyle(["Primary", "Secondary", "Success", "Danger"][i % 4])
      );
    });

    await message.reply({ content: "اختر ستايل الزخرفة:", components: [row] });
  } else {
    const userStyle = userSelections[message.author.id];
    if (userStyle !== undefined) {
      const decorated = styles[userStyle](message.content);
      message.reply(decorated);
    }
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isButton()) return;

  const id = interaction.customId;
  if (id.startsWith("style_")) {
    const index = parseInt(id.split("_")[1], 10);
    userSelections[interaction.user.id] = index;
    saveUsers(userSelections);
    await interaction.reply(`✅ اخترت ستايل رقم ${index + 1}. اكتب أي كلمة لتزخرفها.`);
  }
});

client.login(TOKEN);
