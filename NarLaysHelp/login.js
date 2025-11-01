document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('form-login');
    const errorMessageDiv = document.getElementById('error-message-login');

    form.addEventListener('submit', async (event) => {
        event.preventDefault(); 
        errorMessageDiv.textContent = ''; 

        const email = document.getElementById('email').value;
        const senha = document.getElementById('senha').value;

        const loginData = {
            email: email,
            senha: senha
        };

        try {
            const response = await fetch('http://localhost:8080/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData),
            });

           // --- TRATAMENTO DA RESPOSTA (AQUI ESTÁ A MUDANÇA) ---
            if (response.ok) { 
                const userData = await response.json(); 
                console.log('Login bem-sucedido! Dados:', userData);

                // **** ARMAZENA OS DADOS NO LOCALSTORAGE ****
                localStorage.setItem('jwtToken', userData.token); 
                localStorage.setItem('userId', userData.id);
                localStorage.setItem('userName', userData.nome);
                localStorage.setItem('userEmail', userData.email);
                localStorage.setItem('userType', userData.userType); // "CLIENTE" ou "PRESTADOR"

                // **** ROTEADOR (A GRANDE MUDANÇA) ****
                if (userData.userType === "CLIENTE") {
                    window.location.href = 'dashboard-cliente.html'; 
                
                } else if (userData.userType === "PRESTADOR") {
                    // MANDA PARA O NOVO DASHBOARD!
                    window.location.href = 'dashboard-prestador.html';
                
                } else {
                    errorMessageDiv.textContent = 'Erro: Tipo de usuário desconhecido.';
                }

                
            } else if (response.status === 401) { 
                const errorText = await response.text(); 
                console.error('Erro de autenticação:', errorText);
                errorMessageDiv.textContent = errorText; 
            } else {
                const errorText = await response.text();
                console.error('Erro no login:', response.status, errorText);
                errorMessageDiv.textContent = `Erro ${response.status}: ${errorText || 'Não foi possível fazer login.'}`;
            }

        } catch (error) {
            console.error('Falha na requisição de login:', error);
            errorMessageDiv.textContent = 'Erro ao conectar com o servidor. Verifique sua conexão e tente novamente.';
        }
    });
});