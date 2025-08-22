# Network Setup Guide for PupTrack Mobile App

## 🚨 Fixing "Network Request Failed" Error

### **Root Cause**
Your mobile device cannot reach the backend server running on your local machine.

### **Step-by-Step Solution**

#### **1. Find Your Local IP Address**
```bash
# On Linux/Mac:
ip addr show | grep "inet " | grep -v 127.0.0.1

# On Windows:
ipconfig
```

Look for your local network IP (usually starts with 192.168.x.x or 10.x.x.x)

#### **2. Update Environment Configuration**
Create or update your `.env` file with your actual IP:

```bash
# .env file
EXPO_PUBLIC_API_SERVER_IP=192.168.1.44  # Replace with your actual IP
EXPO_PUBLIC_API_PORT=3000
```

#### **3. Ensure Same Network**
- **Both devices must be on the same WiFi network**
- **Disable mobile data** on your phone (use WiFi only)
- **Restart your router** if needed

#### **4. Firewall Configuration**
```bash
# Allow port 3000 through firewall (Linux):
sudo ufw allow 3000

# Windows: Add inbound rule for port 3000
# Mac: System Preferences > Security & Privacy > Firewall
```

#### **5. Test Connection**
1. **Start backend**: `npm run backend`
2. **Test from browser**: `http://192.168.1.44:3000/api/health`
3. **Test from phone**: Open browser and go to `http://192.168.1.44:3000/api/health`

#### **6. Expo Configuration**
In your Expo app, ensure:
- **Metro bundler** is using your IP: `expo start --host 192.168.1.44`
- **Tunnel mode** as fallback: `expo start --tunnel`

### **Troubleshooting Commands**

#### **Check if backend is accessible**
```bash
# From your computer:
curl http://localhost:3000/api/health

# From another device on same network:
curl http://192.168.1.44:3000/api/health
```

#### **Check network connectivity**
```bash
# Ping your computer from phone
ping 192.168.1.44

# Check if port is open
nmap -p 3000 192.168.1.44
```

### **Common Issues & Solutions**

| Issue | Solution |
|-------|----------|
| "Network request failed" | Check IP address and ensure same network |
| Connection timeout | Increase timeout in API client |
| CORS errors | Backend CORS is already configured |
| Firewall blocking | Open port 3000 in firewall settings |

### **Quick Fix Script**
Run this script to automatically configure your network:

```bash
#!/bin/bash
# network-fix.sh

echo "🔧 Fixing network configuration..."

# Get local IP
LOCAL_IP=$(ip route get 1 | awk '{print $7}' | head -1)
echo "Your local IP: $LOCAL_IP"

# Update .env file
echo "EXPO_PUBLIC_API_SERVER_IP=$LOCAL_IP" > .env
echo "EXPO_PUBLIC_API_PORT=3000" >> .env

echo "✅ Updated .env file with IP: $LOCAL_IP"
echo "🚀 Start backend with: npm run backend"
echo "📱 Start Expo with: expo start --host $LOCAL_IP"
```

### **Verification Steps**
1. ✅ Backend starts without errors
2. ✅ Health endpoint accessible from browser
3. ✅ Health endpoint accessible from phone browser
4. ✅ API calls work from mobile app

### **Emergency Fallback**
If all else fails, use Expo's tunnel mode:
```bash
expo start --tunnel
```

This creates a public URL that bypasses local network issues.
