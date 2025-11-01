document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SEGURANÇA E HEADER (Padrão) ---
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        localStorage.clear();
        window.location.href = 'login.html';
        return;
    }
    
    // Lógica do Logout (Padrão)
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        // (Cole sua lógica de logout aqui)
        logoutButton.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // Lógica do Dropdown (Padrão)
    const profileMenuTrigger = document.getElementById('profile-menu-trigger');
    const profileMenuDropdown = document.getElementById('profile-menu-dropdown');
    const profileMenuContainer = profileMenuTrigger?.closest('.profile-menu-container'); 
    if (profileMenuTrigger && profileMenuDropdown && profileMenuContainer) {
        // (Cole sua lógica de dropdown aqui)
        profileMenuTrigger.addEventListener('click', (event) => { 
            event.stopPropagation();
            profileMenuContainer.classList.toggle('active');
            profileMenuTrigger.classList.toggle('active');
         });
        document.addEventListener('click', (event) => { 
            if (!profileMenuContainer.contains(event.target) && profileMenuContainer.classList.contains('active')) {
                profileMenuContainer.classList.remove('active');
                profileMenuTrigger.classList.remove('active');
            }
         });
    }

    // --- 2. LÓGICA DAS ABAS (TABS) ---
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');
    tabLinks.forEach(link => {
        link.addEventListener('click', () => {
            const tabId = link.dataset.tab;
            tabLinks.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            link.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });


    // --- 3. LÓGICA DE CARREGAR O PERFIL ---
    const urlParams = new URLSearchParams(window.location.search);
    const prestadorId = urlParams.get('id');
    const subcategoriaId = urlParams.get('subId');
    let currentPrestadorData = null; 

    const btnFavorito = document.getElementById('btn-favorito');
    const btnRequestQuote = document.querySelector('.btn-request-quote'); 
    const btnChat = document.querySelector('.btn-chat'); 

    // --- 4. SELETORES DO MODAL (NOVO) ---
    const modal = document.getElementById('modal-orcamento');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalForm = document.getElementById('form-orcamento');
    const modalNomePrestador = document.getElementById('modal-nome-prestador');
    const modalDescricao = document.getElementById('modal-descricao');
    const modalData = document.getElementById('modal-data');
    const modalError = document.getElementById('modal-error-message');
    const modalSubmitBtn = document.getElementById('modal-submit-btn');

    if (!prestadorId) {
        document.getElementById('profile-name').textContent = "Erro";
        document.getElementById('sobre-descricao').textContent = "ID do profissional não encontrado na URL.";
        return;
    }
    if (!subcategoriaId) {
        console.warn("ID da Subcategoria não encontrado. O botão 'Solicitar Orçamento' pode não funcionar.");
    }

    // --- 5. FUNÇÕES DO MODAL (NOVO) ---
    function showModal() {
        if (!currentPrestadorData) {
            alert("Erro: dados do prestador não carregados."); return;
        }
        if (!subcategoriaId) {
            alert("Erro: A subcategoria do serviço não foi especificada."); return;
        }
        modalNomePrestador.textContent = currentPrestadorData.nomeCompleto;
        if (modal) modal.style.display = 'flex';
    }
    function closeModal() {
        if (modal) modal.style.display = 'none';
        if (modalError) modalError.style.display = 'none';
        if (modalForm) modalForm.reset(); 
    }
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => {
        if (e.target === modal) { closeModal(); }
    });

    // Listener para ENVIAR A SOLICITAÇÃO (O POST)
    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            modalError.style.display = 'none';
            modalSubmitBtn.disabled = true;
            modalSubmitBtn.textContent = 'Enviando...';

            const dto = {
                prestadorId: prestadorId, 
                subcategoriaId: subcategoriaId, 
                descricao: modalDescricao.value,
                dataSugerida: modalData.value || null
            };

            try {
                const response = await fetch('http://localhost:8080/api/solicitacoes', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify(dto)
                });
                if (response.ok) {
                    closeModal();
                    alert('Solicitação de orçamento enviada com sucesso!');
                } else {
                    throw new Error(await response.text() || 'Erro ao enviar solicitação.');
                }
            } catch (error) {
                console.error('Erro ao enviar solicitação:', error);
                modalError.textContent = error.message;
                modalError.style.display = 'block';
            } finally {
                modalSubmitBtn.disabled = false;
                modalSubmitBtn.textContent = 'Enviar Solicitação';
            }
        });
    }

    // --- 6. FUNÇÃO PRINCIPAL: CARREGAR PERFIL ---
    async function fetchProfile() {
        try {
            const response = await fetch(`http://localhost:8080/api/prestadores/${prestadorId}`);
            if (response.status === 404) { 
                document.getElementById('profile-name').textContent = "Não Encontrado";
                return; 
            }
            if (!response.ok) { throw new Error('Falha ao carregar o perfil.'); }

            const data = await response.json();
            currentPrestadorData = data; // SALVA OS DADOS GLOBALMENTE
            renderProfile(data);

        } catch (error) {
            console.error("Erro no fetch:", error);
            document.getElementById('profile-name').textContent = "Erro";
        }
    }

    // ===================================================================
    // --- 7. FUNÇÃO PARA RENDERIZAR O PERFIL ---
    // ===================================================================
    function renderProfile(data) {
        
        // Header Card
        document.getElementById('profile-name').textContent = data.nomeCompleto || "Nome não informado";
        document.getElementById('profile-location').textContent = `${data.cidade} - ${data.estado}`;
        document.getElementById('profile-rating-avg').textContent = data.avaliacaoMedia.toFixed(1);
        document.getElementById('profile-rating-count').textContent = `${data.totalAvaliacoes} avaliações`;

        // --- A PARTE QUE ESTAVA FALTANDO ---
        // Aba "Sobre"
        document.getElementById('sobre-descricao').textContent = data.descricaoServicos || "Nenhuma descrição fornecida.";
        document.getElementById('sobre-experiencia').textContent = data.tempoExperiencia || "-";
        document.getElementById('sobre-dias').textContent = data.diasSemanaDisponiveis || "-";
        document.getElementById('sobre-horarios').textContent = data.horariosTrabalho || "-";
        document.getElementById('sobre-atuacao').textContent = data.areasAtuacao || "-";
        document.getElementById('sobre-resposta').textContent = data.tempoResposta || "-";

        // Preenche especialidades (subcategorias)
        const especialidadesLista = document.getElementById('sobre-especialidades');
        especialidadesLista.innerHTML = ''; // Limpa o "Carregando..."
        if (data.subcategoriasNomes && data.subcategoriasNomes.length > 0) {
            data.subcategoriasNomes.forEach(nome => {
                const li = document.createElement('li');
                li.textContent = nome;
                especialidadesLista.appendChild(li);
            });
        } else {
            especialidadesLista.innerHTML = '<li>Nenhuma especialidade listada.</li>';
        }

        // Aba "Portfólio" (Vazio por enquanto, como pedido)
        const portfolioGrid = document.getElementById('portfolio-grid');
        if (!data.portfolioFotos || data.portfolioFotos.length === 0) {
            portfolioGrid.innerHTML = '<p>Este profissional ainda não recebeu fotos ao seu portfólio.</p>';
        } else {
            // (Futuramente: data.portfolioFotos.forEach(fotoUrl => { ... }))
        }

        // Aba "Avaliações" (Vazio por enquanto, como pedido)
        const avaliacoesList = document.getElementById('avaliacoes-list');
        if (data.totalAvaliacoes === 0) {
            avaliacoesList.innerHTML = '<p>Este profissional ainda não recebeu nenhuma avaliação.</p>';
        } else {
            // (Futuramente: data.avaliacoesRecentes.forEach(review => { ... }))
        }
        // --- FIM DA PARTE QUE FALTAVA ---


        // Lógica do Favorito (do passo anterior)
        if (data.isFavorito) {
            btnFavorito.classList.add('active');
            btnFavorito.title = "Remover dos Favoritos";
        } else {
            btnFavorito.classList.remove('active');
            btnFavorito.title = "Adicionar aos Favoritos";
        }
    }
    // ===================================================================
    // --- FIM DA FUNÇÃO 7 ---
    // ===================================================================


    // --- 8. LÓGICA DE CLIQUE DOS BOTÕES DE AÇÃO ---
    
    // Botão Favorito
    if (btnFavorito) {
        btnFavorito.addEventListener('click', async () => {
            const isFavorito = btnFavorito.classList.contains('active');
            const method = isFavorito ? 'DELETE' : 'POST';
            const url = `http://localhost:8080/api/clientes/me/favoritos/${prestadorId}`;
            try {
                const response = await fetch(url, { method: method, headers: { 'Authorization': `Bearer ${token}` }});
                if (response.ok) { 
                    btnFavorito.classList.toggle('active'); 
                    // (Atualiza o title também)
                    btnFavorito.title = isFavorito ? "Adicionar aos Favoritos" : "Remover dos Favoritos";
                }
            } catch (error) { alert('Erro ao favoritar.'); }
        });
    }

    // Botão Solicitar Orçamento
    if (btnRequestQuote) {
        btnRequestQuote.addEventListener('click', showModal); // Apenas abre o modal
    }

    // Botão Chat
    if (btnChat) {
        btnChat.addEventListener('click', () => {
            alert('Funcionalidade de Chat ainda não implementada.');
        });
    }

    // --- 9. Inicia a Busca ---
    fetchProfile();

});