// JS Cadastro de Cliente 

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-cadastro-cliente');
    const errorMessageDiv = document.getElementById('error-message');

    // Se o formulário não existir nesta página, não faz nada.
    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault(); // Impede o envio de formulário tradicional
        errorMessageDiv.textContent = ''; // Limpa mensagens de erro antigas

        // Vamos montar o objeto JSON exatamente como o backend (Cliente.java) espera.

        const clienteData = {
            // Nível 1: Campos diretos da classe Cliente.java
            nomeCompleto: document.getElementById('nome').value.trim(),
            dataNascimento: document.getElementById('nascimento').value, // (Ver NOTA 1 abaixo)
            cpf: document.getElementById('cpf').value.replace(/\D/g, ''),
            telefone: document.getElementById('telefone').value.replace(/\D/g, ''),
            
            // Nível 2: Objeto 'usuario' (referente ao Usuario.java)
            usuario: {
                email: document.getElementById('email').value.trim(),
                senha: document.getElementById('senha').value
            },
            
            // Nível 2: Objeto 'endereco' (referente ao Endereco.java)
            endereco: {
                cep: document.getElementById('cep').value.replace(/\D/g, ''),
                rua: document.getElementById('endereco').value.trim(), // O seu ID "endereco" vira o campo "rua"
                numero: document.getElementById('numero').value.trim(),
                complemento: document.getElementById('complemento').value.trim(),
                bairro: document.getElementById('bairro').value.trim(),
                cidade: document.getElementById('cidade').value.trim(),
                estado: document.getElementById('estado').value.trim()
            }
        };

        // Log de debug no console (para ver o JSON que vai pro backend)
        console.log('📦 Dados enviados para API:', JSON.stringify(clienteData, null, 2));

        try {
            // URL da sua API no IntelliJ (que está rodando em localhost:8080)
            const response = await fetch('http://localhost:8080/api/auth/register/cliente', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(clienteData) // Envia o objeto corrigido
            });

            if (response.ok) {
                // Sucesso! O backend retornou status 201 (Created)
                const clienteSalvo = await response.json();
                console.log('✅ Sucesso! Cliente salvo:', clienteSalvo);
                
                // Redireciona para a tela de sucesso
                window.location.href = 'cadastro-concluido-cliente.html';

            } else {
                // Erro! O backend retornou um status de erro (400, 500, etc)
                console.error('❌ Erro no cadastro - Status:', response.status);
                
                // Tenta ler a MENSAGEM de erro que o backend enviou (Ex: "E-mail já existe")
                const errorText = await response.text();
                console.error('Detalhes do erro:', errorText);
                errorMessageDiv.textContent = `⚠️ ${errorText}`;
            }

        } catch (error) {
            // Erro de rede (ex: API fora do ar, sem internet)
            console.error('🚫 Falha na requisição:', error);
            errorMessageDiv.textContent = 'Erro ao conectar com o servidor. Verifique se o backend (IntelliJ) está rodando.';
        }
    });
});