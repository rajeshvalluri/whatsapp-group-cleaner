/**
 * WhatsApp Group Chat Auto-Clearer
 * Uses whatsapp-web.js to clear group chats every 2 hours
 */

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

// Log to file (important for Windows service - no terminal output)
const logFile = path.join(__dirname, 'cleaner.log');
function log(msg) {
    const line = `[${new Date().toLocaleString()}] ${msg}\n`;
    console.log(line.trim());
    fs.appendFileSync(logFile, line);
}

let isRestarting = false;
async function restartClient() {
    if (isRestarting) return;
    isRestarting = true;
    log('🔄 Restarting WhatsApp client in 20 seconds...');
    try { await client.destroy(); } catch (_) {}
    setTimeout(() => {
        isRestarting = false;
        log('🔄 Reinitializing...');
        setTimeout(() => client.initialize(), 8000);
    }, 20000);
}

process.on('uncaughtException', (err) => {
    log(`UNCAUGHT EXCEPTION: ${err.message}\n${err.stack}`);
    restartClient();
});

process.on('unhandledRejection', (err) => {
    log(`UNHANDLED REJECTION: ${err}`);
    restartClient();
});

// Configuration
const CLEAR_INTERVAL = 1 * 5 * 60 * 1000; // Every 5 minutes
const GROUP_KEYWORDS = [
    'Friends In Sydney',
    'Vetlapalem',
    'Telugu Desam',
    'Origins of Lanka',
    'TeluguDesam',
    'SRKSS',
    'RECW',
    'NITW',
    'Australia Social Media',
    'Andhra Entrepreneurs'
    // Add keywords that appear in your group names
    // e.g., if your group is "Family Group", just add "Family"
];

// Find Chrome installation on Windows
function getChromePath() {
    const possiblePaths = [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe`,
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', // Edge as fallback
    ];

    for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
            log(`🌐 Using browser: ${p}`);
            return p;
        }
    }

    throw new Error('Chrome/Edge not found! Please install Google Chrome.');
}

// Initialize WhatsApp client
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        executablePath: getChromePath(),
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu',
            '--no-first-run',
            '--no-zygote'
        ]
    },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
});

// Generate QR code for first-time login
client.on('qr', (qr) => {
    console.log('\n🔐 Scan this QR code with WhatsApp to login:\n');
    qrcode.generate(qr, { small: true });
    console.log('\nOpen WhatsApp > Settings > Linked Devices > Link a Device');
});

// Client ready
client.on('ready', () => {
    log('✅ WhatsApp client is ready!');
    log(`⏰ Will clear chats every ${CLEAR_INTERVAL / 3600000} hours`);
    clearGroupChats();
    setInterval(clearGroupChats, CLEAR_INTERVAL);
});

client.on('authenticated', () => {
    log('✅ Authenticated successfully!');
});

client.on('auth_failure', () => {
    log('❌ Authentication failed. Delete .wwebjs_auth folder and restart.');
});

client.on('disconnected', (reason) => {
    log(`⚠️  Disconnected: ${reason}`);
    restartClient();
});

async function clearGroupChats() {
    try {
//        log(`${'='.repeat(50)}`);
//        log(`🧹 Starting clear cycle`);

        const chats = await client.getChats();

        const groupsToClean = chats.filter(chat => {
            if (!chat.isGroup) return false;
            return GROUP_KEYWORDS.some(keyword =>
                chat.name?.toLowerCase().includes(keyword.toLowerCase())
            );
        });

        if (groupsToClean.length === 0) {
//            log('⚠️  No matching groups found! Check GROUP_KEYWORDS.');
            return;
        }

//        log(`📱 Found ${groupsToClean.length} group(s) to clear`);

        for (const chat of groupsToClean) {
            try {
                log(`   📂 Clearing: ${chat.name}`);
                await chat.clearMessages();
                log(`   ✅ Done: ${chat.name}`);
                await sleep(1000);
            } catch (error) {
                log(`   ❌ Error clearing ${chat.name}: ${error.message}`);
            }
        }

        const nextRun = new Date(Date.now() + CLEAR_INTERVAL).toLocaleString();
//       log(`✨ Cycle complete! Next run: ${nextRun}`);

    } catch (error) {
        log(`❌ Error in clearGroupChats: ${error.message}`);
    }
}

// Helper: sleep function
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

process.on('SIGINT', async () => {
    log('👋 Shutting down gracefully...');
    await client.destroy();
    process.exit(0);
});

log('🚀 Starting WhatsApp Auto-Clearer...');
setTimeout(() => client.initialize(), 8000);
