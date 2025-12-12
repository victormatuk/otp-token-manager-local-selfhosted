// Estado da aplicação
let tokens = [];
let updateInterval = null;
let qrScanInterval = null;
let videoStream = null;
let autoUpdateEnabled = false;

// Elementos do DOM
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const passwordInput = document.getElementById('password-input');
const loginError = document.getElementById('login-error');
const searchInput = document.getElementById('search-input');

const refreshBtn = document.getElementById('refresh-btn');
const autoUpdateToggle = document.getElementById('auto-update-toggle');
const addManualBtn = document.getElementById('add-manual-btn');
const cameraBtn = document.getElementById('camera-btn');
const uploadBtn = document.getElementById('upload-btn');
const pasteBtn = document.getElementById('paste-btn');
const logoutBtn = document.getElementById('logout-btn');
const tokensContainer = document.getElementById('tokens-container');
const emptyState = document.getElementById('empty-state');

const addTokenModal = document.getElementById('add-token-modal');
const addTokenForm = document.getElementById('add-token-form');
const addTokenError = document.getElementById('add-token-error');

const editTokenModal = document.getElementById('edit-token-modal');
const editTokenForm = document.getElementById('edit-token-form');
const editTokenError = document.getElementById('edit-token-error');

const cameraModal = document.getElementById('camera-modal');
const uploadModal = document.getElementById('upload-modal');
const pasteModal = document.getElementById('paste-modal');

const qrVideo = document.getElementById('qr-video');
const qrCanvas = document.getElementById('qr-canvas');
const qrResult = document.getElementById('qr-result');
const qrError = document.getElementById('qr-error');

// Elementos de file upload
const qrFileInput = document.getElementById('qr-file-input');
const uploadDropZone = document.getElementById('upload-drop-zone');
const uploadImage = document.getElementById('upload-image');
const uploadPreview = document.getElementById('upload-preview');
const uploadError = document.getElementById('upload-error');

// Elementos de paste
const pasteCanvas = document.getElementById('paste-canvas');
const pastePlaceholder = document.getElementById('paste-placeholder');
const pasteError = document.getElementById('paste-error');

// Funções auxiliares
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
    setTimeout(() => element.classList.remove('show'), 5000);
}

function hideError(element) {
    element.classList.remove('show');
    element.textContent = '';
}

function showToast(message, type = 'success') {
    // Remove toast anterior se existir
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' 
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    
    toast.innerHTML = `${icon}<span>${message}</span>`;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function switchScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Autenticação
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(loginError);
    
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    
    try {
        const response = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showToast('Login realizado com sucesso!', 'success');
            setTimeout(() => {
                switchScreen(dashboardScreen);
                loadTokens();
                startAutoUpdate();
            }, 500);
        } else {
            showError(loginError, data.error || 'Erro ao autenticar');
        }
    } catch (error) {
        showError(loginError, 'Erro de conexão com o servidor');
    }
});

logoutBtn.addEventListener('click', async () => {
    try {
        await fetch('/api/logout', {
            method: 'POST',
            credentials: 'include'
        });
    } catch (error) {
        console.error('Erro ao fazer logout:', error);
    }
    
    stopAutoUpdate();
    usernameInput.value = '';
    passwordInput.value = '';
    searchInput.value = '';
    switchScreen(loginScreen);
});

