// JS Cadastro de Prestador (CORRIGIDO E MELHORADO)
document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('form-cadastro-prestador');
    const errorMessageDivPrestador = document.getElementById('error-message-prestador');

    // --- Elementos para o layout de serviços (Seu código original, está ótimo) ---
    const categoryListColumn = document.getElementById('category-list-column');
    const categoryButtonsList = document.getElementById('category-buttons-list');
    const subcategoryCheckboxColumn = document.getElementById('subcategory-checkbox-column');
    const subcategoryCheckboxTitle = document.getElementById('subcategory-checkbox-title');
    const servicesCheckboxContainer = document.getElementById('services-checkbox-container');
    const servicesErrorMessage = document.getElementById('services-error-message');
    
    let allCategoriesData = [];
    let activeCategoryId = null; // <-- NOVO: Vamos guardar a categoria principal selecionada

    // --- 1. Função para carregar e exibir serviços ---
    async function loadAndRenderServices() {
        if (!categoryButtonsList || !servicesCheckboxContainer || !subcategoryCheckboxTitle) {
            console.warn("Elementos de seleção de serviço não encontrados.");
            return;
        }

        try {
            // <-- CORRIGIDO: O endpoint que criamos foi /api/categorias
            const response = await fetch('http://localhost:8080/api/categorias'); 

            if (!response.ok) {
                throw new Error(`Erro ${response.status} ao buscar categorias.`);
            }
            allCategoriesData = await response.json();
            renderMainCategoryButtons(allCategoriesData);

        } catch (error) {
            console.error("Falha ao carregar serviços:", error);
            if (categoryButtonsList) {
                categoryButtonsList.innerHTML = '<p class="error-message">Erro ao carregar categorias.</p>';
            }
            if (servicesCheckboxContainer) {
                servicesCheckboxContainer.innerHTML = '<p class="error-message">Recarregue a página.</p>';
            }
            subcategoryCheckboxTitle.textContent = "Erro";
        }
    }

    // --- 1a. Renderiza Botões das Categorias (Esquerda) ---
    function renderMainCategoryButtons(categories) {
        if (!categoryButtonsList) return;
        categoryButtonsList.innerHTML = ''; // Limpa

        if (!categories || categories.length === 0) {
            categoryButtonsList.innerHTML = '<p>Nenhuma categoria.</p>';
            renderSubcategoryCheckboxes(null);
            return;
        }

        categories.forEach((category, index) => {
            const li = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = category.nome;
            button.dataset.categoryIndex = index;
            button.dataset.categoryId = category.id; // <-- NOVO: Guardar o ID da Categoria
            
            button.addEventListener('click', () => {
                categoryButtonsList.querySelectorAll('button.active').forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                activeCategoryId = category.id; // <-- NOVO: Salva o ID da categoria principal clicada
                renderSubcategoryCheckboxes(category);
            });
            li.appendChild(button);
            categoryButtonsList.appendChild(li);
        });

        // Seleciona o primeiro por padrão
        const firstButton = categoryButtonsList.querySelector('button');
        if (firstButton) {
            firstButton.classList.add('active');
            activeCategoryId = categories[0].id; // <-- NOVO: Salva o ID do primeiro
            renderSubcategoryCheckboxes(categories[0]);
        } else {
            renderSubcategoryCheckboxes(null);
        }
    }

    // --- 1b. Renderiza Checkboxes (Direita) ---
    function renderSubcategoryCheckboxes(category) {
        if (!servicesCheckboxContainer || !subcategoryCheckboxTitle) return;
        servicesCheckboxContainer.innerHTML = ''; // Limpa

        if (category && category.subcategorias && category.subcategorias.length > 0) {
            subcategoryCheckboxTitle.textContent = `Serviços em ${category.nome}:`;
            category.subcategorias.forEach(sub => {
                const div = document.createElement('div');
                div.classList.add('checkbox-item');
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                // ID único para o label funcionar
                checkbox.id = `sub-${sub.id}`; 
                checkbox.name = 'subcategorias';
                
                // <-- CORRIGIDO: O backend precisa do ID, não do NOME.
                checkbox.value = sub.id; 
                
                const label = document.createElement('label');
                label.htmlFor = checkbox.id;
                label.textContent = sub.nome;
                div.appendChild(checkbox);
                div.appendChild(label);
                servicesCheckboxContainer.appendChild(div);
            });
        } else {
            subcategoryCheckboxTitle.textContent = category ? `Nenhum serviço específico em ${category.nome}` : "Selecione uma categoria à esquerda";
            servicesCheckboxContainer.innerHTML = `<p style="text-align: center; color: #888; padding: 20px 0;">${category ? 'Não há subcategorias.' : '...'}</p>`;
        }
    }

    // --- 2. Chama a função inicial para carregar ---
    loadAndRenderServices();


    // --- 3. Listener de SUBMIT do Formulário (COMPLETAMENTE REFEITO) ---
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorMessageDivPrestador.textContent = '';
        if (servicesErrorMessage) servicesErrorMessage.style.display = 'none';

        // --- Monta o objeto JSON "ANINHADO" como o Prestador.java espera ---
        
        // 1. Objeto 'usuario' (para login)
        const usuario = {
            email: document.getElementById('email-prestador').value,
            senha: document.getElementById('senha-prestador').value
        };

        // 2. Objeto 'endereco'
        const endereco = {
            cep: document.getElementById('cep-prestador').value.replace(/\D/g, ''),
            rua: document.getElementById('endereco-prestador').value,
            numero: document.getElementById('numero-prestador').value,
            complemento: document.getElementById('complemento-prestador').value,
            bairro: document.getElementById('bairro-prestador').value,
            cidade: document.getElementById('cidade-prestador').value,
            estado: document.getElementById('estado-prestador').value
        };

        // 3. Objeto 'categoriaPrincipal' (backend espera: { "id": 1 })
        if (!activeCategoryId) {
            errorMessageDivPrestador.textContent = 'Erro: Categoria principal não foi selecionada.';
            return;
        }
        const categoriaPrincipal = {
            id: parseInt(activeCategoryId)
        };

        // 4. Lista 'subcategorias' (backend espera: [ { "id": 1 }, { "id": 2 } ])
        const subcategorias = [];
        const checkboxes = document.querySelectorAll('input[name="subcategorias"]:checked');
        checkboxes.forEach((checkbox) => {
            subcategorias.push({ id: parseInt(checkbox.value) });
        });

        // Validação: Exige pelo menos um serviço
        if (subcategorias.length === 0) {
            if (servicesErrorMessage) {
                servicesErrorMessage.textContent = 'Selecione pelo menos um serviço que você oferece.';
                servicesErrorMessage.style.display = 'block';
            }
            document.querySelector('.service-selection-fieldset')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // --- 5. Objeto 'prestadorData' (O OBJETO PRINCIPAL) ---
        // Mapeia os IDs do HTML para os nomes dos campos no Java
        const prestadorData = {
            // Campos do Prestador.java
            nomeCompleto: document.getElementById('nome-prestador').value,
            dataNascimento: document.getElementById('nascimento-prestador').value, // (O HTML type="date" envia no formato YYYY-MM-DD, que o Java entende)
            cpf: document.getElementById('cpf-prestador').value.replace(/\D/g, ''), // (Do novo campo CPF)
            cnpj: document.getElementById('cnpj-prestador').value.replace(/\D/g, '') || null, // (Do novo campo CNPJ)
            telefone: document.getElementById('telefone-prestador').value.replace(/\D/g, ''),
            
            // Dados profissionais
            tempoExperiencia: document.getElementById('experiencia').value,
            areasAtuacao: document.getElementById('atuacao').value,
            descricaoServicos: document.getElementById('descricao').value, // (backend é 'descricaoServicos')

            // Disponibilidade
            diasSemanaDisponiveis: document.getElementById('dias').value, // (backend é 'diasSemanaDisponiveis')
            horariosTrabalho: document.getElementById('horarios').value,
            tempoResposta: document.getElementById('tempo-resposta').value,

            // Dados Bancários
            nomeTitularConta: document.getElementById('titular-nome').value,
            cpfCnpjTitular: document.getElementById('titular-doc').value.replace(/\D/g, ''), // (backend é 'cpfCnpjTitular')
            banco: document.getElementById('banco').value,
            agencia: document.getElementById('agencia').value,
            contaCorrente: document.getElementById('conta').value,
            tipoConta: document.getElementById('tipo-conta').value, // (O HTML envia "CONTA_CORRENTE", que o Java Enum entende)
            chavePix: document.getElementById('chave-pix').value,

            // --- OS OBJETOS ANINHADOS ---
            usuario: usuario,
            endereco: endereco,
            categoriaPrincipal: categoriaPrincipal,
            subcategorias: subcategorias
        };

        // Limpa o CNPJ se estiver vazio (para não dar erro de 'unique' no banco)
        if (prestadorData.cnpj === "") {
            prestadorData.cnpj = null;
        }

        console.log("Enviando dados COMPLETOS e ANINHADOS do prestador:", JSON.stringify(prestadorData, null, 2));

        // --- Envia para a API ---
        try {
            // Este endpoint está correto!
            const response = await fetch('http://localhost:8080/api/auth/register/prestador', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(prestadorData),
            });

            // --- Trata a Resposta ---
            if (response.ok) {
                console.log('Cadastro de prestador realizado com sucesso!');
                window.location.href = 'conta-criada-prestador.html'; // O seu JS original estava certo
            } else {
                // Tratamento de erro (Seu código original, está ótimo)
                console.error('Erro no cadastro - Status:', response.status);
                let errorText = await response.text();
                
                try {
                     // Tenta ler como JSON (erro de validação do Spring)
                    const errorData = JSON.parse(errorText);
                    errorMessageDivPrestador.textContent = `Erro: ${errorData.message || 'Verifique os dados.'}`;
                } catch (jsonError) {
                    // Se não for JSON, mostra o texto puro (erro de 'unique constraint')
                    if (errorText.includes("constraint [usuarios_email_key]")) {
                         errorMessageDivPrestador.textContent = "Erro: Este e-mail já está em uso.";
                    } else if (errorText.includes("constraint [prestadores_cpf_key]")) {
                         errorMessageDivPrestador.textContent = "Erro: Este CPF já está em uso.";
                    } else if (errorText.includes("constraint [prestadores_cnpj_key]")) {
                         errorMessageDivPrestador.textContent = "Erro: Este CNPJ já está em uso.";
                    } else {
                         errorMessageDivPrestador.textContent = `Erro ${response.status}: ${errorText || 'Não foi possível cadastrar.'}`;
                    }
                }
            }
        } catch (error) {
            console.error('Falha na requisição:', error);
            errorMessageDivPrestador.textContent = 'Erro ao conectar com o servidor. Verifique sua conexão e tente novamente.';
        }
    });

}); // Fim do DOMContentLoaded