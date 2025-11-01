// JS Minha Conta
document.addEventListener('DOMContentLoaded', async () => {

    // --- 1. Pega o Token e Verifica ---
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        console.log("Nenhum token encontrado, redirecionando para login...");
        window.location.href = 'login.html'; // Mude para o nome da sua tela de login
        return;
    }

        // --- 3. LÓGICA DO HEADER (Logout, Dropdown) ---
    // Lógica do Dropdown do Perfil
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

    // --- 2. Seletores de Elementos ---
    // (A maioria dos seus seletores originais)
    const profileName = document.getElementById('profile-name');
    const profileEmail = document.getElementById('profile-email');
    const profilePhone = document.getElementById('profile-phone');
    // Spans Pessoais
    const personalNomeSpan = document.getElementById('personal-nome');
    const personalEmailSpan = document.getElementById('personal-email');
    const personalTelefoneSpan = document.getElementById('personal-telefone');
    const personalCpfSpan = document.getElementById('personal-cpf');
    const personalNascimentoSpan = document.getElementById('personal-nascimento');
    // Spans Endereço
    const addressCepSpan = document.getElementById('address-cep');
    const addressRuaSpan = document.getElementById('address-rua');
    const addressNumeroSpan = document.getElementById('address-numero');
    const addressComplementoSpan = document.getElementById('address-complemento');
    const addressBairroSpan = document.getElementById('address-bairro');
    const addressCidadeSpan = document.getElementById('address-cidade');
    const addressEstadoSpan = document.getElementById('address-estado');
    // Botões
    const logoutButton = document.getElementById('logout-button');
    const deleteAccountButton = document.querySelector('.btn-delete-account');
    // Forms e Botões de Edição
    const editPersonalButton = document.querySelector('.btn-edit-personal');
    const editAddressButton = document.querySelector('.btn-edit-address');
    const formEditPersonal = document.getElementById('form-edit-personal');
    const formEditAddress = document.getElementById('form-edit-address');
    const cancelEditPersonalButton = document.querySelector('.btn-cancel-edit-personal');
    const cancelEditAddressButton = document.querySelector('.btn-cancel-edit-address');
    const personalEditMessage = document.getElementById('personal-edit-message');
    const addressEditMessage = document.getElementById('address-edit-message');

    // --- 3. Função para buscar e preencher dados (GET /api/clientes/me) ---
    async function fetchAndDisplayProfile() {
        try {
            const response = await fetch('http://localhost:8080/api/clientes/me', {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const cliente = await response.json();
                console.log("Dados do perfil:", cliente);
                displayUserData(cliente); // Chama função para mostrar
                populatePersonalForm(cliente);
                populateAddressForm(cliente);
            } else if (response.status === 401 || response.status === 403) {
                handleAuthError();
            } else {
                handleGenericError(response);
            }
        } catch (error) {
            handleNetworkError(error);
        }
    }

    // --- 4. Função para exibir dados no HTML ---
    function displayUserData(cliente) {
        const nome = cliente.nomeCompleto || '-';
        const email = cliente.usuario ? cliente.usuario.email : '-';
        const telefone = cliente.telefone || '-';
        const cpf = cliente.cpf || '-';
        const nascimento = cliente.dataNascimento ? formatarData(cliente.dataNascimento) : '-';
        
        if (profileName) profileName.textContent = nome;
        if (profileEmail) profileEmail.textContent = email;
        if (profilePhone) profilePhone.textContent = telefone;
        
        if (personalNomeSpan) personalNomeSpan.textContent = nome;
        if (personalEmailSpan) personalEmailSpan.textContent = email;
        if (personalTelefoneSpan) personalTelefoneSpan.textContent = telefone;
        if (personalCpfSpan) personalCpfSpan.textContent = cpf;
        if (personalNascimentoSpan) personalNascimentoSpan.textContent = nascimento;

        if (cliente.endereco) {
            if (addressCepSpan) addressCepSpan.textContent = cliente.endereco.cep || '-';
            if (addressRuaSpan) addressRuaSpan.textContent = cliente.endereco.rua || '-';
            if (addressNumeroSpan) addressNumeroSpan.textContent = cliente.endereco.numero || '-';
            if (addressComplementoSpan) addressComplementoSpan.textContent = cliente.endereco.complemento || '-';
            if (addressBairroSpan) addressBairroSpan.textContent = cliente.endereco.bairro || '-';
            if (addressCidadeSpan) addressCidadeSpan.textContent = cliente.endereco.cidade || '-';
            if (addressEstadoSpan) addressEstadoSpan.textContent = cliente.endereco.estado || '-';
        }
    }

    // --- 5. Funções para PREENCHER os formulários de edição ---
    function populatePersonalForm(cliente) {
        document.getElementById('edit-nome').value = cliente.nomeCompleto || '';
        document.getElementById('edit-telefone').value = cliente.telefone || '';
        document.getElementById('edit-nascimento').value = cliente.dataNascimento || ''; // YYYY-MM-DD
        document.getElementById('edit-senha').value = ''; // Sempre vazio por segurança
    }
    
    function populateAddressForm(cliente) {
        if (cliente.endereco) {
            document.getElementById('edit-cep').value = cliente.endereco.cep || '';
            document.getElementById('edit-enderecoRua').value = cliente.endereco.rua || '';
            document.getElementById('edit-numero').value = cliente.endereco.numero || '';
            document.getElementById('edit-complemento').value = cliente.endereco.complemento || '';
            document.getElementById('edit-bairro').value = cliente.endereco.bairro || '';
            document.getElementById('edit-cidade').value = cliente.endereco.cidade || '';
            document.getElementById('edit-estado').value = cliente.endereco.estado || '';
        }
    }

    // --- 6. Função ÚNICA de Salvar (PUT /api/clientes/me) ---
    async function handleSave(event) {
        event.preventDefault(); 
        clearMessages();
        console.log("Tentando salvar dados...");

        const updateDTO = {
            nomeCompleto: document.getElementById('edit-nome').value,
            telefone: document.getElementById('edit-telefone').value,
            dataNascimento: document.getElementById('edit-nascimento').value,
            senha: document.getElementById('edit-senha').value,
            cep: document.getElementById('edit-cep').value,
            rua: document.getElementById('edit-enderecoRua').value,
            numero: document.getElementById('edit-numero').value,
            complemento: document.getElementById('edit-complemento').value,
            bairro: document.getElementById('edit-bairro').value,
            cidade: document.getElementById('edit-cidade').value,
            estado: document.getElementById('edit-estado').value
        };
        
        if (updateDTO.senha === "") {
            delete updateDTO.senha;
        }

        try {
            const response = await fetch('http://localhost:8080/api/clientes/me', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateDTO)
            });

            if (response.ok) {
                showFeedbackMessage(personalEditMessage, "Dados atualizados com sucesso!", true);
                showFeedbackMessage(addressEditMessage, "Dados atualizados com sucesso!", true);
                
                localStorage.setItem('userName', updateDTO.nomeCompleto);
                await fetchAndDisplayProfile(); 
                
                hideEditForm(formEditPersonal, formEditPersonal.closest('.profile-card').querySelector('.profile-card-body'));
                hideEditForm(formEditAddress, formEditAddress.closest('.profile-card').querySelector('.profile-card-body'));
            } else {
                 showFeedbackMessage(personalEditMessage, "Erro ao salvar. Tente novamente.", false);
                 showFeedbackMessage(addressEditMessage, "Erro ao salvar. Tente novamente.", false);
            }
        } catch(error) {
            console.error("Erro ao atualizar dados:", error);
            showFeedbackMessage(personalEditMessage, "Erro de conexão ao salvar.", false);
            showFeedbackMessage(addressEditMessage, "Erro de conexão ao salvar.", false);
        }
    }

    // ===================================================================
    // --- 7. Função de Excluir (CORRIGIDA) ---
    // ===================================================================
    // Agora esta função APENAS redireciona para a página de confirmação.
    // A lógica de API DELETE foi movida para 'excluir-conta-cliente.js'.
    function handleDeleteAccount() {
        console.log("Redirecionando para a página de confirmação de exclusão...");
        window.location.href = 'excluir-conta-cliente.html';
    }
    // ===================================================================
    // --- FIM DA CORREÇÃO ---
    // ===================================================================


    // --- 8. Listeners de Eventos (Seu código original, agora correto) ---

    // Botão Editar Pessoal
    if (editPersonalButton && formEditPersonal) {
        const cardBody = editPersonalButton.closest('.profile-card').querySelector('.profile-card-body');
        editPersonalButton.addEventListener('click', () => {
            showEditForm(formEditPersonal, cardBody);
        });
        cancelEditPersonalButton.addEventListener('click', () => {
            hideEditForm(formEditPersonal, cardBody);
            fetchAndDisplayProfile(); 
        });
        formEditPersonal.addEventListener('submit', handleSave); 
    }

    // Botão Editar Endereço
    if (editAddressButton && formEditAddress) {
        const cardBody = editAddressButton.closest('.profile-card').querySelector('.profile-card-body');
        editAddressButton.addEventListener('click', () => {
            showEditForm(formEditAddress, cardBody);
        });
        cancelEditAddressButton.addEventListener('click', () => {
            hideEditForm(formEditAddress, cardBody);
            fetchAndDisplayProfile(); 
        });
        formEditAddress.addEventListener('submit', handleSave);
    }
    
    // Botão Excluir Conta
    if (deleteAccountButton) {
        // Este listener agora chama a nova Função 7 (que apenas redireciona)
        deleteAccountButton.addEventListener('click', handleDeleteAccount);
    }

    // Botão de Logout
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // --- 9. Funções Auxiliares (Seu código original) ---
    function showEditForm(formElement, cardBodyElement) {
        if (formElement) formElement.style.display = 'block';
        if (cardBodyElement) cardBodyElement.style.display = 'none';
        clearMessages();
    }
    function hideEditForm(formElement, cardBodyElement) {
        if (formElement) formElement.style.display = 'none';
        if (cardBodyElement) cardBodyElement.style.display = 'block';
        clearMessages();
    }
    function clearMessages() {
        if (personalEditMessage) personalEditMessage.textContent = '';
        if (addressEditMessage) addressEditMessage.textContent = '';
        if (personalEditMessage) personalEditMessage.className = 'edit-message';
        if (addressEditMessage) addressEditMessage.className = 'edit-message';
    }
    function showFeedbackMessage(element, message, isSuccess = true) {
        if (element) {
            element.textContent = message;
            element.className = isSuccess ? 'edit-message success' : 'edit-message error';
        }
    }
    function formatarData(dataISO) { // YYYY-MM-DD
        const partes = dataISO.split('-');
        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`; // DD/MM/YYYY
        }
        return dataISO;
    }
    function handleAuthError() {
        console.error("Token inválido/expirado.");
        localStorage.clear();
        alert("Sua sessão expirou. Faça login novamente.");
        window.location.href = 'login.html';
    }
    async function handleGenericError(response) {
        const errorText = await response.text();
        console.error("Erro ao buscar dados:", response.status, errorText);
        if (profileName) profileName.textContent = "Erro ao carregar dados";
    }
    function handleNetworkError(error) {
        console.error('Falha na requisição:', error);
        if (profileName) profileName.textContent = "Erro de conexão";
    }

    // --- 10. Busca Inicial dos Dados ---
    fetchAndDisplayProfile();

}); // Fim do DOMContentLoaded