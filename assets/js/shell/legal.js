// Documentos legais: Política de Privacidade e Termos de Uso (janelas abertas pelo menu do usuário e pelo rodapé).
// Os dados da instituição vêm de data/legal-info.js; o que não foi informado aparece marcado, nunca inventado.

const legalDado = (valor) => valor
    ? escapeHtml(valor)
    : '<mark class="legal__pendente">A informar pelo hospital</mark>';

function legalCabecalho() {
    const L = LEGAL_INFO;
    return `<p class="legal__versao">Versão ${escapeHtml(L.versaoDocumentos)} · atualizada em ${escapeHtml(formatDateBR(L.atualizadoEm))}.
        Rascunho técnico baseado no funcionamento atual do sistema, sujeito à revisão jurídica.</p>`;
}

function openPrivacy() {
    const L = LEGAL_INFO;
    openModal({
        title: 'Política de Privacidade',
        size: 'lg',
        content: `<div class="modal__body legal">
        ${legalCabecalho()}

        <h3>1. Quem é o responsável</h3>
        <p>O sistema <strong>${escapeHtml(APP_INFO.nome)}</strong> é operado por ${escapeHtml(APP_INFO.hospital)}.</p>
        <ul>
            <li>Razão social: ${legalDado(L.controlador.razaoSocial)}</li>
            <li>CNPJ: ${legalDado(L.controlador.cnpj)}</li>
            <li>Endereço: ${legalDado(L.controlador.endereco)}</li>
            <li>Encarregado pelo tratamento de dados pessoais: ${legalDado(L.encarregado.nome)} · e-mail: ${legalDado(L.encarregado.email)}</li>
        </ul>

        <h3>2. Quais dados são tratados</h3>
        <ul>
            <li><strong>Usuários do sistema:</strong> nome, usuário, e-mail de acesso, perfil de permissão e situação da conta. A senha é guardada pelo Firebase Authentication (Google); o sistema não a exibe nem a guarda em texto.</li>
            <li><strong>Pacientes:</strong> dados de identificação (como nome, nascimento, CPF, Cartão Nacional de Saúde, contatos e endereço) e <strong>dados de saúde</strong> (prontuário, evoluções, prescrições, exames, internações, dispensações de medicamentos e anexos).</li>
            <li><strong>Visitantes e acompanhantes (portaria):</strong> nome, documento, foto, paciente visitado e horários de entrada e saída.</li>
            <li><strong>Funcionários e escalas:</strong> dados cadastrais e funcionais necessários à operação.</li>
            <li><strong>Fornecedores:</strong> dados cadastrais, como CNPJ e endereço.</li>
            <li><strong>Trilha de auditoria:</strong> quem fez a ação, perfil, data e hora, o que foi feito e o registro afetado. O endereço IP e a estação de trabalho não são coletados no momento.</li>
        </ul>

        <h3>3. Para que os dados são usados</h3>
        <p>Para a assistência à saúde, o controle de estoque e de medicamentos, a segurança da portaria, a gestão administrativa e fiscal do hospital e o cumprimento de obrigações legais e regulatórias, incluindo a guarda do prontuário.
        Os dados não são usados para publicidade.</p>

        <h3>4. Base legal</h3>
        <p>O tratamento de dados de pacientes tem como bases possíveis a tutela da saúde, o cumprimento de obrigação legal ou regulatória e a execução de políticas públicas (LGPD, arts. 7º e 11).
        <mark class="legal__pendente">A base legal de cada tratamento precisa ser confirmada pelo hospital e pelo jurídico.</mark>
        O sistema não depende de consentimento para a assistência à saúde.</p>

        <h3>5. Com quem os dados são compartilhados e onde ficam</h3>
        <ul>
            <li><strong>Google (Firebase):</strong> o banco de dados, o login e os anexos ficam no projeto Firebase do hospital, operado pelo Google como fornecedor de infraestrutura. Região de armazenamento: ${legalDado(L.regiaoArmazenamento)}. Pode haver transferência internacional de dados, a validar.</li>
            <li><strong>BrasilAPI e ViaCEP:</strong> ao consultar um CNPJ ou um CEP no cadastro, o número digitado é enviado a esses serviços públicos para preencher o endereço.</li>
            <li><strong>Bibliotecas externas:</strong> o navegador baixa o estilo, os ícones e a fonte da tela de servidores de terceiros (Tailwind, unpkg e Google Fonts). Esses servidores recebem dados técnicos da conexão, como o endereço IP, mas nenhum dado de paciente.</li>
            <li>Os dados não são vendidos. Outros compartilhamentos só ocorrem por exigência legal ou por determinação da autoridade competente.</li>
        </ul>

        <h3>6. Cookies e armazenamento no navegador</h3>
        <p>O sistema <strong>não usa cookies de publicidade, de análise de audiência nem de rastreamento</strong>. Usa apenas o que é necessário para funcionar:</p>
        <ul>
            <li>armazenamento da sessão (some ao fechar a aba) para manter você conectado;</li>
            <li>preferência de tema claro/escuro, guardada neste navegador;</li>
            <li>dados técnicos do login do Firebase Authentication.</li>
        </ul>
        <p>Por serem estritamente necessários, não exigem aceite. Se no futuro forem incluídos recursos de análise ou rastreamento, haverá aviso e pedido de consentimento antes de ativá-los.</p>

        <h3>7. Por quanto tempo os dados ficam guardados</h3>
        <ul>
            <li>Prontuário: ${legalDado(L.prazosRetencao.prontuario)}.</li>
            <li>Demais dados: ${legalDado(L.prazosRetencao.demais)}.</li>
        </ul>

        <h3>8. Como os dados são protegidos</h3>
        <ul>
            <li>Acesso por conta pessoal, com perfis e permissões, e regras de segurança no banco de dados.</li>
            <li>Registro de acesso e de alterações em dados sensíveis (trilha de auditoria).</li>
            <li>Cópias de segurança exportadas pelo sistema são criptografadas com senha definida por quem as gera.</li>
            <li>Nenhuma medida elimina todo risco. Em caso de incidente de segurança que possa causar dano relevante, o hospital deve comunicar a ANPD e os titulares, conforme a LGPD.</li>
        </ul>

        <h3>9. Seus direitos</h3>
        <p>O titular pode pedir confirmação do tratamento, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários, portabilidade, informação sobre compartilhamento e revisão de decisões automatizadas (LGPD, art. 18).
        Dados de prontuário podem ter prazo de guarda obrigatório, o que limita a eliminação.</p>
        <p>Canal para pedidos: ${legalDado(L.canalTitular)}.</p>

        <h3>10. Alterações desta política</h3>
        <p>Esta política pode ser atualizada. A versão e a data ficam no topo deste texto.</p>
        </div>
        <footer class="modal__footer"><button type="button" class="btn" data-close>Fechar</button></footer>`
    });
}

