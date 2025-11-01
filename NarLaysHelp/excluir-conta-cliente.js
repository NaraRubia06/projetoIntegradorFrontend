document.addEventListener('DOMContentLoaded', () => {

    // 1. Segurança: Verifica se o usuário está logado
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        localStorage.clear();
        window.location.href = 'login.html'; // Mude para o nome da sua tela de login
        return;
    }

    const form = document.getElementById('form-excluir-conta');
    const inputSenha = document.getElementById('senha');
    const errorMessage = document.getElementById('error-message');
    const btnConfirmar = document.getElementById('btn-confirmar-exclusao');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorMessage.textContent = '';
        btnConfirmar.disabled = true;
        btnConfirmar.textContent = 'Excluindo...';

        const senha = inputSenha.value;
        if (!senha) {
            errorMessage.textContent = 'Por favor, digite sua senha.';
            btnConfirmar.disabled = false;
            btnConfirmar.textContent = 'Sim, excluir minha conta';
            return;
        }

        try {
            // 2. Chama o endpoint DELETE, enviando a senha no corpo
            const response = await fetch('http://localhost:8080/api/clientes/me', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ senha: senha }) // Envia o DTO { "senha": "..." }
            });

            if (response.ok) {
                // 3. SUCESSO! Limpa tudo e redireciona
                localStorage.clear();
                window.location.href = 'conta-excluida-sucesso.html';
            } else if (response.status === 401) {
                // 4. ERRO: Senha Incorreta
                const errorText = await response.text();
                errorMessage.textContent = errorText; // "Senha incorreta."
            } else {
                // 5. ERRO: Outro erro
                errorMessage.textContent = 'Erro ao excluir a conta. Tente novamente.';
            }

        } catch (error) {
            console.error('Erro de rede:', error);
            errorMessage.textContent = 'Erro de conexão. Tente novamente.';
        }

        btnConfirmar.disabled = false;
        btnConfirmar.textContent = 'Sim, excluir minha conta';
    });
});