// Carregar tokens
async function loadTokens() {
    try {
        const response = await fetch('/api/tokens', {
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            tokens = data.tokens;
            renderTokens();
        } else if (response.status === 401) {
            switchScreen(loginScreen);
        }
    } catch (error) {
        console.error('Erro ao carregar tokens:', error);
    }
}

// Renderizar tokens
function renderTokens() {
    const tokenCards = tokensContainer.querySelectorAll('.token-card');
    tokenCards.forEach(card => card.remove());
    
    // Ordena tokens alfabeticamente por nome
    const sortedTokens = [...tokens].sort((a, b) => a.name.localeCompare(b.name));
    
    // Filtra por pesquisa
    const searchTerm = searchInput.value.toLowerCase();
    const filteredTokens = searchTerm 
        ? sortedTokens.filter(token => token.name.toLowerCase().includes(searchTerm))
        : sortedTokens;
    
    if (filteredTokens.length === 0) {
        emptyState.style.display = 'block';
        emptyState.innerHTML = searchTerm 
            ? `<p>🔍 Nenhum token encontrado para "${searchTerm}"</p>`
            : `<p>📭 Nenhum token cadastrado</p><p class="hint">Clique em "Adicionar Token" ou use as opções de QR Code para começar</p>`;
        return;
    }
    
    emptyState.style.display = 'none';
    
    filteredTokens.forEach(token => {
        const card = createTokenCard(token);
        tokensContainer.appendChild(card);
    });
}

// Atualizar conteúdo de um card existente (sem recriar)
function updateTokenCardContent(card, token) {
    const timeRemaining = token.time_remaining;
    const progressPercent = (timeRemaining / 30) * 100;
    const isWarning = timeRemaining <= 10;
    
    // Atualiza código OTP
    const codeElement = card.querySelector('.token-code');
    if (codeElement) {
        codeElement.textContent = formatOTP(token.current_otp);
    }
    
    // Atualiza progress bar
    const progressBar = card.querySelector('.token-progress-bar');
    if (progressBar) {
        progressBar.style.width = `${progressPercent}%`;
        if (isWarning) {
            progressBar.classList.add('warning');
        } else {
            progressBar.classList.remove('warning');
        }
    }
    
    // Atualiza tempo restante
    const timeElement = card.querySelector('.token-time');
    if (timeElement) {
        timeElement.textContent = `${timeRemaining}s`;
        if (isWarning) {
            timeElement.classList.add('warning');
        } else {
            timeElement.classList.remove('warning');
        }
    }
}

// Criar card de token
function createTokenCard(token) {
    const card = document.createElement('div');
    card.className = 'token-card';
    card.dataset.tokenId = token.id;
    
    const timeRemaining = token.time_remaining;
    const progressPercent = (timeRemaining / 30) * 100;
    const isWarning = timeRemaining <= 10;
    
    card.innerHTML = `
        <div class="token-header">
            <div class="token-name">
                <span class="token-badge"></span>
                ${escapeHtml(token.name)}
            </div>
            <div class="token-actions">
                <button class="icon-btn edit-btn" data-id="${token.id}" title="Editar" aria-label="Editar ${escapeHtml(token.name)}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="icon-btn delete-btn" data-id="${token.id}" title="Excluir" aria-label="Excluir ${escapeHtml(token.name)}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        <line x1="10" y1="11" x2="10" y2="17"/>
                        <line x1="14" y1="11" x2="14" y2="17"/>
                    </svg>
                </button>
            </div>
        </div>
        <div class="token-code-wrapper" title="Clique para copiar">
            <div class="token-code">${formatOTP(token.current_otp)}</div>
        </div>
        <div class="token-footer">
            <div class="token-progress">
                <div class="token-progress-bar ${isWarning ? 'warning' : ''}" style="width: ${progressPercent}%"></div>
            </div>
            <div class="token-time ${isWarning ? 'warning' : ''}">${timeRemaining}s</div>
        </div>
    `;
    
    // Event listeners
    card.querySelector('.edit-btn').addEventListener('click', () => openEditModal(token));
    card.querySelector('.delete-btn').addEventListener('click', () => deleteToken(token.id));
    
    // Copiar código ao clicar com feedback visual melhorado
    card.querySelector('.token-code-wrapper').addEventListener('click', () => {
        navigator.clipboard.writeText(token.current_otp).then(() => {
            showToast('Código copiado!', 'success');
            const wrapper = card.querySelector('.token-code-wrapper');
            wrapper.style.background = 'var(--color-success-light)';
            setTimeout(() => {
                wrapper.style.background = '';
            }, 300);
        }).catch(() => {
            showToast('Erro ao copiar código', 'error');
        });
    });
    
    return card;
}

function formatOTP(otp) {
    return otp.match(/.{1,3}/g).join(' ');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Atualizar tokens automaticamente
function startAutoUpdate() {
    if (autoUpdateEnabled) {
        updateInterval = setInterval(() => {
            loadTokens();
        }, 1000);
    }
}

function stopAutoUpdate() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
}

function toggleAutoUpdate(enabled) {
    autoUpdateEnabled = enabled;
    stopAutoUpdate();
    if (enabled) {
        startAutoUpdate();
    }
}

// Toggle de atualização automática
autoUpdateToggle.addEventListener('change', (e) => {
    toggleAutoUpdate(e.target.checked);
});

// Botão de refresh manual
refreshBtn.addEventListener('click', () => {
    loadTokens();
});

// Campo de pesquisa
searchInput.addEventListener('input', () => {
    renderTokens();
});

// Adicionar token manual
addManualBtn.addEventListener('click', () => {
    document.getElementById('token-name').value = '';
    document.getElementById('token-secret').value = '';
    hideError(addTokenError);
    openModal(addTokenModal);
});

addTokenForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(addTokenError);
    
    const name = document.getElementById('token-name').value.trim();
    const secret = document.getElementById('token-secret').value.trim().replace(/\s/g, '');
    
    try {
        const response = await fetch('/api/tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, secret })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            closeModal(addTokenModal);
            showToast('Token adicionado com sucesso!', 'success');
            loadTokens();
        } else {
            showError(addTokenError, data.error || 'Erro ao adicionar token');
        }
    } catch (error) {
        showError(addTokenError, 'Erro de conexão com o servidor');
    }
});

