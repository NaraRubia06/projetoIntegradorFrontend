document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SEGURANÇA E HEADER ---
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        localStorage.clear();
        window.location.href = 'login.html';
        return;
    }
    
    // Lógica do Logout
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // Lógica do Dropdown (Seu código)
    const profileMenuTrigger = document.getElementById('profile-menu-trigger');
    const profileMenuDropdown = document.getElementById('profile-menu-dropdown');
    const profileMenuContainer = profileMenuTrigger?.closest('.profile-menu-container'); 
    if (profileMenuTrigger && profileMenuDropdown && profileMenuContainer) {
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

    // --- 2. LÓGICA DA PÁGINA ---
    const tituloPagina = document.getElementById('page-title'); // (Seu HTML usa 'page-title')
    const categoryTagDisplay = document.getElementById('category-tag-display'); // (Seu HTML)
    const gridContainer = document.getElementById('professionals-results-grid'); // (Seu HTML)
    
    // Pega os parâmetros da URL
    const urlParams = new URLSearchParams(window.location.search);
    const subcategoriaId = urlParams.get('subcategoriaId');
    const subcategoriaNome = urlParams.get('nome'); 

    // Atualiza o título
    if (subcategoriaNome) {
        const nomeFormatado = subcategoriaNome.toUpperCase();
        if (tituloPagina) tituloPagina.textContent = `${nomeFormatado}S DISPONÍVEIS`;
        if (categoryTagDisplay) categoryTagDisplay.textContent = `PROFISSIONAL - ${subcategoriaNome}`;
        document.title = `NarLays Help - ${subcategoriaNome}s`;
    } else {
        // Fallback se a URL estiver errada
        if (tituloPagina) tituloPagina.textContent = "PROFISSIONAIS DISPONÍVEIS";
    }


    // --- 3. SELETORES DO MODAL ---
    const modal = document.getElementById('modal-orcamento');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalForm = document.getElementById('form-orcamento');
    const modalNomePrestador = document.getElementById('modal-nome-prestador');
    const modalDescricao = document.getElementById('modal-descricao');
    const modalData = document.getElementById('modal-data');
    const modalError = document.getElementById('modal-error-message');
    const modalSubmitBtn = document.getElementById('modal-submit-btn');

    let prestadorSelecionado = null; // Guarda o ID e Nome do prestador clicado
    let prestadoresGlobais = []; // Guarda a lista de prestadores

    // --- 4. FUNÇÕES DO MODAL ---
    function showModal(prestador) {
        prestadorSelecionado = prestador; 
        modalNomePrestador.textContent = prestador.nomeCompleto;
        if (modal) modal.style.display = 'flex';
    }
    function closeModal() {
        if (modal) modal.style.display = 'none';
        if (modalError) modalError.style.display = 'none';
        if (modalForm) modalForm.reset(); 
    }
    
    // Listeners para fechar o modal
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) { closeModal(); }
        });
    }

    // Listener para ENVIAR A SOLICITAÇÃO (O POST)
    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            modalError.style.display = 'none';
            modalSubmitBtn.disabled = true;
            modalSubmitBtn.textContent = 'Enviando...';

            const dto = {
                prestadorId: prestadorSelecionado.id,
                subcategoriaId: subcategoriaId,
                descricao: modalDescricao.value,
                dataSugerida: modalData.value || null
            };

            try {
                const response = await fetch('http://localhost:8080/api/solicitacoes', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(dto)
                });

                if (response.ok) {
                    closeModal();
                    alert('Solicitação de orçamento enviada com sucesso!');
                } else {
                    const erroMsg = await response.text();
                    throw new Error(erroMsg || 'Erro ao enviar solicitação.');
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

    // --- 5. FUNÇÕES DE CARREGAR E RENDERIZAR OS PRESTADORES ---
    async function fetchPrestadores(id) {
        if (!gridContainer) return;
        gridContainer.innerHTML = '<p class="loading-placeholder">Buscando profissionais...</p>';

        // ESTE É O BLOCO TRY/CATCH QUE ESTAVA FALTANDO
        try {
            const response = await fetch(`http://localhost:8080/api/prestadores/por-subcategoria/${id}`);
            
            if (!response.ok) {
                throw new Error('Falha ao buscar prestadores.');
            }
            
            prestadoresGlobais = await response.json(); // Salva na variável global
            renderPrestadores(prestadoresGlobais);

        } catch (error) {
            console.error("Erro no fetch:", error);
            gridContainer.innerHTML = '<p class="no-results">Erro ao carregar profissionais. Tente novamente.</p>';
        }
    }

    function renderPrestadores(prestadores) {
        gridContainer.innerHTML = ''; 

        if (!prestadores || prestadores.length === 0) {
            gridContainer.innerHTML = '<p class="no-results">Nenhum profissional encontrado para este serviço.</p>';
            return;
        }

        prestadores.forEach(prestador => {
            // Usa os dados do DTO que o backend envia
            const starsHTML = `<i class="fas fa-star"></i> ${prestador.avaliacao.toFixed(1)}`;
            
            // Usa o HTML do seu arquivo
            const cardHTML = `
                <div class="professional-list-card" data-professional-id="${prestador.id}">
                    <div class="card-left">
                        <img src="placeholder-avatar.png" alt="Foto ${prestador.nomeCompleto}" class="pro-list-photo">
                    </div>
                    <div class="card-center">
                        <h2>${prestador.nomeCompleto}</h2>
                        <p class="pro-list-category">${prestador.cidade} - ${prestador.estado.toUpperCase()} <a href="#" class="pro-list-view-profile-link" data-id="${prestador.id}">Ver Perfil</a></p>
                        <p class="pro-list-price">${prestador.valorAPartir}</p>
                        <div class="pro-list-rating">
                            ${starsHTML}
                            <span>(0 avaliações)</span>
                        </div>
                    </div>
                    <div class="card-right">
                        <button class="btn btn-primary btn-request-quote-list" data-id="${prestador.id}">Solicitar Orçamento</button>
                        <button class="btn btn-secondary btn-chat-list" data-id="${prestador.id}">Chat</button>
                    </div>
                </div>
            `;
            gridContainer.innerHTML += cardHTML;
        });
        
        addCardButtonListeners(); // Liga os botões
    }

    // --- 6. FUNÇÃO PARA LIGAR OS BOTÕES DOS CARDS ---
    function addCardButtonListeners() {
        // Botão "Ver Perfil"
        document.querySelectorAll('.pro-list-view-profile-link').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const proId = e.currentTarget.dataset.id;
                window.location.href = `perfil-profissional.html?id=${proId}&subId=${subcategoriaId}`;
            });
        });
        
        // Botão "Solicitar Orçamento"
        document.querySelectorAll('.btn-request-quote-list').forEach(button => {
            button.addEventListener('click', (e) => {
                const proId = e.currentTarget.dataset.id;
                // Encontra o prestador na lista global
                const prestadorClicado = prestadoresGlobais.find(p => p.id == proId);
                if (prestadorClicado) {
                    showModal(prestadorClicado);
                } else {
                    alert('Erro: Não foi possível encontrar dados do prestador.');
                }
            });
        });

        // Botão "Chat"
        document.querySelectorAll('.btn-chat-list').forEach(button => {
            button.addEventListener('click', (e) => {
                const proId = e.currentTarget.dataset.id;
                alert(`Funcionalidade 'Chat' com ${proId} não implementada.`);
            });
        });
    }
    
    // --- 7. INICIA A LÓGICA DA PÁGINA ---
    fetchPrestadores(subcategoriaId); 

});