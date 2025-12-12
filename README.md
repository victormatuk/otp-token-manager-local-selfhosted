# 🔐 OTP Token Manager

> A modern, secure, and beautiful web application for managing TOTP (Time-based One-Time Password) tokens for Two-Factor Authentication (2FA/MFA). 100% local, zero-cloud, with military-grade encryption.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.8+](https://img.shields.io/badge/python-3.8+-3776AB.svg?logo=python&logoColor=white)](https://www.python.org/downloads/)
[![Flask](https://img.shields.io/badge/flask-3.0.0-000000.svg?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLCipher](https://img.shields.io/badge/SQLCipher-AES--256-red.svg)](https://www.zetetic.net/sqlcipher/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com/)

**🌟 100% Local • 🔒 AES-256 Encrypted • 🎨 Modern UI • 📱 Mobile First**

---

## ✨ Features

### 🔐 **Security First**
- ✅ **AES-256 Encryption** with SQLCipher
- ✅ **Per-user isolated databases** (`{username}_tokens.db`)
- ✅ **PBKDF2-SHA256** key derivation (256,000 iterations)
- ✅ **Secure sessions** (HttpOnly, SameSite, HTTPS-only)
- ✅ **No external connections** - 100% local

### 🎫 **Token Management**
- ✅ **Add tokens manually** or via QR code
- ✅ **Edit & delete** tokens
- ✅ **Real-time TOTP codes** (30-second refresh)
- ✅ **Auto-update toggle** (smooth updates without flickering)
- ✅ **Copy to clipboard** with visual feedback
- ✅ **Search/filter** tokens in real-time
- ✅ **Import/Export** JSON backup

### 📷 **QR Code Scanner (3 Methods)**
- ✅ **Camera** - Real-time scanning via WebRTC
- ✅ **Upload** - Drag & drop or file picker
- ✅ **Paste** - From clipboard (Ctrl+V)

### 🎨 **Modern UI/UX**
- ✅ **Beautiful design** inspired by modern web apps (Lovable-like)
- ✅ **SVG icons** (20+ scalable icons, zero emojis)
- ✅ **Toast notifications** with smooth animations
- ✅ **Progress bar** with visual countdown & warning states
- ✅ **Mobile First** responsive design (375px → ∞)
- ✅ **Accessible** (WCAG 2.1 compliant, ARIA labels, keyboard navigation)
- ✅ **Dark mode ready** (CSS variables prepared for easy theming)
- ✅ **Smooth animations** (card stagger, modal spring, toast slide)

---

## 📸 Screenshots

<div align="center">

### 📱 Login Screen
<img src="https://via.placeholder.com/800x500/3b82f6/ffffff?text=Clean+Authentication+Interface" alt="Login" width="600"/>

*Clean and secure authentication with per-user encrypted databases*

---

### 🎯 Dashboard - Token Management
<img src="https://via.placeholder.com/800x500/3b82f6/ffffff?text=Modern+Dashboard+with+Live+OTP+Codes" alt="Dashboard" width="600"/>

*Modern card-based layout with real-time TOTP codes and smooth auto-update*

---

### 📷 QR Code Scanner
<img src="https://via.placeholder.com/800x500/3b82f6/ffffff?text=3+Methods%3A+Camera+%7C+Upload+%7C+Paste" alt="QR Scanner" width="600"/>

*Three flexible methods: camera scan, file upload, or clipboard paste*

</div>

---

## 🛠️ Tech Stack

### Backend
- **Python 3.8+** - Modern Python features
- **Flask 3.0.0** - Lightweight web framework
- **SQLCipher** - AES-256 encrypted SQLite
- **pyotp 2.9.0** - TOTP generation and validation

### Frontend
- **Vanilla JavaScript** - No frameworks, pure performance
- **Modern CSS** - CSS Variables, Grid, Flexbox
- **jsQR** - Browser-based QR code scanning
- **SVG Icons** - Crisp, scalable icons

### Security
- **PBKDF2-SHA256** - 256,000 iterations
- **Session Management** - Secure cookies (HttpOnly, SameSite)
- **HTTPS Enforced** - Self-signed certs auto-generated
- **SQL Injection Protection** - Parameterized queries

---

## 🚀 Quick Start

### Option A: Docker (Recommended)

**Requirements:** Docker & Docker Compose

```bash
# Clone the repository
git clone https://github.com/yourusername/otp-token-manager.git
cd otp-token-manager

# Start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

**Access:** https://localhost:5000

> ⚠️ **First Time:** Browser will warn about self-signed certificate. Click "Advanced" → "Proceed to localhost" (safe for local use).

📖 [Full Docker documentation](DOCKER.md)

---

### Option B: Local Installation (Python)

#### 1️⃣ Install System Dependencies

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install python3 python3-pip python3-dev libsqlcipher-dev libssl-dev
```

**Fedora/RHEL:**
```bash
sudo dnf install python3 python3-pip python3-devel sqlcipher-devel openssl-devel
```

**macOS (Homebrew):**
```bash
brew install python sqlcipher openssl
```

#### 2️⃣ Clone & Setup

```bash
# Clone repository
git clone https://github.com/yourusername/otp-token-manager.git
cd otp-token-manager

# Run installation script
chmod +x install.sh
./install.sh

# Or manually:
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

#### 3️⃣ Run Application

```bash
# Quick start
./start.sh

# Or manually
source venv/bin/activate
python app.py
```

**Access:** https://127.0.0.1:5000

> ⚠️ **Note:** Self-signed certificate warnings are expected. Click "Advanced" → "Proceed" in your browser.

---

## 📖 Usage Guide

### First Time Setup

1. **Start the application** (see Quick Start above)
   - SSL certificates (`certs/cert.pem` and `certs/key.pem`) are **auto-generated** on first run
   - Uses `openssl` to create self-signed certificate (valid for 365 days)
   
2. **Open browser** and navigate to `https://127.0.0.1:5000`
   - ⚠️ Browser will show security warning (expected for self-signed certificates)
   - Click "Advanced" → "Proceed to 127.0.0.1" or "Accept Risk and Continue"
   - This is **safe for local use** - the warning is normal for self-signed certs
   
3. **Create your account:**
   - Enter a **username** (lowercase letters only, e.g., "john")
   - Enter a **strong password** (min 12 characters recommended)
   - Your encrypted database will be created automatically at `data/{username}_tokens.db`
   
4. **⚠️ CRITICAL:** Save your password securely!
   - Lost passwords = lost tokens (no recovery possible)
   - Consider using a password manager
   - Database is encrypted with AES-256 using your password

### Login

- Use the same username and password
- Each user has a separate encrypted database
- Session timeout: 1 hour

### Adding Tokens

#### Method 1: Manual Entry
1. Click **"+ Add"** button
2. Enter service name (e.g., "Google", "GitHub")
3. Paste the Base32 secret key
4. Click **"Add"**

#### Method 2: QR Code Camera
1. Click **"Camera"** button
2. Allow camera access
3. Point at QR code
4. Token auto-added ✅

#### Method 3: QR Code Upload
1. Click **"Upload"** button
2. Drag & drop or select image file
3. Token auto-added ✅

#### Method 4: Clipboard Paste
1. Copy QR code image or `otpauth://` URI
2. Click **"Paste"** button
3. Press Ctrl+V (Cmd+V on Mac)
4. Token auto-added ✅

### Managing Tokens

- **Copy Code:** Click the 6-digit code (auto-copies to clipboard)
- **Edit Token:** Click pencil icon → modify → Save
- **Delete Token:** Click trash icon → Confirm
- **Search:** Type in search box to filter tokens
- **Auto-Update:** Toggle switch to enable/disable automatic refresh

### Import/Export

**Export:**
1. Click **Export** icon (download arrow)
2. JSON file downloads with all tokens

**Import:**
1. Click **Import** icon (upload arrow)
2. Select JSON file
3. Review tokens to import
4. Click **"Import"** → Done ✅

---

## 🔒 Security

### Encryption
- **Algorithm:** AES-256-CBC via SQLCipher
- **Key Derivation:** PBKDF2-SHA256 with 256,000 iterations
- **Per-User DBs:** Each user has isolated encrypted database
- **Zero Trust:** Passwords never stored, only used for encryption

### Session Management
- **Secure Cookies:** HttpOnly, SameSite=Lax, Secure flag
- **Timeout:** 1-hour automatic session expiration
- **HTTPS Only:** Production mode enforces HTTPS

### Best Practices
- ✅ Use **strong, unique passwords** (min 12 characters)
- ✅ Keep application on **trusted local network only**
- ✅ Regular **backups** of `data/` directory
- ✅ **Never expose** directly to internet without reverse proxy
- ✅ Use **HTTPS** in production (nginx/Apache recommended)
- ⚠️ Lost password = lost tokens (no recovery possible)

### Security Features
- Username validation (lowercase only, prevents path traversal)
- SQL injection protection (parameterized queries)
- DoS protection (URI length limits, param count limits)
- Secret validation before storage (invalid secrets rejected)

---

## 📂 Project Structure

```
otp-token-manager/
├── 📄 app.py                     # Flask backend (520 lines)
│   ├── 🔐 SQLCipher setup        # AES-256 database encryption
│   ├── 🌐 API endpoints          # REST API for token CRUD
│   ├── 🔑 Session management     # Secure user authentication
│   └── 🔒 HTTPS setup            # Auto-generated SSL certs
│
├── 📁 static/                    # Frontend assets
│   ├── 📄 index.html             # Single-page app (230 lines)
│   │   ├── 🎯 Login screen       # Per-user authentication
│   │   ├── 📊 Dashboard          # Token cards + header
│   │   └── 🎭 Modals             # Add/Edit/QR/Import/Settings
│   │
│   ├── 🎨 style.css              # Modern design system (450 lines)
│   │   ├── 🎨 CSS variables      # 60+ design tokens (colors, spacing, shadows)
│   │   ├── 🧩 Components         # Buttons, cards, inputs, modals
│   │   ├── ✨ Animations         # Fade-in, slide-up, toast, pulse
│   │   └── 📱 Responsive         # Mobile-first (375px → desktop)
│   │
│   └── ⚙️ script.js              # Frontend logic (960 lines)
│       ├── 🔐 Authentication     # Login/logout with sessions
│       ├── 🎫 Token CRUD         # Add/edit/delete with validation
│       ├── 📷 QR scanner         # Camera/upload/paste methods
│       ├── 🔄 Auto-update        # Smart incremental updates
│       ├── 🔍 Search             # Real-time filter
│       ├── 📥📤 Import/Export    # JSON backup/restore
│       └── 🍞 Toast system       # Beautiful notifications
│
├── 📄 requirements.txt           # Python dependencies
│   ├── Flask 3.0.0               # Web framework
│   ├── pysqlcipher3 1.2.0        # Encrypted SQLite
│   ├── pyotp 2.9.0               # TOTP generation
│   ├── Flask-CORS 4.0.0          # CORS headers
│   ├── qrcode 7.4.2              # QR generation (export)
│   └── Pillow 10.1.0             # Image processing
│
├── 🐳 docker-compose.yml         # Docker Compose setup
├── 🔧 install.sh                 # Local installation helper
├── 🚀 start.sh                   # Quick start script
├── 📜 LICENSE                    # MIT License
├── 📖 README.md                  # This documentation
├── 🐳 DOCKER.md                  # Docker guide
├── 📖 QUICKSTART.md              # Quick usage guide
├── 🤖 .github/
│   └── copilot-instructions.md   # AI coding assistant guide
│
├── 📁 data/                      # User databases (gitignored)
│   └── {username}_tokens.db      # Per-user encrypted database
│
└── 🔒 certs/                     # SSL certificates (auto-generated)
    ├── cert.pem                  # Self-signed certificate
    └── key.pem                   # Private key
```

**Stats:**
- **Backend:** ~520 lines Python (Flask + SQLCipher)
- **Frontend:** ~1,640 lines (HTML + CSS + JS)
- **Total:** ~2,160 lines of code
- **Dependencies:** 6 Python packages
- **Database:** SQLite with AES-256 encryption
- **No external APIs** - 100% local operation

---

## 🐛 Troubleshooting

### Installation Issues

#### `pysqlcipher3` installation fails
```bash
# Ubuntu/Debian
sudo apt-get install build-essential libsqlcipher-dev libssl-dev

# Fedora/RHEL
sudo dnf install gcc gcc-c++ sqlcipher-devel openssl-devel

# macOS
brew install sqlcipher openssl
export LDFLAGS="-L$(brew --prefix openssl)/lib"
export CPPFLAGS="-I$(brew --prefix openssl)/include"
```

### Authentication Issues

#### "Password incorrect" error
- Check for extra spaces in username/password
- Username must be lowercase letters only
- If password lost, delete `data/{username}_tokens.db` (⚠️ data loss)

### Camera Issues

#### QR scanner doesn't start
- **Browser permissions:** Allow camera access in browser settings
- **HTTPS required:** Camera API needs HTTPS or localhost
- **Browser support:** Use Chrome/Firefox (Safari limited)
- **Hardware:** Check if camera is available/working

#### QR code not detected
- Ensure good lighting
- Hold QR code steady
- Try different distance/angle
- Verify QR code is valid `otpauth://` URI

### Functionality Issues

#### OTP codes not updating
- **Reload page:** Press F5 or Ctrl+R
- **System clock:** Ensure clock is synchronized (use NTP)
- **Auto-update:** Check if toggle is enabled
- **Browser:** Try different browser

#### Import/Export not working
- **File format:** Must be valid JSON
- **File size:** No practical limit, but keep reasonable
- **Permissions:** Check browser download folder permissions

### Docker Issues

#### Container won't start
```bash
# Check logs
docker-compose logs otp-manager

# Rebuild image
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### Port 5000 already in use
```yaml
# Edit docker-compose.yml
ports:
  - "5001:5000"  # Change external port
```

---

## 💾 Backup & Restore

### Manual Backup

```bash
# Backup entire data directory
cp -r data/ data_backup_$(date +%Y%m%d)/

# Or specific user
cp data/username_tokens.db backups/
```

### Using Export Feature
1. Login to application
2. Click **Export** button
3. Save JSON file securely
4. Import later from JSON

> 🔒 **Important:** Backups preserve encryption. You need the same password to access.

### Automated Backups (Cron)

```bash
# Add to crontab: daily backup at 2 AM
0 2 * * * cd /path/to/otp-token-manager && tar -czf backups/data_$(date +\%Y\%m\%d).tar.gz data/
```

---

## 🚀 Production Deployment

### Reverse Proxy with Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name otp.yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass https://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Using Systemd Service

```ini
# /etc/systemd/system/otp-manager.service
[Unit]
Description=OTP Token Manager
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/otp-token-manager
Environment="FLASK_ENV=production"
ExecStart=/opt/otp-token-manager/venv/bin/python app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable otp-manager
sudo systemctl start otp-manager
```

---

## 🎯 Roadmap

Future features planned:

- [ ] 🌙 **Dark Mode** - Toggle between light/dark themes
- [ ] 📂 **Categories/Tags** - Organize tokens by category
- [ ] 🎨 **Custom Themes** - User-defined color schemes
- [ ] 🔄 **Drag & Drop** - Reorder tokens
- [ ] 📊 **Usage Statistics** - Track token usage
- [ ] 🔐 **Biometric Auth** - WebAuthn support
- [ ] 📱 **PWA** - Install as mobile app
- [ ] ☁️ **Optional Cloud Sync** - Encrypted cloud backup
- [ ] 🖼️ **Export QR Codes** - Generate QR for each token
- [ ] 🔔 **Expiration Alerts** - Notification before code expires

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

### How to Contribute

1. **Fork** the repository
2. **Clone** your fork: `git clone https://github.com/yourusername/otp-token-manager.git`
3. **Create** a feature branch: `git checkout -b feature/amazing-feature`
4. **Make** your changes and **test** thoroughly
5. **Commit** your changes: `git commit -m "Add amazing feature"`
6. **Push** to your fork: `git push origin feature/amazing-feature`
7. **Open** a Pull Request with a clear description

### Development Guidelines

- ✅ **Python:** Follow PEP 8, use type hints where applicable
- ✅ **JavaScript:** Modern ES6+, avoid jQuery or frameworks
- ✅ **CSS:** Use CSS variables for theming, mobile-first approach
- ✅ **Security:** Never compromise encryption or session security
- ✅ **Testing:** Test all authentication and CRUD flows
- ✅ **Documentation:** Update README and inline comments

### Found a Bug?

Open an [issue](https://github.com/yourusername/otp-token-manager/issues) with:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- System info (OS, browser, Python version)

---

## 🙏 Acknowledgments

- **SQLCipher** - Database encryption
- **pyotp** - TOTP implementation
- **jsQR** - Browser-based QR scanning
- **Flask** - Web framework
- **Feather Icons** - Icon inspiration

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

**TL;DR:** You can use, modify, and distribute this software freely. Just keep the copyright notice.

---

## ⭐ Show Your Support

If you find this project useful, please consider:

- ⭐ **Star** this repository
- 🐛 **Report** bugs and suggest features
- 🤝 **Contribute** code or documentation
- 📢 **Share** with others who need it

---

<div align="center">

**Made with ❤️ for privacy and security**

[Report Bug](https://github.com/yourusername/otp-token-manager/issues) · [Request Feature](https://github.com/yourusername/otp-token-manager/issues) · [Documentation](https://github.com/yourusername/otp-token-manager/wiki)

</div>

## 🙏 Acknowledgments

- **Flask** - Lightweight Python web framework
- **SQLCipher** - Encrypted SQLite implementation
- **pyotp** - Python TOTP library
- **jsQR** - Pure JavaScript QR code reader
- **Feather Icons** - Beautiful open-source icons (inspiration)

---

## 📞 Support

- 🐛 **Issues:** [GitHub Issues](https://github.com/yourusername/otp-token-manager/issues)
- 📧 **Email:** your.email@example.com
- 💬 **Discussions:** [GitHub Discussions](https://github.com/yourusername/otp-token-manager/discussions)

---

## 🗺️ Roadmap

- [ ] 🌙 Dark mode toggle
- [ ] 📂 Token categories/tags
- [ ] 🔄 Drag & drop reorder
- [ ] 🖼️ Individual QR code export
- [ ] 📱 Progressive Web App (PWA)
- [ ] 🔐 WebAuthn/biometric support
- [ ] ☁️ Optional cloud sync
- [ ] 📊 Usage statistics
- [ ] 🎨 Custom themes
- [ ] 🔔 Expiration notifications

---

<div align="center">

**Built with ❤️ for secure token management**

⭐ Star this repo if you find it useful!

[Report Bug](https://github.com/yourusername/otp-token-manager/issues) · [Request Feature](https://github.com/yourusername/otp-token-manager/issues) · [Documentation](https://github.com/yourusername/otp-token-manager/wiki)

</div>
