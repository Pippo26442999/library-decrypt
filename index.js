const MASTER_PASSWORD = "pippo";
const DECRYPT_PASSWORD = "pippo";

if (!sessionStorage.getItem('linklock_unlocked')) {
    const overlay = document.createElement('div');
    overlay.id = 'unlock-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.97);
        backdrop-filter: blur(20px);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 999999;
        font-family: 'Segoe UI', sans-serif;
    `;

    overlay.innerHTML = `
        <div style="background: rgba(26,26,46,0.9); padding: 40px; border-radius: 28px; max-width: 400px; width: 90%; border: 1px solid rgba(255,255,255,0.06); text-align: center; box-shadow: 0 30px 60px rgba(0,0,0,0.8);">
            <h1 style="font-size: 4em; margin-bottom: 10px;">🔒</h1>
            <h2 style="color: #fff; margin-bottom: 8px; font-weight: 600;">Admin Access</h2>
            <p style="color: rgba(255,255,255,0.35); font-size: 14px; margin-bottom: 25px;">Enter the password to access</p>
            <input type="password" id="unlock-password" placeholder="Enter password..." style="
                width: 100%;
                padding: 14px 18px;
                background: rgba(255,255,255,0.04);
                border: 1px solid rgba(255,255,255,0.06);
                border-radius: 14px;
                color: #fff;
                font-size: 16px;
                outline: none;
                transition: all 0.3s;
                box-sizing: border-box;
            ">
            <div id="unlock-error" style="color: #e94560; font-size: 13px; margin-top: 8px; min-height: 24px;"></div>
            <button id="unlock-btn" style="
                width: 100%;
                padding: 14px;
                margin-top: 15px;
                background: rgba(255,255,255,0.05);
                border: 1px solid rgba(255,255,255,0.06);
                border-radius: 14px;
                color: #fff;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s;
            ">🔓 Unlock</button>
            <p style="color: rgba(255,255,255,0.08); font-size: 11px; margin-top: 15px;">Only the admin can create new links</p>
        </div>
    `;

    document.body.appendChild(overlay);

    const passwordInput = document.getElementById('unlock-password');
    const errorDiv = document.getElementById('unlock-error');
    const unlockBtn = document.getElementById('unlock-btn');

    function attemptUnlock() {
        const pass = passwordInput.value.trim();
        if (pass === MASTER_PASSWORD) {
            sessionStorage.setItem('linklock_unlocked', 'true');
            overlay.remove();
            showToast('✅ Access granted!', 'success');
            initApp();
            return true;
        } else {
            errorDiv.textContent = '❌ Wrong password. Try again.';
            passwordInput.value = '';
            passwordInput.focus();
            return false;
        }
    }

    unlockBtn.addEventListener('click', attemptUnlock);
    passwordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') attemptUnlock();
    });
} else {
    document.addEventListener('DOMContentLoaded', initApp);
}

function showToast(message, type = 'success') {
    const oldToasts = document.querySelectorAll('.toast');
    oldToasts.forEach(t => {
        t.classList.add('toast-hide');
        setTimeout(() => t.remove(), 500);
    });

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-hide');
        setTimeout(() => toast.remove(), 500);
    }, 3500);
}

function initApp() {
    if (window._appInitialized) return;
    window._appInitialized = true;

    console.log('✅ App initialized');

    const urlInput = document.getElementById('url-input');
    const encryptBtn = document.getElementById('encrypt-btn');
    const resetBtn = document.getElementById('reset-btn');
    const resultBox = document.getElementById('result-box');
    const resultValue = document.getElementById('result-value');
    const copyBtn = document.getElementById('copy-btn');
    const openBtn = document.getElementById('open-btn');
    const qrBtn = document.getElementById('qr-btn');
    const advancedToggle = document.getElementById('advanced-toggle');
    const advancedOptions = document.getElementById('advanced-options');
    const advancedArrow = document.getElementById('advanced-arrow');
    const randomIv = document.getElementById('random-iv');
    const randomSalt = document.getElementById('random-salt');
    const addExpiry = document.getElementById('add-expiry');
    const expiryGroup = document.getElementById('expiry-group');
    const expiryDate = document.getElementById('expiry-date');

    // ===== MULTI-LINK ELEMENTS =====
    const multiInput = document.getElementById('multi-input');
    
    // I nuovi bottoni
    const multiDumpBtn = document.getElementById('multi-dump-btn');
    const multiCompressedBtn = document.getElementById('multi-compressed-btn');
    const multiStandardBtn = document.getElementById('multi-standard-btn');
    
    const multiResetBtn = document.getElementById('multi-reset-btn');
    const multiResultBox = document.getElementById('multi-result-box');
    const multiResultValue = document.getElementById('multi-result-value');
    const multiCopyBtn = document.getElementById('multi-copy-btn');
    const multiOpenBtn = document.getElementById('multi-open-btn');
    const multiJsonBtn = document.getElementById('multi-json-btn');

    let generatedLink = '';
    let generatedMultiLink = '';
    let generatedMultiJson = '';

    let advancedOpen = false;
    if (advancedToggle) {
        advancedToggle.addEventListener('click', () => {
            advancedOpen = !advancedOpen;
            advancedOptions.classList.toggle('show', advancedOpen);
            advancedArrow.textContent = advancedOpen ? '▼' : '▶';
        });
    }

    if (addExpiry) {
        addExpiry.addEventListener('change', () => {
            expiryGroup.style.display = addExpiry.checked ? 'block' : 'none';
            if (addExpiry.checked) {
                const now = new Date();
                now.setDate(now.getDate() + 7);
                expiryDate.value = now.toISOString().slice(0, 16);
            }
        });
    }

    // ===== SINGLE LINK =====
    if (encryptBtn) {
        encryptBtn.addEventListener('click', async function() {
            const url = urlInput.value.trim();

            if (!url) {
                showToast('❌ Enter a valid URL', 'error');
                return;
            }

            try {
                new URL(url);
            } catch {
                showToast('❌ Invalid URL', 'error');
                return;
            }

            encryptBtn.disabled = true;
            encryptBtn.textContent = '⏳ Encrypting...';

            try {
                const data = {
                    v: '0.0.1',
                    u: url
                };

                if (addExpiry && addExpiry.checked && expiryDate.value) {
                    data.e = new Date(expiryDate.value).toISOString();
                }

                const encrypted = await encryptData(JSON.stringify(data), DECRYPT_PASSWORD, {
                    randomIv: randomIv ? randomIv.checked : true,
                    randomSalt: randomSalt ? randomSalt.checked : false
                });

                const baseUrl = window.location.origin + window.location.pathname.replace('index.html', '');
                const link = baseUrl + 'decrypt-public.html#' + encrypted;

                generatedLink = link;
                resultValue.textContent = link;
                resultBox.classList.add('show');

                showToast('✅ Link created successfully!', 'success');

            } catch (error) {
                showToast('❌ Error: ' + error.message, 'error');
                console.error(error);
            } finally {
                encryptBtn.disabled = false;
                encryptBtn.textContent = '🔐 Create Protected Link';
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            urlInput.value = '';
            resultBox.classList.remove('show');
            generatedLink = '';
            if (addExpiry && addExpiry.checked) {
                addExpiry.checked = false;
                expiryGroup.style.display = 'none';
            }
            showToast('↻ Reset complete', 'info');
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!generatedLink) {
                showToast('❌ No link to copy', 'error');
                return;
            }
            navigator.clipboard.writeText(generatedLink).then(() => {
                showToast('📋 Link copied!', 'success');
            }).catch(() => {
                const textarea = document.createElement('textarea');
                textarea.value = generatedLink;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                textarea.remove();
                showToast('📋 Link copied!', 'success');
            });
        });
    }

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            if (generatedLink) {
                window.open(generatedLink, '_blank');
            }
        });
    }

    if (qrBtn) {
        qrBtn.addEventListener('click', () => {
            if (!generatedLink) {
                showToast('❌ No link for QR', 'error');
                return;
            }
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(generatedLink)}`;
            window.open(qrUrl, '_blank');
        });
    }

    // ============================================================
    //  MULTI-LINK GENERATION - LOGICA COMUNE
    // ============================================================
    async function handleMultiGeneration(formatMode, btnElement, btnOriginalText) {
        const raw = multiInput.value.trim();
        if (!raw) {
            showToast('❌ Paste at least one URL', 'error');
            return;
        }

        const lines = raw.split('\n')
            .map(l => l.trim())
            .filter(l => l.length > 0);

        if (lines.length === 0) {
            showToast('❌ No valid URLs found', 'error');
            return;
        }

        btnElement.disabled = true;
        btnElement.textContent = '⏳ Generating...';

        try {
            const result = await buildMultiPayload(lines, formatMode);
            
            // Formattazione personalizzata senza graffe esterne
            const formattedJson = formatJsonWithTrailingComma(result.json);
            
            multiResultValue.textContent = formattedJson;
            multiResultBox.classList.add('show');
            generatedMultiJson = formattedJson; 
            generatedMultiLink = result.link || '';

            showToast(`✅ ${formatMode.toUpperCase()} JSON generato!`, 'success');

        } catch (err) {
            showToast('❌ Error: ' + err.message, 'error');
            console.error(err);
        } finally {
            btnElement.disabled = false;
            btnElement.textContent = btnOriginalText;
        }
    }

    if (multiDumpBtn) {
        multiDumpBtn.addEventListener('click', () => handleMultiGeneration('dump', multiDumpBtn, '📤 Generate Dump'));
    }

    if (multiCompressedBtn) {
        multiCompressedBtn.addEventListener('click', () => handleMultiGeneration('compressed', multiCompressedBtn, '🗜️ Generate Compressed'));
    }

    if (multiStandardBtn) {
        multiStandardBtn.addEventListener('click', () => handleMultiGeneration('standard', multiStandardBtn, '🔗 Generate Standard'));
    }

    if (multiResetBtn) {
        multiResetBtn.addEventListener('click', () => {
            multiInput.value = '';
            multiResultBox.classList.remove('show');
            multiResultValue.textContent = '';
            generatedMultiLink = '';
            generatedMultiJson = '';
            showToast('↻ Multi reset complete', 'info');
        });
    }

    if (multiCopyBtn) {
        multiCopyBtn.addEventListener('click', () => {
            if (!generatedMultiJson) {
                showToast('❌ No multi-link to copy', 'error');
                return;
            }
            navigator.clipboard.writeText(generatedMultiJson).then(() => {
                showToast('📋 JSON copied!', 'success');
            }).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = generatedMultiJson;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
                showToast('📋 JSON copied!', 'success');
            });
        });
    }

    if (multiOpenBtn) {
        multiOpenBtn.addEventListener('click', () => {
            if (generatedMultiLink) {
                window.open(generatedMultiLink, '_blank');
            } else {
                showToast('❌ No multi-link to open', 'error');
            }
        });
    }

    if (multiJsonBtn) {
        multiJsonBtn.addEventListener('click', () => {
            if (!generatedMultiJson) {
                showToast('❌ No JSON to copy', 'error');
                return;
            }
            navigator.clipboard.writeText(generatedMultiJson).then(() => {
                showToast('🧾 JSON copied!', 'success');
            }).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = generatedMultiJson;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
                showToast('🧾 JSON copied!', 'success');
            });
        });
    }
}

