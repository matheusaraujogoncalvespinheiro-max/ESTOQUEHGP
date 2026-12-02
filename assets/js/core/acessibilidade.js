// Acessibilidade: rede de segurança aplicada depois de cada tela desenhada.
// As telas novas já nascem com rótulos; as antigas ganham aqui o que falta, sem mudar o visual:
//  - liga cada <label> ao campo que ele descreve (leitores de tela leem o nome do campo);
//  - campo sem rótulo usa o texto de exemplo (placeholder) como nome;
//  - botão que só tem ícone ganha um nome (ex.: seta para a esquerda = "Página anterior");
//  - ícones decorativos ficam escondidos dos leitores de tela.

const A11Y_CAMPOS = 'input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea';

// Nome dos botões que só têm ícone, pelo nome do ícone (só os de significado inequívoco)
const A11Y_ICONES = {
    'chevron-left': 'Página anterior', 'chevron-right': 'Próxima página',
    'chevrons-left': 'Primeira página', 'chevrons-right': 'Última página',
    'x': 'Fechar', 'trash': 'Excluir', 'trash-2': 'Excluir', 'pencil': 'Editar', 'edit': 'Editar', 'edit-2': 'Editar', 'edit-3': 'Editar',
    'search': 'Pesquisar', 'plus': 'Adicionar', 'minus': 'Diminuir', 'printer': 'Imprimir', 'download': 'Baixar', 'eye': 'Ver detalhes',
    'refresh-cw': 'Atualizar', 'copy': 'Copiar', 'camera': 'Tirar foto'
};

const a11yNomeIcone = (el) => {
    const svg = el.querySelector('svg[class*="lucide-"], i[data-lucide]');
    if (!svg) return '';
    const dado = svg.getAttribute('data-lucide');
    if (dado) return dado;
    const m = (svg.getAttribute('class') || '').match(/lucide-([a-z0-9-]+)/);
    return m ? m[1] : '';
};

const a11yTemNome = (el) => Boolean(
    el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') ||
    (el.textContent || '').trim() || (el.querySelector('img[alt]:not([alt=""])'))
);

function a11yCampoRotulado(campo, raiz) {
    if (campo.getAttribute('aria-label') || campo.getAttribute('aria-labelledby') || campo.getAttribute('title')) return true;
    if (campo.closest('label')) return true;
    return Boolean(campo.id && raiz.querySelector(`label[for="${CSS.escape(campo.id)}"]`));
}

let a11yContador = 0;

function ajustarAcessibilidade(raiz = document) {
    if (!raiz || !raiz.querySelectorAll) return;

    // 1. <label> sem "for": liga ao campo que vem logo depois (ou ao único campo do mesmo bloco)
    raiz.querySelectorAll('label:not([for])').forEach(label => {
        if (label.querySelector(A11Y_CAMPOS)) return;
        let campo = null;
        const prox = label.nextElementSibling;
        if (prox) campo = prox.matches(A11Y_CAMPOS) ? prox : (prox.querySelectorAll(A11Y_CAMPOS).length === 1 ? prox.querySelector(A11Y_CAMPOS) : null);
        if (!campo && label.parentElement) {
            const pai = label.parentElement;
            if (pai.querySelectorAll('label:not([for])').length === 1 && pai.querySelectorAll(A11Y_CAMPOS).length === 1) campo = pai.querySelector(A11Y_CAMPOS);
        }
        if (!campo || a11yCampoRotulado(campo, raiz)) return;
        if (!campo.id) campo.id = `a11y_${++a11yContador}`;
        label.setAttribute('for', campo.id);
    });

    // 2. Campo ainda sem nome: usa o texto de exemplo
    raiz.querySelectorAll(A11Y_CAMPOS).forEach(campo => {
        if (a11yCampoRotulado(campo, raiz)) return;
        const nome = campo.getAttribute('placeholder');
        if (nome) campo.setAttribute('aria-label', nome);
    });

    // 3. Botões e links só com ícone
    raiz.querySelectorAll('button, a[href], [role=button]').forEach(el => {
        if (a11yTemNome(el)) return;
        const nome = A11Y_ICONES[a11yNomeIcone(el)];
        if (nome) el.setAttribute('aria-label', nome);
    });

    // 4. Ícones são decoração: o texto ou o nome do botão já diz o que ele faz
    raiz.querySelectorAll('svg[class*="lucide"]:not([aria-hidden])').forEach(svg => svg.setAttribute('aria-hidden', 'true'));
}

window.ajustarAcessibilidade = ajustarAcessibilidade;
