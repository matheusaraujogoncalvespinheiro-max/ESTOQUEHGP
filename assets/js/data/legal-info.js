// Dados do responsável pelo sistema usados nos documentos legais (Privacidade e Termos de Uso).
// Para preencher, edite SÓ este arquivo. Valor `null` aparece na tela como "A informar pelo hospital":
// nada aqui é inventado, e os documentos só deixam de mostrar o aviso quando o dado real for colocado.
//
// Os textos dos documentos são um RASCUNHO técnico baseado no funcionamento real do sistema
// e precisam de revisão de advogado ou do encarregado antes de uso oficial.

const LEGAL_INFO = {
    versaoDocumentos: '1.0 (rascunho)',
    atualizadoEm: '2026-12-02',
    controlador: {
        razaoSocial: null,       // ex.: nome oficial da instituição
        cnpj: null,
        endereco: null
    },
    encarregado: {
        nome: null,              // pessoa encarregada pelo tratamento de dados pessoais (DPO)
        email: null,
        telefone: null
    },
    canalTitular: null,          // e-mail ou formulário para pedidos de titulares (LGPD art. 18)
    foro: null,                  // cidade/comarca do foro para os Termos de Uso
    regiaoArmazenamento: null,   // região do Firebase/Google onde o banco fica (ver console do projeto)
    prazosRetencao: {
        prontuario: '20 anos (Lei nº 13.787/2018)',
        demais: null             // prazos das outras categorias, a definir pelo hospital
    }
};