// Editar token
function openEditModal(token) {
    document.getElementById('edit-token-id').value = token.id;
    document.getElementById('edit-token-name').value = token.name;
    document.getElementById('edit-token-secret').value = token.secret;
    hideError(editTokenError);
    openModal(editTokenModal);
}

editTokenForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError(editTokenError);
    
    const id = document.getElementById('edit-token-id').value;
    const name = document.getElementById('edit-token-name').value.trim();
    const secret = document.getElementById('edit-token-secret').value.trim().replace(/\s/g, '');
    
    try {
        const response = await fetch(`/api/tokens/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, secret })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            closeModal(editTokenModal);
            showToast('Token atualizado com sucesso!', 'success');
            loadTokens();
        } else {
            showError(editTokenError, data.error || 'Erro ao atualizar token');
        }
    } catch (error) {
        showError(editTokenError, 'Erro de conexão com o servidor');
    }
});

// Excluir token
async function deleteToken(id) {
    if (!confirm('Tem certeza que deseja excluir este token?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/tokens/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            showToast('Token excluído com sucesso!', 'success');
            loadTokens();
        } else {
            showToast('Erro ao excluir token', 'error');
        }
    } catch (error) {
        showToast('Erro de conexão com o servidor', 'error');
    }
}

// Scanner de QR Code
cameraBtn.addEventListener('click', async () => {
    hideError(qrError);
    qrResult.classList.remove('show', 'success', 'error');
    openModal(cameraModal);
    await startQRScanner();
});

uploadBtn.addEventListener('click', () => {
    hideError(uploadError);
    uploadPreview.style.display = 'none';
    openModal(uploadModal);
});

pasteBtn.addEventListener('click', () => {
    hideError(pasteError);
    pasteCanvas.style.display = 'none';
    pastePlaceholder.style.display = 'block';
    openModal(pasteModal);
});

async function startQRScanner() {
    try {
        videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        qrVideo.srcObject = videoStream;
        
        qrScanInterval = setInterval(() => {
            scanQRCode();
        }, 300);
    } catch (error) {
        showError(qrError, 'Erro ao acessar a câmera. Verifique as permissões.');
    }
}

function stopQRScanner() {
    if (qrScanInterval) {
        clearInterval(qrScanInterval);
        qrScanInterval = null;
    }
    
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
}

function scanQRCode() {
    if (qrVideo.readyState === qrVideo.HAVE_ENOUGH_DATA) {
        const canvas = qrCanvas;
        const context = canvas.getContext('2d');
        
        canvas.width = qrVideo.videoWidth;
        canvas.height = qrVideo.videoHeight;
        context.drawImage(qrVideo, 0, 0, canvas.width, canvas.height);
        
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code && code.data.startsWith('otpauth://')) {
            processQRCode(code.data);
        }
    }
}

async function processQRCode(uri) {
    stopQRScanner();
    
    try {
        const response = await fetch('/api/parse-qr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ uri })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            qrResult.textContent = `✓ QR Code detectado: ${data.name}`;
            qrResult.classList.add('show', 'success');
            
            // Adiciona automaticamente o token
            await addTokenFromQR(data.name, data.secret);
        } else {
            qrResult.textContent = `✗ ${data.error}`;
            qrResult.classList.add('show', 'error');
        }
    } catch (error) {
        qrResult.textContent = '✗ Erro ao processar QR Code';
        qrResult.classList.add('show', 'error');
    }
}

async function addTokenFromQR(name, secret) {
    try {
        const response = await fetch('/api/tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, secret })
        });
        
        if (response.ok) {
            setTimeout(() => {
                closeModal(cameraModal);
                loadTokens();
            }, 1500);
        }
    } catch (error) {
        console.error('Erro ao adicionar token:', error);
    }
}

// Fechar modais ao clicar fora
[addTokenModal, editTokenModal, cameraModal, uploadModal, pasteModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            if (modal === cameraModal) {
                stopQRScanner();
            }
            closeModal(modal);
        }
    });
    
    const closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            if (modal === cameraModal) {
                stopQRScanner();
            }
            closeModal(modal);
        });
    }
    
    const cancelBtn = modal.querySelector('.cancel-btn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            closeModal(modal);
        });
    }
});

// Botões específicos de fechar
document.getElementById('close-camera-btn')?.addEventListener('click', () => {
    stopQRScanner();
    closeModal(cameraModal);
});

document.getElementById('close-upload-btn')?.addEventListener('click', () => {
    closeModal(uploadModal);
});

document.getElementById('close-paste-btn')?.addEventListener('click', () => {
    closeModal(pasteModal);
});

// Upload de arquivo
uploadDropZone.addEventListener('click', () => qrFileInput.click());

uploadDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadDropZone.classList.add('dragover');
});

uploadDropZone.addEventListener('dragleave', () => {
    uploadDropZone.classList.remove('dragover');
});

uploadDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadDropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processFileUpload(files[0]);
    }
});

qrFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        processFileUpload(e.target.files[0]);
    }
});

function processFileUpload(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            uploadImage.src = img.src;
            uploadPreview.style.display = 'block';
            
            // Decodificar QR code da imagem
            decodeQRCodeFromImage(img);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function decodeQRCodeFromImage(img) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    context.drawImage(img, 0, 0);
    
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, canvas.width, canvas.height);
    
    if (code) {
        // Verificar se é um QR code otpauth e processar
        if (code.data.startsWith('otpauth://')) {
            processQRCode(code.data);
            closeModal(uploadModal);
        } else {
            showError(uploadError, 'QR Code inválido - não é um QR code OTP');
        }
    } else {
        showError(uploadError, 'QR Code não encontrado na imagem');
    }
}

// Colar imagem - evento no modal de paste
pasteModal.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    
    for (let item of items) {
        if (item.type.includes('image')) {
            const file = item.getAsFile();
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    pasteCanvas.style.display = 'block';
                    pastePlaceholder.style.display = 'none';
                    const context = pasteCanvas.getContext('2d');
                    pasteCanvas.width = img.width;
                    pasteCanvas.height = img.height;
                    context.drawImage(img, 0, 0);
                    
                    // Decodificar
                    const imageData = context.getImageData(0, 0, pasteCanvas.width, pasteCanvas.height);
                    const code = jsQR(imageData.data, pasteCanvas.width, pasteCanvas.height);
                    
                    if (code && code.data.startsWith('otpauth://')) {
                        processQRCode(code.data);
                        closeModal(pasteModal);
                    } else {
                        showError(pasteError, 'QR Code inválido ou não encontrado');
                    }
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
            break;
        }
    }
});

// Capturar paste global
document.addEventListener('paste', (e) => {
    // Apenas se o modal de paste está ativo
    if (!pasteModal.classList.contains('active')) return;
    e.preventDefault();
    pasteModal.dispatchEvent(new ClipboardEvent('paste', {
        clipboardData: e.clipboardData
    }));
});

// Exportar Tokens
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importModal = document.getElementById('import-modal');
const importFileInput = document.getElementById('import-file-input');
const importDropZone = document.getElementById('import-drop-zone');
const importPreview = document.getElementById('import-preview');
const importPreviewContent = document.getElementById('import-preview-content');
const confirmImportBtn = document.getElementById('confirm-import-btn');
const importError = document.getElementById('import-error');

let pendingImportData = null;

exportBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/tokens/export', {
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            const jsonStr = JSON.stringify(data, null, 2);
            
            // Cria um blob e faz download
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `otp-tokens-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            alert('Erro ao exportar tokens');
        }
    } catch (error) {
        alert('Erro ao exportar: ' + error.message);
    }
});