function openTerms() {
    const L = LEGAL_INFO;
    openModal({
        title: 'Termos de Uso',
        size: 'lg',
        content: `<div class="modal__body legal">
        ${legalCabecalho()}

        <h3>1. Quem oferece o sistema e para quê</h3>
        <p>O <strong>${escapeHtml(APP_INFO.nome)}</strong> é uma ferramenta de trabalho de ${escapeHtml(APP_INFO.hospital)} (razão social: ${legalDado(L.controlador.razaoSocial)}; CNPJ: ${legalDado(L.controlador.cnpj)}).
        Serve à gestão de estoque, farmácia, assistência, portaria e demais rotinas do hospital. É de uso restrito a pessoas autorizadas.</p>

        <h3>2. Conta e senha</h3>
        <ul>
            <li>A conta é pessoal e intransferível. Não compartilhe seu usuário nem sua senha.</li>
            <li>Use uma senha forte e troque-a se suspeitar que outra pessoa a conhece. Avise o suporte nesse caso.</li>
            <li>Você responde pelo que for feito com a sua conta.</li>
        </ul>

        <h3>3. Regras de uso</h3>
        <ul>
            <li>Use o sistema somente para as atividades do seu cargo e dentro das permissões do seu perfil.</li>
            <li>É proibido acessar dados de pacientes ou colaboradores sem necessidade de trabalho, copiar ou divulgar essas informações, tentar burlar permissões ou usar o sistema para fins pessoais ou ilegais.</li>
            <li>Os dados de pacientes são sigilosos. O dever de sigilo continua mesmo depois de deixar a função.</li>
            <li>Registre apenas informações verdadeiras e confira antes de confirmar ações que não podem ser desfeitas.</li>
        </ul>

        <h3>4. Registro das suas ações</h3>
        <p>O sistema registra quem fez cada ação relevante, quando e em qual registro (trilha de auditoria). Esses registros podem ser usados para apurar uso indevido e cumprir obrigações legais. Veja a Política de Privacidade para mais detalhes.</p>

        <h3>5. Disponibilidade e suporte</h3>
        <p>O hospital busca manter o sistema disponível, mas não garante funcionamento ininterrupto, pois ele depende de internet e de serviços de terceiros. Para dúvidas ou problemas, use o menu <em>Suporte</em>.</p>

        <h3>6. Suspensão da conta</h3>
        <p>A conta pode ser suspensa ou encerrada quando acabar o vínculo com o hospital, quando houver suspeita de uso indevido ou por determinação da administração.</p>

        <h3>7. Propriedade intelectual</h3>
        <p>O sistema, seu código, telas e marcas pertencem aos respectivos titulares. Titular do sistema e licença de uso: <mark class="legal__pendente">A informar pelo hospital</mark>. Não copie nem redistribua o sistema sem autorização.</p>

        <h3>8. Alterações e foro</h3>
        <p>Estes termos podem mudar; a versão e a data ficam no topo. Foro: ${legalDado(L.foro)}.
        Nada nestes termos limita direitos que a lei garante ao titular dos dados ou ao usuário.</p>
        </div>
        <footer class="modal__footer"><button type="button" class="btn" data-close>Fechar</button></footer>`
    });
}

window.openPrivacy = openPrivacy;
window.openTerms = openTerms;
