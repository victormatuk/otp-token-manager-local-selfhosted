# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-12

### 🎉 Initial Release

Complete OTP Token Manager with modern UI and robust security.

### ✨ Added

#### Security
- AES-256 encryption via SQLCipher
- PBKDF2-SHA256 key derivation (256k iterations)
- Per-user isolated encrypted databases
- Secure session management (HttpOnly, SameSite, HTTPS-only)
- SQL injection protection via parameterized queries
- Username validation (path traversal prevention)
- DoS protection (URI/param limits)

#### Token Management
- Add tokens manually or via QR code
- Edit token name and secret
- Delete tokens with confirmation
- Real-time TOTP code generation (30s refresh)
- Visual countdown timer with progress bar
- Copy to clipboard with toast notification
- Auto-update toggle (smooth updates without flickering)
- Search/filter tokens in real-time

#### QR Code Scanner (3 Methods)
- **Camera**: WebRTC real-time scanning
- **Upload**: Drag & drop or file picker
- **Paste**: Clipboard support (Ctrl+V)
- Smart URI parsing with issuer:label extraction
- Base32 secret validation before storage

#### Import/Export
- Export all tokens to JSON
- Import from JSON with validation
- Individual token error reporting
- Duplicate detection

#### UI/UX
- Modern design system with CSS variables
- 50+ design tokens (colors, spacing, typography)
- SVG icons (20+ icons, no emojis)
- Smooth animations and transitions
- Toast notifications for all actions
- Responsive design (mobile, tablet, desktop)
- WCAG 2.1 accessible (ARIA labels, keyboard navigation)
- Dark mode ready (CSS variables prepared)

#### Components
- 4 button variants (primary, secondary, ghost, icon)
- Modern input fields with focus states
- Modal dialogs with backdrop blur
- Token cards with hover effects
- Progress bars with warning states
- Loading skeletons

#### Developer Experience
- Docker Compose setup
- Installation scripts (`install.sh`, `start.sh`)
- Self-signed HTTPS certificates (auto-generated)
- Comprehensive documentation
- GitHub Copilot instructions

### 📚 Documentation
- Comprehensive README with screenshots
- Docker documentation (DOCKER.md)
- Security policy (SECURITY.md)
- Contributing guidelines (CONTRIBUTING.md)
- MIT License
- Quick start guide
- Troubleshooting section
- Production deployment guide

### 🔧 Technical Stack
- Python 3.8+ with Flask 3.0.0
- SQLCipher for encrypted SQLite
- pyotp 2.9.0 for TOTP generation
- jsQR for browser-based QR scanning
- Vanilla JavaScript (no frameworks)
- Modern CSS with Grid and Flexbox

### 📦 Deployment
- Docker support with docker-compose.yml
- Systemd service example
- Nginx reverse proxy configuration
- Automated backup scripts

---

## [Unreleased]

### 🗺️ Planned Features
- Dark mode toggle
- Token categories/tags
- Drag & drop reorder
- Individual QR code export
- Progressive Web App (PWA)
- WebAuthn/biometric support
- Optional cloud sync
- Usage statistics
- Custom themes
- Expiration notifications

---

## Version History

### Version Numbering
- **Major (X.0.0)**: Breaking changes, major features
- **Minor (1.X.0)**: New features, backwards compatible
- **Patch (1.0.X)**: Bug fixes, minor improvements

### Support Policy
- Latest version: Full support
- Previous major: Security updates only
- Older versions: Community support

---

**Legend:**
- 🎉 Major release
- ✨ New features
- 🐛 Bug fixes
- 🔒 Security updates
- 📚 Documentation
- 🔧 Technical improvements
- ⚠️ Breaking changes
- 🗑️ Deprecated features

---

[1.0.0]: https://github.com/yourusername/otp-token-manager/releases/tag/v1.0.0
[Unreleased]: https://github.com/yourusername/otp-token-manager/compare/v1.0.0...HEAD