// ============================================================
//  MULTI-LINK HELPERS
// ============================================================

const HASH_TO_KEY = {
    'datanodes':  'data',
    'filekeeper': 'filek',
    'vikingfile': 'viki',
    'fileditch':  'filed',
    'akirabox':   'akia',
    'datavault':  'vault'
};

function hashToKey(hash) {
    const normalized = hash.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (HASH_TO_KEY[normalized]) return HASH_TO_KEY[normalized];
    for (const [needle, key] of Object.entries(HASH_TO_KEY)) {
        if (normalized.includes(needle)) return key;
    }
    return null;
}

function groupUrlsByBase(urls) {
    const groups = {};
    for (const raw of urls) {
        try {
            const u = new URL(raw);
            const hash = u.hash.replace(/^#/, '');
            u.hash = '';
            const base = u.toString();
            if (!groups[base]) groups[base] = [];
            if (hash) groups[base].push(hash);
        } catch {
            // ignora URL non validi
        }
    }
    return groups;
}

/**
 * Costruisce il payload multi-link.
 */
async function buildMultiPayload(urls, formatMode) {
    const groups = groupUrlsByBase(urls);
    const baseKeys = Object.keys(groups);
    if (baseKeys.length === 0) throw new Error('Nessun URL valido trovato');

    const baseUrl = baseKeys[0];
    const hashes = groups[baseUrl];
    const siteBase = window.location.origin + window.location.pathname.replace('index.html', '');

    // 1. Genera i link cifrati
    const encryptedLinks = {}; 
    for (const h of hashes) {
        const fullUrl = baseUrl + '#' + h;
        const payload = { v: '0.0.1', u: fullUrl };
        const encrypted = await encryptData(JSON.stringify(payload), DECRYPT_PASSWORD, { randomIv: true, randomSalt: false });
        const link = siteBase + 'decrypt-public.html#' + encrypted;

        const key = hashToKey(h);
        if (key) {
            encryptedLinks[key] = link;
        }
    }

    // 2. Costruisci JSON in base al formato richiesto
    const json = {};
    const orderedKeys = ['akia', 'viki', 'data', 'filek', 'filed', 'vault'];

    if (formatMode === 'dump' || formatMode === 'compressed') {
        const prefix = formatMode === 'dump' ? 'dump' : 'fpkg';
        orderedKeys.forEach(k => {
            // Aggiungi SOLO se esiste, così non ci sono campi vuoti!
            if (encryptedLinks[k]) {
                json[`${prefix}_${k}`] = encryptedLinks[k];
            }
        });
    } else if (formatMode === 'standard') {
        orderedKeys.forEach(k => {
            // Aggiungi SOLO se esiste!
            if (encryptedLinks[k]) {
                json[`${k}_url`] = encryptedLinks[k];
            }
        });
    }

    const firstLink = Object.values(encryptedLinks)[0] || '';

    return { link: firstLink, json, linksObj: encryptedLinks, baseUrl };
}

/**
 * Formatta un oggetto JSON con indentazione 4 spazi,
 * senza graffe esterne e con virgola finale su ogni campo.
 */
function formatJsonWithTrailingComma(obj) {
    const keys = Object.keys(obj);
    if (keys.length === 0) return '';

    return keys.map(key => {
        return `    "${key}": "${obj[key]}",`;
    }).join('\n');
}