// Importar Tokens
importBtn.addEventListener('click', () => {
    hideError(importError);
    importPreview.style.display = 'none';
    confirmImportBtn.style.display = 'none';
    pendingImportData = null;
    openModal(importModal);
});

importDropZone.addEventListener('click', () => importFileInput.click());

importDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    importDropZone.classList.add('dragover');
});

importDropZone.addEventListener('dragleave', () => {
    importDropZone.classList.remove('dragover');
});

importDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    importDropZone.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processImportFile(files[0]);
    }
});

importFileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        processImportFile(e.target.files[0]);
    }
});

function processImportFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            
            if (!Array.isArray(data.tokens)) {
                showError(importError, 'Formato inválido: esperado campo "tokens" com array');
                return;
            }
            
            pendingImportData = data.tokens;
            
            // Mostra preview dos tokens
            const preview = data.tokens.map(t => `${t.name}`).join('\n');
            importPreviewContent.textContent = `${data.tokens.length} token(s) para importar:\n\n${preview}`;
            importPreview.style.display = 'block';
            confirmImportBtn.style.display = 'block';
        } catch (error) {
            showError(importError, 'Erro ao ler arquivo JSON: ' + error.message);
        }
    };
    reader.readAsText(file);
}

confirmImportBtn.addEventListener('click', async () => {
    if (!pendingImportData) {
        return;
    }
    
    try {
        const response = await fetch('/api/tokens/import', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ tokens: pendingImportData })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            const message = `✓ ${result.success_count} token(s) importado(s)`;
            if (result.error_count > 0) {
                showError(importError, message + ` | ${result.error_count} erro(s)`);
            } else {
                importPreviewContent.textContent = message;
            }
            
            setTimeout(() => {
                closeModal(importModal);
                loadTokens();
            }, 1500);
        } else {
            showError(importError, result.error || 'Erro ao importar tokens');
        }
    } catch (error) {
        showError(importError, 'Erro de conexão: ' + error.message);
    }
});

