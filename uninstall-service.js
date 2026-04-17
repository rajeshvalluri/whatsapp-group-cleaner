/**
 * Uninstall WhatsApp Cleaner Windows Service
 * Run: node uninstall-service.js
 */

const Service = require('node-windows').Service;
const path = require('path');

const svc = new Service({
    name: 'WhatsApp Group Cleaner',
    script: path.join(__dirname, 'whatsapp_cleaner.js'),
});

svc.on('uninstall', () => {
    console.log('✅ Service uninstalled successfully!');
});

svc.on('error', (err) => {
    console.error('❌ Error:', err);
});

console.log('🛑 Uninstalling WhatsApp Group Cleaner service...');
svc.uninstall();
