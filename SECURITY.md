# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | :white_check_mark: |
| < 1.0   | :x:                |

## Security Features

### Encryption
- **AES-256-CBC** via SQLCipher
- **PBKDF2-SHA256** key derivation (256,000 iterations)
- Per-user isolated encrypted databases
- No password storage (only used for encryption key)

### Session Security
- HttpOnly cookies (prevents XSS)
- SameSite=Lax (CSRF protection)
- Secure flag (HTTPS only)
- 1-hour automatic timeout

### Input Validation
- Username: lowercase letters only (path traversal prevention)
- SQL injection protection via parameterized queries
- Secret validation via pyotp before storage
- DoS protection: URI length limits, parameter count limits

### HTTPS
- Self-signed certificates auto-generated
- HTTPS enforced in production mode
- Certificate location: `certs/` (git-ignored)

## Reporting a Vulnerability

**DO NOT** report security vulnerabilities through public GitHub issues.

### How to Report

1. **Email:** Send details to your.security@example.com
2. **Include:**
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

### What to Expect

- **Initial Response:** Within 48 hours
- **Status Update:** Within 7 days
- **Fix Timeline:** Depends on severity
  - Critical: 1-7 days
  - High: 7-14 days
  - Medium: 14-30 days
  - Low: 30-90 days

### Disclosure Policy

- We follow **coordinated disclosure**
- Security advisories published after fix is released
- Credit given to reporter (unless anonymous preferred)

## Security Best Practices

### For Users

✅ **DO:**
- Use strong, unique passwords (12+ characters)
- Keep application on trusted local network only
- Regular backups of encrypted databases
- Update to latest version regularly
- Use HTTPS in production (reverse proxy)

❌ **DON'T:**
- Expose directly to internet without reverse proxy
- Share your database password
- Use weak/common passwords
- Disable HTTPS in production
- Store database password in plain text

### For Developers

✅ **DO:**
- Review code for SQL injection vulnerabilities
- Validate all user inputs
- Use parameterized queries
- Keep dependencies updated
- Test authentication/authorization
- Follow OWASP guidelines

❌ **DON'T:**
- Store passwords in code/config
- Log sensitive data (passwords, secrets)
- Use eval() or similar dangerous functions
- Trust user input without validation
- Hardcode secrets

## Known Limitations

### By Design
- **No password recovery:** Lost password = lost data (by design for security)
- **Local only:** No cloud sync (zero-trust architecture)
- **Self-signed certs:** Browser warnings expected in local mode

### Attack Vectors Considered

| Attack Vector | Mitigation |
|---------------|------------|
| SQL Injection | Parameterized queries |
| XSS | HttpOnly cookies, CSP headers |
| CSRF | SameSite cookies, token validation |
| Brute Force | No rate limiting (local use assumed) |
| Path Traversal | Username validation (lowercase only) |
| Session Hijacking | Secure cookies, HTTPS |
| DoS | URI/param limits, input validation |

### Not Mitigated (Local Threat Model)

- **Physical access attacks** - Assumed trusted environment
- **Memory dumps** - Passwords/secrets temporarily in memory
- **Keyloggers** - Cannot protect against local malware
- **Brute force** - No rate limiting (assumes local trusted network)

## Security Checklist for Production

- [ ] Use reverse proxy (nginx/Apache)
- [ ] Valid SSL/TLS certificate (Let's Encrypt)
- [ ] Firewall configured (allow only trusted IPs)
- [ ] Regular automated backups
- [ ] Monitor logs for suspicious activity
- [ ] Keep Python and dependencies updated
- [ ] Set strong `app.secret_key` (not default)
- [ ] Disable debug mode (`FLASK_ENV=production`)
- [ ] Run as non-root user
- [ ] Restrict file permissions (chmod 600 for DB files)

## Updates & Patches

Security updates are prioritized:

```bash
# Check for updates
git fetch origin
git log HEAD..origin/main --oneline

# Update
git pull origin main
pip install -r requirements.txt --upgrade
./start.sh
```

Subscribe to:
- GitHub **Watch** → **Releases only**
- GitHub **Security Advisories**

## Contact

- **Security Email:** your.security@example.com
- **PGP Key:** [Link to public key]
- **Response Time:** 48 hours

---

**Last Updated:** December 2025
