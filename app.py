import os
import secrets
import threading
import hashlib
import binascii
from flask import Flask, request, jsonify, session, g
from flask_cors import CORS
from pysqlcipher3 import dbapi2 as sqlite
import pyotp
import qrcode
import io
import base64
from datetime import datetime, timedelta
from pathlib import Path

app = Flask(__name__, static_folder='static', static_url_path='')
app.secret_key = secrets.token_hex(32)
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = True  # HTTPS only
app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=1)

# CORS configured for localhost only (change as needed for production)
CORS(app, 
    origins=['https://localhost:5000', 'https://127.0.0.1:5000'],
    supports_credentials=True,
    methods=['GET', 'POST', 'PUT', 'DELETE'],
    allow_headers=['Content-Type'])

DB_PATH = os.getenv('DB_PATH', 'otp_tokens.db')
DATA_DIR = os.path.dirname(DB_PATH) or 'data'

# Ensure data directory exists
os.makedirs(DATA_DIR, exist_ok=True)

def validate_username(username):
    """Validates the username: only lowercase letters, one word, no numbers"""
    import re
    if not username:
       return False
    # Only lowercase letters, no numbers, spaces or special characters
    return bool(re.match(r'^[a-z]+$', username))

def get_user_db_path(username):
    """Returns the user's database path"""
    return os.path.join(DATA_DIR, f'{username}_tokens.db')

def get_db_connection(username, password):
    """Gets a connection to the user's encrypted database (thread-safe)
    
    Uses:
    - AES-256 for encryption
    - PBKDF2-SHA256 with 256,000 iterations for key derivation
    - The encryption key is derived only from the user's password
    """
    db_path = get_user_db_path(username)
    
    conn = sqlite.connect(db_path, check_same_thread=False)
    
    # User password - escape quotes to prevent SQL injection
    # PRAGMA doesn't support placeholders, so we do manual escaping
    password_escaped = password.replace("'", "''")
    conn.execute(f"PRAGMA key = '{password_escaped}'")
    
    # Increase SQLCipher PBKDF2 iterations (default is 64000)
    conn.execute("PRAGMA kdf_iter = 256000")
    
    # Verify database is accessible (correct password)
    try:
       conn.execute("SELECT count(*) FROM sqlite_master")
    except sqlite.DatabaseError:
       conn.close()
       return None
    
    # Create table if it doesn't exist
    conn.execute('''
       CREATE TABLE IF NOT EXISTS tokens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          secret TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       )
    ''')
    conn.commit()
    
    return conn

@app.before_request
def before_request():
    """Initialize request context and validate HTTPS"""
    # Enforce HTTPS in production
    if not request.is_secure and os.getenv('FLASK_ENV') == 'production':
       return jsonify({'error': 'HTTPS is required'}), 403
    
    if session.get('authenticated'):
       username = session.get('username')
       password = session.get('password')
       conn = get_db_connection(username, password)
       g.db = conn
       g.username = username
    else:
       g.db = None
       g.username = None

@app.teardown_appcontext
def close_connection(exception):
    """Close connection after each request"""
    db = getattr(g, 'db', None)
    if db is not None:
       db.close()

@app.route('/')
def index():
    """Serve the main page"""
    return app.send_static_file('index.html')

@app.route('/api/auth', methods=['POST'])
def authenticate():
    """Authenticate user with username and password"""
    data = request.json
    username = data.get('username', '').strip().lower()
    password = data.get('password', '')
    
    if not username or not password:
       return jsonify({'error': 'Username and password are required'}), 400
    
    # Validate username
    if not validate_username(username):
       return jsonify({'error': 'Invalid username. Use only lowercase letters, no numbers, no spaces'}), 400
    
    # Test connection to user's database
    conn = get_db_connection(username, password)
    
    if conn is None:
       return jsonify({'error': 'Incorrect password'}), 401
    
    conn.close()
    
    # Create session
    session['authenticated'] = True
    session['username'] = username
    session['password'] = password
    session.permanent = True
    
    return jsonify({'success': True, 'message': 'Successfully authenticated', 'username': username})

@app.route('/api/logout', methods=['POST'])
def logout():
    """End user session"""
    session.clear()
    return jsonify({'success': True})

