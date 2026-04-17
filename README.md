# WhatsApp Group Cleaner 🧹

A Node.js application that automatically clears messages from specified WhatsApp groups. Run it as a one-time cleanup or schedule it as a background service on Windows or Linux.

---

## Features

- **Targeted group clearing** — specify exactly which groups you want cleaned
- **Scheduled cleaning** — set a frequency and let it run automatically as a service
- **Cross-platform** — supports both Windows and Linux
- **Flexible deployment** — run in the foreground or install as a persistent background service
- **WhatsApp Web integration** — powered by [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js)

---

## Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- npm (comes with Node.js)
- A WhatsApp account

---

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/YOUR_USERNAME/whatsapp-group-cleaner.git
   cd whatsapp-group-cleaner
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the application**

   Open `whatsapp_cleaner.js` and edit the configuration at the top of the file:

   ```js
   const TARGET_GROUPS = [
     "Group Name One",
     "Group Name Two"
   ];

   const INTERVAL_HOURS = 24; // How often to run (when using as a service)
   ```

---

## Usage

### Option 1 — Run in the foreground

Best if your computer is always on and you want to keep an eye on the process.

```bash
node whatsapp_cleaner.js
```

On first run, a QR code will appear in the terminal. Scan it with your WhatsApp mobile app to authenticate.

> Your session is saved in `.wwebjs_auth/` so you won't need to scan the QR code again on subsequent runs.

---

### Option 2 — Run as a background service

Best for automated, scheduled cleaning without keeping a terminal open.

#### Windows

**Install the service:**
```bash
node install-service.js
```

**Uninstall the service:**
```bash
node uninstall-service.js
```

The service will start automatically on system boot and run at the configured interval.

#### Linux

**Install the service:**
```bash
sudo node install-service.js
```

**Uninstall the service:**
```bash
sudo node uninstall-service.js
```

You can verify the service is running with:
```bash
systemctl status whatsapp-cleaner
```

---

## How It Works

1. The app launches a headless WhatsApp Web session using your scanned credentials.
2. It fetches all your chats and filters for the groups you've specified.
3. For each matched group, it clears all messages.
4. If running as a service, it repeats this process at your configured interval.

---

## Important Notes

- **Clearing is permanent.** Deleted messages cannot be recovered.
- **You must be an admin** of the groups you want to clear, or have sufficient permissions.
- **First-time setup requires scanning a QR code.** Keep the terminal visible on first launch.
- Do not share or commit the `.wwebjs_auth/` or `.wwebjs_cache/` folders — they contain your session credentials.

---

## File Structure

```
.
├── whatsapp_cleaner.js     # Main application
├── install-service.js      # Service installer (Windows & Linux)
├── uninstall-service.js    # Service uninstaller
├── package.json
├── requirements.txt        # Additional notes/dependencies
├── .wwebjs_auth/           # Auth session (auto-generated, do not share)
└── .wwebjs_cache/          # Browser cache (auto-generated)
```

---

## Troubleshooting

| Issue | Fix |
|---|---|
| QR code not appearing | Delete `.wwebjs_auth/` and restart the app |
| Group not being cleared | Double-check the group name matches exactly (case-sensitive) |
| Service not starting | Check logs — Windows: Event Viewer, Linux: `journalctl -u whatsapp-cleaner` |
| Session keeps expiring | Ensure `.wwebjs_auth/` is not being deleted between runs |

---

## License

MIT — do whatever you like with it.
