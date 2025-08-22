#!/usr/bin/env node

/**
 * Network Test Script for PupTrack
 * Tests backend connectivity and provides troubleshooting steps
 */

const http = require('http');
const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

function testBackendConnection(host, port = 3000) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: host,
      port: port,
      path: '/api/health',
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          resolve({ success: true, status: res.statusCode, data: response });
        } catch (e) {
          resolve({ success: false, error: 'Invalid JSON response' });
        }
      });
    });

    req.on('error', (error) => {
      resolve({ success: false, error: error.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ success: false, error: 'Request timeout' });
    });

    req.end();
  });
}

async function runNetworkTests() {
  console.log('🔍 Running Network Tests for PupTrack...\n');

  const localIP = getLocalIP();
  console.log(`📍 Your local IP address: ${localIP}`);
  console.log(`🌐 Testing backend connectivity...\n`);

  const tests = [
    { name: 'localhost', host: 'localhost' },
    { name: '127.0.0.1', host: '127.0.0.1' },
    { name: 'local IP', host: localIP },
    { name: '0.0.0.0', host: '0.0.0.0' }
  ];

  for (const test of tests) {
    console.log(`Testing ${test.name}...`);
    const result = await testBackendConnection(test.host);
    
    if (result.success) {
      console.log(`✅ ${test.name}: Connected successfully`);
      console.log(`   Status: ${result.status}`);
      console.log(`   Message: ${result.data?.message || 'OK'}`);
    } else {
      console.log(`❌ ${test.name}: ${result.error}`);
    }
    console.log('');
  }

  console.log('📋 Configuration Summary:');
  console.log(`   Use this IP for mobile: ${localIP}`);
  console.log(`   Backend URL: http://${localIP}:3000`);
  console.log(`   Update .env with: EXPO_PUBLIC_API_SERVER_IP=${localIP}`);
  console.log('');
  console.log('🚀 Next steps:');
  console.log('   1. Update your .env file with the IP above');
  console.log('   2. Ensure both devices are on the same WiFi');
  console.log('   3. Start backend: npm run backend');
  console.log('   4. Test from phone browser: http://' + localIP + ':3000/api/health');
}

// Run tests if called directly
if (require.main === module) {
  runNetworkTests().catch(console.error);
}

module.exports = { getLocalIP, testBackendConnection, runNetworkTests };
