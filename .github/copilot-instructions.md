# OTP Token Manager - Copilot Instructions

## Project Overview

A secure web application for managing TOTP (Time-based One-Time Password) tokens for 2FA/MFA authentication. Users authenticate with username/password, then manage encrypted OTP tokens in a per-user SQLCipher database.

**Core Purpose**: Local-only, zero-network OTP management with strong encryption and browser-based QR code scanning.

## Architecture & Data Flow

### Per-User Encrypted Databases
- **Key insight**: Each user has **separate SQLite database** (`{username}_tokens.db`) encrypted with SQLCipher
- Database password = user login password (never stored)
- Encryption: AES-256 + PBKDF2-SHA256 (256,000 iterations) - see [app.py#L45-L65](app.py#L45-L65)
- Location: `data/` directory (Docker: `/app/data`)

### Session Management
- Flask sessions store `authenticated=true`, `username`, `password` (in-memory only)
- Sessions destroyed on logout (`session.clear()`)
- HTTPS-only with Secure + SameSite + HttpOnly cookies - see [app.py#L18-L24](app.py#L18-L24)

### TOTP Token Lifecycle
1. **Add**: Parse otpauth:// URI or manual Base32 secret → validate with `pyotp.TOTP()` → store in user DB
2. **Display**: Query tokens, generate current OTP via `pyotp.TOTP(secret).now()`, calculate 30s countdown
3. **Export/Import**: JSON format with `name`, `secret`, `created_at` - validates each secret before import - see [app.py#L430-L490](app.py#L430-L490)

## Key Implementation Patterns

### API Authentication
All `/api/*` endpoints check `session.get('authenticated')` first. No token expiry—reliant on session cookie and logout.
```python
if not session.get('authenticated'):
    return jsonify({'error': 'Não autenticado'}), 401
```

### OTP URI Parsing
Handles `otpauth://totp/` URIs with issuer:label parsing - see [app.py#L383-L425](app.py#L383-L425). Manual URL parsing (no stdlib conflicts), param limit of 10 for DoS protection.

### Password Change Flow (Critical!)
1. Open old DB with current password
2. Execute `PRAGMA rekey = 'new_password'` **on old connection**
3. Close connections (don't verify with new password first)
See [app.py#L153-L210](app.py#L153-L210) - this is a fragile pattern; rekey must happen before closing.

### Frontend State Management
- `tokens[]` array holds current state (id, name, secret, current_otp, time_remaining)
- Auto-update interval refreshes `/api/tokens` every 1-2 seconds when enabled
- Search filters by token name in-memory (no server-side filtering)

## Project Structure

```
app.py                 Flask app (520 lines) - all endpoints, DB logic, HTTPS setup
static/
  script.js           Frontend (870 lines) - UI, fetch calls, QR scanning, import/export
  index.html          Single-page app structure
  style.css           Responsive design
requirements.txt      pyotp, pysqlcipher3, flask, Flask-CORS, qrcode, Pillow
docker-compose.yml    Python 3.11 + SQLCipher system libs
data/                 Per-user databases (git-ignored)
certs/                Self-signed HTTPS certs (auto-generated)
```

## Common Tasks

### Adding a Feature Requiring Database Changes
- Modify `/api/tokens` POST/PUT/DELETE or create new endpoint
- DB schema is created in `get_db_connection()` if missing - `tokens` table only
- Always validate secrets with `pyotp.TOTP(secret).now()` before storing
- Use parameterized queries (`?` placeholders) to prevent SQL injection

### QR Code Scanning Workflow
- Frontend: Canvas + jsQR library (in index.html) captures camera → extracts otpauth:// URI
- Backend: `/api/parse-qr` validates URI → returns `{name, secret}` 
- Frontend: User confirms, then POSTs to `/api/tokens` to save

### Testing Locally
```bash
./install.sh          # Create venv, install deps (requires sudo for SQLCipher system libs)
./start.sh            # Run on https://127.0.0.1:5000 (self-signed cert warnings expected)
# Or: docker-compose up -d
```

### Browser Compatibility Notes
- Camera access requires HTTPS (or localhost)
- QR scanning needs Chrome/Firefox (Safari limited)
- SQLCipher is Python-side only; all client-side crypto is browser native

## Critical Security Details

1. **Never log secrets**: OTP secrets are sensitive; never log them to console or files
2. **HTTPS enforcement**: `if not request.is_secure` check in production mode - see [app.py#L95-L97](app.py#L95-L97)
3. **Username validation**: Only lowercase letters, no numbers/spaces - prevents directory traversal - see [app.py#L35-L39](app.py#L35-L39)
4. **Password escape**: Manual `replace("'", "''")` for SQLCipher PRAGMA key - see [app.py#L57-L58](app.py#L57-L58)
5. **Session timeout**: 1 hour max - see [app.py#L20](app.py#L20)

## Debugging Tips

- **"Senha incorreta"**: Check username validation (lowercase only)
- **QR parse fails**: Verify otpauth:// prefix and `secret` param present
- **Import errors**: Each secret validated individually; errors collected but not transactional
- **Docker SQLCipher issues**: `apt-get install libsqlcipher-dev libssl-dev` required (see docker-compose.yml)

## Dependencies & Versions
- Flask 3.0.0 (routing, sessions, JSON responses)
- pyotp 2.9.0 (TOTP generation, secret validation)
- pysqlcipher3 1.2.0 (encrypted SQLite, requires system libsqlcipher-dev)
- qrcode 7.4.2 + Pillow 10.1.0 (QR code generation for export)
- Flask-CORS 4.0.0 (hardcoded localhost only - see [app.py#L26-L29](app.py#L26-L29))
