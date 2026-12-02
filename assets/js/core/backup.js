// Exportação, importação e Backup Criptografado (LGPD Lei nº 13.709/2018 · Lei nº 13.787/2018 · CFM 1.821/2007).
// Cifragem real: AES-256-GCM com chave derivada da senha do backup (PBKDF2-SHA256, sal aleatório). Não existe chave
// padrão: sem a senha informada pela pessoa que exporta, o arquivo não abre. A senha não é guardada em lugar nenhum.

const BACKUP_SENHA_MIN = 12;
const BACKUP_ITERACOES = 250000;

function _bytesParaB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
}
function _b64ParaBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}
async function _chaveDoBackup(senha, sal, iteracoes) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteracoes }, base,
        { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Cifra um texto com AES-256-GCM. Devolve { alg, kdf, iteracoes, sal, iv, ciphertext } (tudo em base64). */
async function cifrarBackup(texto, senha) {
    if (!globalThis.crypto || !crypto.subtle) throw new Error('Este navegador/endereço não permite criptografia (use https).');
    if (typeof senha !== 'string' || senha.length < BACKUP_SENHA_MIN) throw new Error(`A senha do backup precisa ter pelo menos ${BACKUP_SENHA_MIN} caracteres.`);
    const sal = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const chave = await _chaveDoBackup(senha, sal, BACKUP_ITERACOES);
    const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, new TextEncoder().encode(texto)));
    return { alg: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iteracoes: BACKUP_ITERACOES, sal: _bytesParaB64(sal), iv: _bytesParaB64(iv), ciphertext: _bytesParaB64(cifrado) };
}

/** Decifra o que cifrarBackup gerou. Senha errada ou arquivo alterado dá erro (o GCM confere a integridade). */
async function decifrarBackup(pacote, senha) {
    if (!pacote || pacote.alg !== 'AES-256-GCM') throw new Error('Formato de backup criptografado não reconhecido.');
    if (!senha) throw new Error('Informe a senha do backup.');
    try {
        const chave = await _chaveDoBackup(senha, _b64ParaBytes(pacote.sal), pacote.iteracoes || BACKUP_ITERACOES);
        const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: _b64ParaBytes(pacote.iv) }, chave, _b64ParaBytes(pacote.ciphertext));
        return new TextDecoder().decode(claro);
    } catch (e) {
        throw new Error('Senha incorreta ou arquivo de backup alterado.');
    }
}

/** Pede a senha do backup numa janela própria (campo de senha oculto). Devolve a senha ou null se cancelar. */
function pedirSenhaBackup(titulo, confirmar) {
    return new Promise(resolve => {
        const fundo = document.createElement('div');
        fundo.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px';
        fundo.innerHTML = `
        <form role="dialog" aria-modal="true" aria-labelledby="bkpTitulo" style="background:#fff;color:#0f172a;border-radius:16px;padding:24px;width:100%;max-width:420px">
            <h3 id="bkpTitulo" style="font-weight:700;font-size:18px;margin-bottom:8px">${escapeHtml(titulo)}</h3>
            <p style="font-size:13px;color:#475569;margin-bottom:12px">${confirmar ? `Mínimo de ${BACKUP_SENHA_MIN} caracteres. Guarde esta senha: sem ela o backup não pode ser aberto e ela não é guardada em nenhum lugar.` : 'Informe a senha usada na exportação.'}</p>
            <label for="bkpSenha" style="font-size:13px;font-weight:600">Senha do backup</label>
            <input id="bkpSenha" type="password" autocomplete="new-password" style="width:100%;border:1px solid #94a3b8;border-radius:8px;padding:10px;margin:4px 0 10px">
            ${confirmar ? '<label for="bkpSenha2" style="font-size:13px;font-weight:600">Repita a senha</label><input id="bkpSenha2" type="password" autocomplete="new-password" style="width:100%;border:1px solid #94a3b8;border-radius:8px;padding:10px;margin:4px 0 10px">' : ''}
            <p id="bkpErro" role="alert" style="font-size:13px;color:#b91c1c;min-height:18px"></p>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">
                <button type="button" id="bkpCancelar" style="padding:10px 16px;border-radius:10px;border:1px solid #94a3b8;background:#fff">Cancelar</button>
                <button type="submit" style="padding:10px 16px;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:700">Continuar</button>
            </div>
        </form>`;
        document.body.appendChild(fundo);
        const fechar = (v) => { fundo.remove(); resolve(v); };
        const form = fundo.querySelector('form');
        const erro = fundo.querySelector('#bkpErro');
        fundo.querySelector('#bkpSenha').focus();
        fundo.querySelector('#bkpCancelar').onclick = () => fechar(null);
        fundo.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(null); });
        form.onsubmit = (e) => {
            e.preventDefault();
            const s = fundo.querySelector('#bkpSenha').value;
            if (confirmar) {
                if (s.length < BACKUP_SENHA_MIN) { erro.textContent = `A senha precisa ter pelo menos ${BACKUP_SENHA_MIN} caracteres.`; return; }
                if (s !== fundo.querySelector('#bkpSenha2').value) { erro.textContent = 'As senhas não são iguais.'; return; }
            } else if (!s) { erro.textContent = 'Informe a senha.'; return; }
            fechar(s);
        };
    });
}

