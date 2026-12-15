require('http').createServer((req,res)=>res.end('SHADOW BANNED is alive')).listen(process.env.PORT || 3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const fs = require('fs');

const BOT_NAME = "SHADOW BANNED";
const OWNER_NUMBER = "2349069661761@s.whatsapp.net";
const PAIR_NUMBER = "2347043224048";
const PREFIX = ".";
let antilinkOn = true;

async function startBot() {
  console.log("Starting " + BOT_NAME + "...");
  const { version } = await fetchLatestBaileysVersion();
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ version, auth: state, printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);

  // Pairing - retry every 15s until paired, and SHOW errors
  if (!sock.authState.creds.registered) {
    const askPair = async () => {
      if (sock.authState.creds.registered) return;
      try {
        const code = await sock.requestPairingCode(PAIR_NUMBER);
        console.log("=================================");
        console.log("YOUR PAIRING CODE IS: " + code);
        console.log("Pair on: " + PAIR_NUMBER);
        console.log("=================================");
      } catch (e) {
        console.log("Pairing retry failed, will try again: " + e.message);
        setTimeout(askPair, 15000);
      }
    };
    setTimeout(askPair, 8000);
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    console.log("Connection update:", connection);
    if (qr) qrcode.generate(qr, { small: true });
    if (connection === 'close') {
      const r = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("Closed, restart?", r);
      if (r) setTimeout(startBot, 3000);
    }
    if (connection === 'open') console.log(BOT_NAME + " is connected!");
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || "";
    const isGroup = from.endsWith('@g.us');
    const isOwner = sender === OWNER_NUMBER;
console.log("SENDER:", sender, "FROM:", from);

    let isAdmin = false, isBotAdmin = false;
    if (isGroup) {
      try {
        const meta = await sock.groupMetadata(from);
        const admins = meta.participants.filter(p => p.admin).map(p => p.id);
        isAdmin = admins.includes(sender);
        if (sock.user?.id) isBotAdmin = admins.includes(sock.user.id);
      } catch(e) {}
    }
// ANTI TAG GROUP IN STATUS - Delete + Warn
if (isGroup && !isOwner && !isAdmin) {
   const textMsg = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || "";
  const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || msg.message?.imageMessage?.contextInfo?.mentionedJid || msg.message?.videoMessage?.contextInfo?.mentionedJid || [];
  const tagsGroup = mentioned.includes(from) || textMsg.includes("@everyone") || textMsg.toLowerCase().includes("@group") || textMsg.toLowerCase().includes("tag group");

  if (tagsGroup) {
    try { await sock.sendMessage(from, { delete: msg.key }); } catch {}
    await sock.sendMessage(from, { text: `@${sender.split("@")[0]} ❌ No tagging of group in Status!\nYour message was deleted.`, mentions: [sender] });
    return;
  }
  }
}
// ONLY OWNER CAN USE BOT
if (!isOwner) return;

    const getTarget = () => {
      const mentioned = msg.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
      if (mentioned) return mentioned;
      const quoted = msg.message.extendedTextMessage?.contextInfo?.participant;
      if (quoted) return quoted;
      return null;
    };

    if (text.startsWith(PREFIX)) {
const parts = text.slice(1).trim().split(" ");
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1).join(" ");

      if (cmd === "menu" || cmd === "help") {
        const menu = `*╭─── 𖣘 SHADOW BANNED V2 𖣘 ───╮*\n*│* 👑 Owner: Dan Yel\n*│* ⚡ Prefix: ${PREFIX}\n*│* 🛡️ Anti-link: ${antilinkOn ? "ON ✅" : "OFF ❌"}\n*│*\n*│* *MAIN*\n*│* • ${PREFIX}menu\n*│* • ${PREFIX}ping\n*│* • ${PREFIX}owner\n*│* • ${PREFIX}info\n*│* • ${PREFIX}time\n*│* • ${PREFIX}calc 2+2\n*│*\n*│* *GROUP*\n*│* • ${PREFIX}antilink on/off\n*│* • ${PREFIX}tagall\n*│* • ${PREFIX}kick @user\n*│* • ${PREFIX}promote @user\n*│* • ${PREFIX}demote @user\n*│* • ${PREFIX}mute / ${PREFIX}unmute\n*│* • ${PREFIX}groupinfo\n*│*\n*│* *FUN*\n*│* • ${PREFIX}sticker (reply to photo)\n*│* • ${PREFIX}quote\n*│* • ${PREFIX}8ball question\n*│* • ${PREFIX}roast @user\n*│* • ${PREFIX}joke\n*│*\n*│* *UTILITY*\n*│* • ${PREFIX}weather Lagos\n*╰───────────────────╯*\n\n> _SHADOW BANNED - Stay Silent, Strike Hard_`;
        try { await sock.sendMessage(from, { image: fs.readFileSync('./shadow.jpg'), caption: menu }); } catch(e) { await sock.sendMessage(from, { text: menu }); }
        return;
      }
      if (cmd === "ping") { const s = Date.now(); await sock.sendMessage(from, { text: `*Pong!* ⚡\nSpeed: ${Date.now()-s}ms\nSHADOW BANNED V2 active.` }); return; }
      if (cmd === "owner") { await sock.sendMessage(from, { text: "*👑 OWNER*\n\nName: Dan Yel\nNumber: +234 906 966 1761" }); return; }
      if (cmd === "info") { await sock.sendMessage(from, { text: `*SHADOW BANNED V2*\n\n🤖 Name: SHADOW BANNED\n👑 Owner: Dan Yel\n⚡ Prefix: ${PREFIX}\n🛡️ Anti-link: ${antilinkOn ? "ON ✅" : "OFF ❌"}` }); return; }
      if (cmd === "time") { await sock.sendMessage(from, { text: `🕐 *TIME*\n\n${new Date().toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}\nLagos, Nigeria` }); return; }
      if (cmd === "calc") { try { const r = eval(args.replace(/[^0-9+\-*/(). ]/g, "")); await sock.sendMessage(from, { text: `🧮 *CALCULATOR*\n\n${args} = ${r}` }); } catch(e) { await sock.sendMessage(from, { text: "❌ Use like: .calc 2+2*3" }); } return; }
      if (cmd === "antilink") {
        if (!isOwner) { await sock.sendMessage(from, { text: "❌ Only owner." }); return; }
        if (args === "on") { antilinkOn = true; await sock.sendMessage(from, { text: "✅ Anti-link ON" }); }
        else if (args === "off") { antilinkOn = false; await sock.sendMessage(from, { text: "❌ Anti-link OFF" }); }
        else await sock.sendMessage(from, { text: `Anti-link is ${antilinkOn ? "ON ✅" : "OFF ❌"}` });
        return;
      }
      if (cmd === "tagall" && isGroup) {
        try { const meta = await sock.groupMetadata(from); const mem = meta.participants.map(p=>p.id); let t = `*👥 SHADOW TAG ALL*\n\n${args || "Attention!"}\n\n`; mem.forEach(m=>t+=`@${m.split("@")[0]} `); await sock.sendMessage(from, { text: t, mentions: mem }); } catch(e) { await sock.sendMessage(from, { text: "Make bot admin." }); } return;
      }
      if (cmd === "kick") {
        if (!isGroup) return; if (!isAdmin) { await sock.sendMessage(from, { text: "❌ Only group admins." }); return; } if (!isBotAdmin) { await sock.sendMessage(from, { text: "❌ Make bot admin first." }); return; }
        const target = getTarget(); if (!target) { await sock.sendMessage(from, { text: "Use: .kick @person" }); return; }
        await sock.groupParticipantsUpdate(from, [target], "remove"); await sock.sendMessage(from, { text: `👢 @${target.split("@")[0]} kicked by SHADOW BANNED`, mentions: [target] }); return;
      }
      if (cmd === "promote") {
        if (!isGroup) return; if (!isAdmin) { await sock.sendMessage(from, { text: "❌ Only group admins." }); return; } if (!isBotAdmin) { await sock.sendMessage(from, { text: "❌ Make bot admin first." }); return; }
        const target = getTarget(); if (!target) { await sock.sendMessage(from, { text: "Use: .promote @person" }); return; }
        await sock.groupParticipantsUpdate(from, [target], "promote"); await sock.sendMessage(from, { text: `⬆️ @${target.split("@")[0]} promoted to admin`, mentions: [target] }); return;
      }
      if (cmd === "demote") {
        if (!isGroup) return; if (!isAdmin) { await sock.sendMessage(from, { text: "❌ Only group admins." }); return; } if (!isBotAdmin) { await sock.sendMessage(from, { text: "❌ Make bot admin first." }); return; }
        const target = getTarget(); if (!target) { await sock.sendMessage(from, { text: "Use: .demote @person" }); return; }
        await sock.groupParticipantsUpdate(from, [target], "demote"); await sock.sendMessage(from, { text: `⬇️ @${target.split("@")[0]} demoted`, mentions: [target] }); return;
      }
      if (cmd === "mute") { if (!isGroup || !isAdmin) { await sock.sendMessage(from, { text: "❌ Only group admins." }); return; } await sock.groupSettingUpdate(from, "announcement"); await sock.sendMessage(from, { text: "🔇 Group muted. Only admins can talk." }); return; }
      if (cmd === "unmute") { if (!isGroup || !isAdmin) { await sock.sendMessage(from, { text: "❌ Only group admins." }); return; } await sock.groupSettingUpdate(from, "not_announcement"); await sock.sendMessage(from, { text: "🔊 Group unmuted. Everyone can talk." }); return; }
      if (cmd === "groupinfo" && isGroup) { try { const meta = await sock.groupMetadata(from); await sock.sendMessage(from, { text: `*GROUP INFO*\n\nName: ${meta.subject}\nMembers: ${meta.participants.length}\nCreated: ${new Date(meta.creation*1000).toLocaleDateString()}\nDesc: ${meta.desc || "No description"}` }); } catch(e) {} return; }
      if (cmd === "sticker") {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
        if (!quoted) { await sock.sendMessage(from, { text: "Reply to a photo with .sticker" }); return; }
        try { const stream = await sock.downloadMediaMessage({ key: { remoteJid: from, id: msg.message.extendedTextMessage.contextInfo.stanzaId, participant: msg.message.extendedTextMessage.contextInfo.participant }, message: { imageMessage: quoted } }); const buf = Buffer.from(await streamToBuffer(stream)); await sock.sendMessage(from, { sticker: buf }); } catch(e) { await sock.sendMessage(from, { text: "Could not make sticker. Try again." }); } return;
      }
      if (cmd === "quote") { const qs = ["Don't watch the clock; do what it does. Keep going. - Sam Levenson", "Success is not final, failure is not fatal: it is the courage to continue that counts.", "Stay silent, strike hard. - SHADOW BANNED", "Your only limit is you."]; await sock.sendMessage(from, { text: `💭 *QUOTE*\n\n"${qs[Math.floor(Math.random()*qs.length)]}"` }); return; }
      if (cmd === "8ball") { const ans = ["Yes ✅", "No ❌", "Definitely 🔥", "Ask again later 🤔", "100% Yes", "My shadow says No 👻", "Maybe..."]; await sock.sendMessage(from, { text: `🎱 *8BALL*\n\nQ: ${args || "?"}\nA: ${ans[Math.floor(Math.random()*ans.length)]}` }); return; }
      if (cmd === "roast") { const target = getTarget(); const roasts = ["Your WiFi is faster than your brain! 😂", "You have the personality of a muted group! 😂", "Even my shadow is smarter than you! 👻", "You bring everyone so much joy... when you leave the group! 😂"]; await sock.sendMessage(from, { text: `🔥 *ROAST*\n\n@${target ? target.split("@")[0] : sender.split("@")[0]} ${roasts[Math.floor(Math.random()*roasts.length)]}`, mentions: target ? [target] : [sender] }); return; }
      if (cmd === "joke") { const jokes = ["Why did the phone go to therapy? Too many unresolved calls! 😂", "Why did WhatsApp group break up? Too many links! SHADOW fixed it 😂", "What do you call a fake noodle? An impasta! 😂"]; await sock.sendMessage(from, { text: jokes[Math.floor(Math.random()*jokes.length)] }); return; }
      if (cmd === "weather") {
        const city = args || "Lagos";
        try { const res = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`); const data = await res.json(); const cur = data.current_condition[0]; await sock.sendMessage(from, { text: `🌤️ *WEATHER - ${city}*\n\nTemp: ${cur.temp_C}°C\nFeels like: ${cur.FeelsLikeC}°C\nCondition: ${cur.weatherDesc[0].value}\nHumidity: ${cur.humidity}%\nWind: ${cur.windspeedKmph} km/h` }); } catch(e) { await sock.sendMessage(from, { text: "Could not get weather. Try .weather Lagos" }); } return;
      }
    }

    if (isGroup && antilinkOn) {
      const hasLink = text.includes("http://") || text.includes("https://") || text.includes("www.") || text.includes("t.me/") || text.includes("chat.whatsapp.com");
      if (hasLink && sender !== OWNER_NUMBER) {
        try { await sock.sendMessage(from, { delete: msg.key }); await sock.sendMessage(from, { text: `🚫 *Link Deleted by SHADOW BANNED*\n\n@${sender.split("@")[0]} Links are not allowed here.`, mentions: [sender] }); } catch(e) {}
      }
    }
  });
}
async function streamToBuffer(stream) { const chunks = []; for await (const c of stream) chunks.push(c); return Buffer.concat(chunks); }
startBot();