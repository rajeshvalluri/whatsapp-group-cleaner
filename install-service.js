/**
 * Install WhatsApp Cleaner as a Windows Service
 * Run this ONCE to register the service:  node install-service.js
 */

const Service = require('node-windows').Service;
const path = require('path');

const svc = new Service({
    name: 'WhatsApp Group Cleaner',
    description: 'Automatically clears WhatsApp group chats every 2 hours',
    script: path.join(__dirname, 'whatsapp_cleaner.js'),
    nodeOptions: [],
    wait: 2,        // Seconds to wait before restarting on crash
    grow: 0.25,     // Backoff growth factor on repeated crashes
});

svc.on('install', () => {
    console.log('✅ Service installed successfully!');
    console.log('🚀 Starting service...');
    svc.start();
});

svc.on('start', () => {
    console.log('✅ Service started!');
    console.log('');
    console.log('💡 Useful commands:');
    console.log('   Stop service:      node uninstall-service.js');
    console.log('   View logs:         Check logs/ folder in this directory');
    console.log('   Service manager:   Open services.msc');
});

svc.on('alreadyinstalled', () => {
    console.log('⚠️  Service is already installed!');
    console.log('   To reinstall, run: node uninstall-service.js first');
});

svc.on('error', (err) => {
    console.error('❌ Error:', err);
});

console.log('📦 Installing WhatsApp Group Cleaner as Windows service...');
svc.install();