@app.route('/api/change-password', methods=['POST'])
def change_password():
    """Change user password (requires authentication)"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    data = request.json
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')
    confirm_password = data.get('confirm_password', '')
    
    username = session.get('username')
    
    if not current_password or not new_password or not confirm_password:
       return jsonify({'error': 'All fields are required'}), 400
    
    # Validate current password
    conn = get_db_connection(username, current_password)
    if conn is None:
       return jsonify({'error': 'Current password is incorrect'}), 401
    conn.close()
    
    # Validate new password
    if len(new_password) < 8:
       return jsonify({'error': 'New password must be at least 8 characters'}), 400
    
    if new_password != confirm_password:
       return jsonify({'error': 'Passwords do not match'}), 400
    
    if new_password == current_password:
       return jsonify({'error': 'New password cannot be the same as the old one'}), 400
    
    try:
       # Open database with current password
       old_db_path = get_user_db_path(username)
       old_conn = sqlite.connect(old_db_path, check_same_thread=False)
       current_password_escaped = current_password.replace("'", "''")
       old_conn.execute(f"PRAGMA key = '{current_password_escaped}'")
       old_conn.execute("PRAGMA kdf_iter = 256000")
       
       # Verify access
       old_conn.execute("SELECT count(*) FROM sqlite_master")
       
       # Create new connection with new password
       new_conn = sqlite.connect(old_db_path, check_same_thread=False)
       new_password_escaped = new_password.replace("'", "''")
       new_conn.execute(f"PRAGMA key = '{new_password_escaped}'")
       new_conn.execute("PRAGMA kdf_iter = 256000")
       
       # Re-encrypt database with new key
       # Execute rekey to change encryption key
       old_conn.execute(f"PRAGMA rekey = '{new_password_escaped}'")
       old_conn.commit()
       old_conn.close()
       new_conn.close()
       
       # Update session with new password
       session['password'] = new_password
       session.modified = True
       
       return jsonify({
          'success': True,
          'message': 'Password changed successfully'
       })
    
    except sqlite.DatabaseError as e:
       return jsonify({'error': f'Error changing password: {str(e)}'}), 500
    except Exception as e:
       return jsonify({'error': f'Unexpected error: {str(e)}'}), 500

@app.route('/api/tokens', methods=['GET'])
def get_tokens():
    """List all registered tokens"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    cursor = g.db.cursor()
    cursor.execute('SELECT id, name, secret, created_at FROM tokens ORDER BY name')
    tokens = []
    
    for row in cursor.fetchall():
       token_id, name, secret, created_at = row
       totp = pyotp.TOTP(secret)
       
       tokens.append({
          'id': token_id,
          'name': name,
          'secret': secret,
          'created_at': created_at,
          'current_otp': totp.now(),
          'time_remaining': 30 - (datetime.now().second % 30)
       })
    
    return jsonify({'tokens': tokens})

@app.route('/api/tokens', methods=['POST'])
def add_token():
    """Add a new token"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    data = request.json
    name = data.get('name', '').strip()
    secret = data.get('secret', '').strip()
    
    if not name or not secret:
       return jsonify({'error': 'Name and secret key are required'}), 400
    
    # Validate secret key
    try:
       pyotp.TOTP(secret).now()
    except Exception as e:
       return jsonify({'error': f'Invalid secret key: {str(e)}'}), 400
    
    cursor = g.db.cursor()
    cursor.execute('INSERT INTO tokens (name, secret) VALUES (?, ?)', (name, secret))
    g.db.commit()
    
    token_id = cursor.lastrowid
    
    return jsonify({
       'success': True,
       'id': token_id,
       'message': 'Token added successfully'
    })

@app.route('/api/tokens/<int:token_id>', methods=['PUT'])
def update_token(token_id):
    """Update an existing token"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    data = request.json
    name = data.get('name', '').strip()
    secret = data.get('secret', '').strip()
    
    if not name or not secret:
       return jsonify({'error': 'Name and secret key are required'}), 400
    
    # Validate secret key
    try:
       pyotp.TOTP(secret).now()
    except Exception as e:
       return jsonify({'error': f'Invalid secret key: {str(e)}'}), 400
    
    cursor = g.db.cursor()
    cursor.execute('UPDATE tokens SET name = ?, secret = ? WHERE id = ?', 
                (name, secret, token_id))
    g.db.commit()
    
    if cursor.rowcount == 0:
       return jsonify({'error': 'Token not found'}), 404
    
    return jsonify({'success': True, 'message': 'Token updated successfully'})

