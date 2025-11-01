document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SEGURANÇA E DADOS GLOBAIS ---
    const token = localStorage.getItem('jwtToken');
    const nome = localStorage.getItem('userName');
    const userType = localStorage.getItem('userType');

    // --- 2. O "SEGURANÇA" DA PÁGINA ---
    if (!token || userType !== 'PRESTADOR') {
        localStorage.clear();
        window.location.href = 'login.html'; 
        return;
    }

    // --- 3. LÓGICA DO HEADER (Logout, Dropdown) ---
    // (Cole sua lógica de logout e dropdown aqui)
    document.getElementById('header-user-name').textContent = nome || 'Prestador';
    document.getElementById('welcome-message-prestador').textContent = `Olá, ${nome || 'Prestador'}!`;
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) { /* ... (lógica do logout) ... */ }
    const profileMenuTrigger = document.getElementById('profile-menu-trigger');
    if (profileMenuTrigger) { /* ... (lógica do dropdown) ... */ }


    // --- 4. SELETORES DOS WIDGETS ---
    const notificacoesLista = document.getElementById('widget-notificacoes-lista');
    const agendamentosLista = document.getElementById('widget-agendamentos-lista');
    // (Widgets de Ganhos e Stats (já estão "0" no HTML))


    // --- 5. FUNÇÃO: Buscar Notificações (PENDENTES) ---
    async function loadNotificacoes() {
        try {
            const response = await fetch('http://localhost:8080/api/prestador-dashboard/solicitacoes-pendentes', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Falha ao buscar notificações.');

            const solicitacoes = await response.json();
            
            notificacoesLista.innerHTML = ''; // Limpa o "Carregando..."
            if (solicitacoes.length === 0) {
                notificacoesLista.innerHTML = '<li>Nenhuma nova solicitação de orçamento.</li>';
                return;
            }

            solicitacoes.forEach(sol => {
                const li = document.createElement('li');
                // O backend envia o objeto SolicitacaoServico, mas ele não tem
                // o nome do cliente. Vamos ter que melhorar o backend depois!
                // Por agora, vamos mostrar o ID do cliente.
                // TODO: Otimizar DTO para incluir nome do cliente
                // O backend já envia 'sol.cliente.nomeCompleto' e 'sol.descricao'
                li.innerHTML = `Nova solicitação de Orçamento do(a) <strong>${sol.cliente.nomeCompleto}</strong> sobre <strong>"${sol.descricao}"</strong>.`;                notificacoesLista.appendChild(li);
            });

        } catch (error) {
            console.error(error);
            notificacoesLista.innerHTML = '<li><span style="color: red;">Erro ao carregar notificações.</span></li>';
        }
    }

    // --- 6. FUNÇÃO: Buscar Agendamentos ---
    async function loadAgendamentos() {
        try {
            const response = await fetch('http://localhost:8080/api/prestador-dashboard/agendamentos', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Falha ao buscar agendamentos.');
            
            const agendamentos = await response.json();
            
            agendamentosLista.innerHTML = ''; // Limpa o "Nenhum..."
            if (agendamentos.length === 0) {
                agendamentosLista.innerHTML = '<li>Nenhum agendamento futuro.</li>';
                return;
            }
            // (Lógica para renderizar agendamentos...)
            
        } catch (error) {
            console.error(error);
            agendamentosLista.innerHTML = '<li><span style="color: red;">Erro ao carregar agendamentos.</span></li>';
        }
    }

    // --- 7. INICIA AS FUNÇÕES DA PÁGINA ---
    loadNotificacoes();
    loadAgendamentos();
    // (Ganhos e Stats já estão "0" por padrão)

});