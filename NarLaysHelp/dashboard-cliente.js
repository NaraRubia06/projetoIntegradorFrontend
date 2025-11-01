// JS Dashboard Cliente (Versão Corrigida e Unificada)
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Pega os Dados do localStorage (que o login.js salvou) ---
    const token = localStorage.getItem('jwtToken');
    const nome = localStorage.getItem('userName');
    const userType = localStorage.getItem('userType');

    // --- 2. O "SEGURANÇA" DA PÁGINA ---
    if (!token || userType !== 'CLIENTE') {
        console.log("Nenhum token/tipo de usuário válido, redirecionando para login...");
        localStorage.clear(); // Limpa qualquer dado inválido
        window.location.href = 'login.html'; // (Mude se o nome da sua tela de login for outro)
        return; // Para a execução do script
    }

    // --- 3. ATUALIZA O NOME DO USUÁRIO ---
    const userNamePlaceholder = document.getElementById('user-name-placeholder');
    if (userNamePlaceholder) {
        userNamePlaceholder.textContent = nome || 'Usuário'; // Usa o nome salvo
    }
    
    // --- 4. LÓGICA DO BOTÃO DE LOGOUT ---
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.clear(); // Limpa TODOS os dados
            console.log("Logout...");
            window.location.href = 'login.html'; // (Mude se o nome da sua tela de login for outro)
        });
    }

    // --- 5. LÓGICA DO DROPDOWN DO PERFIL ---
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

    // --- 6. FUNÇÃO PARA CARREGAR CONTADORES DE SERVIÇOS ---
    
    // Seleciona os spans dos números (declarados UMA VEZ)
    const countSolicitado = document.getElementById('count-solicitado');
    const countAgendado = document.getElementById('count-agendado');
    const countFinalizado = document.getElementById('count-finalizado');
    const countCancelado = document.getElementById('count-cancelado');

    async function loadDashboardCounts() {
        try {
            // Chama o novo endpoint que criamos
            const response = await fetch('http://localhost:8080/api/solicitacoes/me/counts', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const counts = await response.json();
                
                // Atualiza o HTML com os números do backend
                if (countSolicitado) countSolicitado.textContent = counts.orcamentoSolicitado;
                if (countAgendado) countAgendado.textContent = counts.agendado;
                if (countFinalizado) countFinalizado.textContent = counts.finalizado;
                if (countCancelado) countCancelado.textContent = counts.cancelado;

            } else {
                console.error("Erro ao buscar contagens:", response.status);
                // Deixa os números como '0' se falhar
                if (countSolicitado) countSolicitado.textContent = '0';
                if (countAgendado) countAgendado.textContent = '0';
                if (countFinalizado) countFinalizado.textContent = '0';
                if (countCancelado) countCancelado.textContent = '0';
            }
        } catch (error) {
            console.error('Erro de rede ao buscar contagens:', error);
        }
    }

    // --- 7. LÓGICA DOS CARDS (PROFISSIONAIS EM DESTAQUE) ---
    // (Esta função ainda usa placeholders, vamos arrumar em seguida)
    function setupProfessionalCardInteractions() {
        const professionalCards = document.querySelectorAll('.professional-card');
        professionalCards.forEach(card => {
            const favoriteIcon = card.querySelector('.favorite-icon');
            const viewProfileButton = card.querySelector('.btn-view-profile');
            const requestQuoteButton = card.querySelector('.btn-request-quote');
            const professionalId = card.dataset.professionalId; 

            if (favoriteIcon) {
                favoriteIcon.addEventListener('click', (event) => {
                    event.stopPropagation(); 
                    const isFavorited = favoriteIcon.classList.contains('fas');
                    if (isFavorited) {
                        favoriteIcon.classList.remove('fas');
                        favoriteIcon.classList.add('far');
                        favoriteIcon.title = "Adicionar aos Favoritos";
                        console.log(`Profissional ${professionalId} DESFAVORITADO (visualmente)`);
                    } else {
                        favoriteIcon.classList.remove('far');
                        favoriteIcon.classList.add('fas');
                        favoriteIcon.title = "Remover dos Favoritos";
                        console.log(`Profissional ${professionalId} FAVORITADO (visualmente)`);
                    }
                });
            }

            if (viewProfileButton) {
                viewProfileButton.addEventListener('click', () => {
                    console.log(`Clicou em Ver Perfil para ID: ${professionalId}`);
                    alert(`Ver perfil do profissional ${professionalId} (não implementado)`); 
                });
            }

            if (requestQuoteButton) {
                requestQuoteButton.addEventListener('click', () => {
                    console.log(`Clicou em Solicitar Orçamento para ID: ${professionalId}`);
                    alert(`Solicitar orçamento para ${professionalId} (não implementado)`); 
                });
            }
        });
    }

    // --- 8. INICIA AS FUNÇÕES DA PÁGINA ---
    loadDashboardCounts(); // Chama a nova função de contagem
    setupProfessionalCardInteractions(); // Chama a função antiga (dos cards)

}); // Fim do DOMContentLoaded