@app.route('/api/tokens/<int:token_id>', methods=['DELETE'])
def delete_token(token_id):
    """Remove a token"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    cursor = g.db.cursor()
    cursor.execute('DELETE FROM tokens WHERE id = ?', (token_id,))
    g.db.commit()
    
    if cursor.rowcount == 0:
       return jsonify({'error': 'Token not found'}), 404
    
    return jsonify({'success': True, 'message': 'Token removed successfully'})

@app.route('/api/parse-qr', methods=['POST'])
def parse_qr():
    """Extract information from an otpauth:// URI"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    data = request.json
    uri = data.get('uri', '').strip()
    
    # DoS protection: limit URI size
    if len(uri) > 500:
       return jsonify({'error': 'URI too long'}), 400
    
    if not uri.startswith('otpauth://'):
       return jsonify({'error': 'Invalid URI. Must start with otpauth://'}), 400
    
    try:
       from urllib.parse import urlparse, parse_qs
       
       # Manual URI parsing to avoid duplicate issuer conflicts
       # Adds protection against computational attacks
       parsed = urlparse(uri)
       params = parse_qs(parsed.query, max_num_fields=10)  # Limit number of parameters
       
       # Extract secret (required)
       secret = params.get('secret', [None])[0]
       if not secret:
          return jsonify({'error': 'Secret key not found in QR Code'}), 400
       
       # Validate secret key
       try:
          pyotp.TOTP(secret).now()
       except Exception as e:
          return jsonify({'error': f'Invalid secret key: {str(e)}'}), 400
       
       # Extract name and issuer
       # Path format: /type/label or /type/issuer:label
       path = parsed.path.lstrip('/')
       parts = path.split('/')
       
       name = 'Token'
       issuer = None
       
       if len(parts) >= 2:
          label = parts[1]
          # Check if there's issuer:label
          if ':' in label:
             issuer, name = label.split(':', 1)
          else:
             name = label
       
       # If there's issuer in parameters, use it (may override)
       if 'issuer' in params and params['issuer'][0]:
          issuer = params['issuer'][0]
       
       # Build final name
       if issuer and name:
          final_name = f"{issuer} ({name})"
       elif issuer:
          final_name = issuer
       else:
          final_name = name
       
       return jsonify({
          'success': True,
          'name': final_name,
          'secret': secret
       })
    except Exception as e:
       return jsonify({'error': f'Error processing QR Code: {str(e)}'}), 400

@app.route('/api/tokens/export', methods=['GET'])
def export_tokens():
    """Export all tokens as JSON"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    cursor = g.db.cursor()
    cursor.execute('SELECT name, secret, created_at FROM tokens ORDER BY name')
    tokens = []
    
    for row in cursor.fetchall():
       name, secret, created_at = row
       tokens.append({
          'name': name,
          'secret': secret,
          'created_at': created_at
       })
    
    export_data = {
       'version': '1',
       'exported_at': datetime.now().isoformat(),
       'tokens': tokens
    }
    
    return jsonify(export_data)

@app.route('/api/tokens/import', methods=['POST'])
def import_tokens():
    """Import tokens from a JSON file"""
    if not session.get('authenticated'):
       return jsonify({'error': 'Not authenticated'}), 401
    
    if g.db is None:
       return jsonify({'error': 'Error accessing database'}), 500
    
    data = request.json
    tokens_to_import = data.get('tokens', [])
    
    if not isinstance(tokens_to_import, list):
       return jsonify({'error': 'Invalid format. Expected array of tokens'}), 400
    
    success_count = 0
    error_count = 0
    errors = []
    
    cursor = g.db.cursor()
    
    for token in tokens_to_import:
       try:
          name = token.get('name', '').strip()
          secret = token.get('secret', '').strip()
          
          if not name or not secret:
             errors.append(f"Token skipped: empty name or secret")
             error_count += 1
             continue
          
          # Validate secret key
          try:
             pyotp.TOTP(secret).now()
          except Exception as e:
             errors.append(f"Token '{name}' - Invalid secret key: {str(e)}")
             error_count += 1
             continue
          
          # Check if token already exists
          cursor.execute('SELECT id FROM tokens WHERE name = ? AND secret = ?', (name, secret))
          if cursor.fetchone():
             errors.append(f"Token '{name}' - Already exists in database")
             error_count += 1
             continue
          
          # Insert token
          cursor.execute('INSERT INTO tokens (name, secret) VALUES (?, ?)', (name, secret))
          success_count += 1
       
       except Exception as e:
          errors.append(f"Error processing token: {str(e)}")
          error_count += 1
    
    g.db.commit()
    
    return jsonify({
       'success': True,
       'success_count': success_count,
       'error_count': error_count,
       'errors': errors[:10]  # Return at most 10 errors
    })

if __name__ == '__main__':
    # Generate self-signed certificates if they don't exist
    cert_dir = '/app/certs'
    cert_file = f'{cert_dir}/cert.pem'
    key_file = f'{cert_dir}/key.pem'
    
    os.makedirs(cert_dir, exist_ok=True)
    
    if not os.path.exists(cert_file) or not os.path.exists(key_file):
       import subprocess
       subprocess.run([
          'openssl', 'req', '-x509', '-newkey', 'rsa:2048',
          '-keyout', key_file, '-out', cert_file,
          '-days', '365', '-nodes',
          '-subj', '/CN=localhost'
       ], check=True)
    
    app.run(host='0.0.0.0', port=5000, debug=False, 
          ssl_context=(cert_file, key_file))