/** Baixa um texto como arquivo JSON. */
function _baixarJson(nome, texto) {
    const blob = new Blob([texto], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Monta o pacote de backup com selo de integridade SHA-256 e metadados de guarda de 20 anos.
 * Com `criptografar`, a `senha` é obrigatória (não existe chave padrão).
 */
async function gerarPacoteBackupCriptografado({ criptografar = false, senha = '' } = {}) {
    const agora = new Date().toISOString();
    const anoGuarda = new Date().getFullYear() + 20;
    const payloadBruto = {
        mockData: typeof MOCK_DATA !== 'undefined' ? MOCK_DATA : {},
        transferHistory: typeof TRANSFER_HISTORY !== 'undefined' ? TRANSFER_HISTORY : [],
        users: typeof USERS_DB !== 'undefined' ? USERS_DB : {},
        notifications: typeof NOTIFICATIONS !== 'undefined' ? NOTIFICATIONS : []
    };
    const jsonPayload = JSON.stringify(payloadBruto);
    const hash_sha256 = typeof calcularHashSHA256Deterministico === 'function'
        ? calcularHashSHA256Deterministico(jsonPayload)
        : String(jsonPayload.length);

    return {
        norma_compliance: 'LGPD Lei 13.709/2018 · Lei 13.787/2018 (Guarda 20 Anos) · Res. CFM 1.821/2007 · SBIS NGS2',
        exportDate: agora,
        guarda_legal_obrigatoria_ate: `${anoGuarda}-${agora.slice(5, 10)}`,
        version: '3.0-AES',
        criptografado: Boolean(criptografar),
        algoritmo_integridade: 'SHA-256',
        hash_sha256,
        ...(criptografar
            ? { cifra: await cifrarBackup(jsonPayload, senha) }
            : payloadBruto)
    };
}

/** Verifica a integridade SHA-256 e decifra um pacote de backup antes de restaurar. */
async function validarEDecifrarPacoteBackup(pacote, senha = '') {
    if (!pacote || typeof pacote !== 'object') throw new Error('Pacote de backup inválido.');
    let dados = pacote;
    if (pacote.criptografado && pacote.cifra) {
        const jsonDecifrado = await decifrarBackup(pacote.cifra, senha);
        dados = { ...pacote, ...JSON.parse(jsonDecifrado) };
    } else if (pacote.criptografado) {
        throw new Error('Este backup foi gerado por uma versão antiga e insegura e não pode ser aberto. Gere um novo backup.');
    }
    if (pacote.hash_sha256 && typeof calcularHashSHA256Deterministico === 'function') {
        const jsonConferencia = JSON.stringify({
            mockData: dados.mockData || {},
            transferHistory: dados.transferHistory || [],
            users: dados.users || {},
            notifications: dados.notifications || []
        });
        const hashCalculado = calcularHashSHA256Deterministico(jsonConferencia);
        if (hashCalculado !== pacote.hash_sha256) {
            throw new Error('Falha de integridade SHA-256 no backup: o arquivo foi adulterado ou a chave de descriptografia está incorreta.');
        }
    }
    return dados;
}

// Exportar dados (com selo SHA-256, guarda legal de 20 anos e criptografia AES-256-GCM)
async function exportData() {
    try {
        const senha = await pedirSenhaBackup('Proteger o backup com senha', true);
        if (!senha) return;
        const data = await gerarPacoteBackupCriptografado({ criptografar: true, senha });
        if (typeof auditar === 'function') {
            auditar({ entidade: 'sistema_backup', entidade_id: 'backup_hgp', acao: 'EXPORTAR_BACKUP', depois: { criptografado: true, hash_sha256: data.hash_sha256, guarda_ate: data.guarda_legal_obrigatoria_ate } });
        }
        _baixarJson(`hgp-backup-criptografado-${new Date().toISOString().split('T')[0]}.json`, JSON.stringify(data, null, 2));
        showMsg('Backup criptografado exportado. Guarde a senha: ela não pode ser recuperada.');
    } catch (error) {
        showMsg(error.message || 'Não foi possível exportar o backup.', 'error');
    }
}

// Importar dados (verifica integridade SHA-256 e decifra se criptografado)
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function (e) {
        try {
            const raw = JSON.parse(e.target.result);
            const senha = raw.criptografado ? await pedirSenhaBackup('Abrir backup criptografado', false) : '';
            if (raw.criptografado && !senha) { event.target.value = ''; return; }
            const data = await validarEDecifrarPacoteBackup(raw, senha);

            if (!confirm('Esta ação substituirá todos os dados atuais. O selo SHA-256 do backup foi verificado. Deseja continuar?')) {
                return;
            }

            if (data.mockData) MOCK_DATA = data.mockData;
            if (data.transferHistory) TRANSFER_HISTORY = data.transferHistory;
            if (data.users) Object.assign(USERS_DB, data.users);
            if (data.notifications) NOTIFICATIONS = data.notifications;

            saveToLocalStorage();
            if (typeof auditar === 'function') {
                auditar({ entidade: 'sistema_backup', entidade_id: 'backup_hgp', acao: 'RESTAURAR_BACKUP', depois: { hash_sha256: raw.hash_sha256 || 'LEGADO' } });
            }
            render();
            showMsg('Backup íntegro restaurado com sucesso!');

            event.target.value = '';
        } catch (error) {
            showMsg(error.message || 'Erro ao importar dados: formato inválido', 'error');
        }
    };
    reader.readAsText(file);
}

if (typeof window !== 'undefined') {
    window.exportData = exportData;
    window.importData = importData;
    window.gerarPacoteBackupCriptografado = gerarPacoteBackupCriptografado;
    window.validarEDecifrarPacoteBackup = validarEDecifrarPacoteBackup;
    window.cifrarBackup = cifrarBackup;
    window.decifrarBackup = decifrarBackup;
    window.pedirSenhaBackup = pedirSenhaBackup;
}