// Fechar modal de importação
document.getElementById('close-import-btn').addEventListener('click', () => {
    closeModal(importModal);
});

// Adicionar modal de importação aos handlers de fechar
importModal.addEventListener('click', (e) => {
    if (e.target === importModal) {
        closeModal(importModal);
    }
});

importModal.querySelector('.close-btn').addEventListener('click', () => {
    closeModal(importModal);
});

// Modal para Trocar Senha
const changePasswordBtn = document.getElementById('change-password-btn');
const changePasswordModal = document.getElementById('change-password-modal');
const changePasswordForm = document.getElementById('change-password-form');
const changePasswordError = document.getElementById('change-password-error');
const changePasswordSuccess = document.getElementById('change-password-success');

changePasswordBtn.addEventListener('click', () => {
    changePasswordForm.reset();
    changePasswordError.textContent = '';
    changePasswordSuccess.textContent = '';
    openModal(changePasswordModal);
});

changePasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    changePasswordError.textContent = '';
    changePasswordSuccess.textContent = '';
    
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    // Validação no cliente
    if (newPassword.length < 8) {
        showError(changePasswordError, 'Nova senha deve ter no mínimo 8 caracteres');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showError(changePasswordError, 'As senhas não conferem');
        return;
    }
    
    try {
        const response = await fetch('/api/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            changePasswordSuccess.textContent = '✓ Senha alterada com sucesso!';
            changePasswordSuccess.classList.add('show');
            changePasswordForm.reset();
            
            setTimeout(() => {
                closeModal(changePasswordModal);
            }, 1500);
        } else {
            showError(changePasswordError, data.error || 'Erro ao alterar senha');
        }
    } catch (error) {
        showError(changePasswordError, 'Erro de conexão: ' + error.message);
    }
});

// Fechar modal de trocar senha
changePasswordModal.addEventListener('click', (e) => {
    if (e.target === changePasswordModal) {
        closeModal(changePasswordModal);
    }
});

changePasswordModal.querySelector('.close-btn').addEventListener('click', () => {
    closeModal(changePasswordModal);
});

// Botão cancelar do modal
document.querySelectorAll('#change-password-modal .cancel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        closeModal(changePasswordModal);
    });
});
