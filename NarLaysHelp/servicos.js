document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SEGURANÇA E DADOS GLOBAIS ---
    const token = localStorage.getItem('jwtToken');
    const nome = localStorage.getItem('userName');
    
    // --- 2. O "SEGURANÇA" DA PÁGINA ---
    if (!token) {
        localStorage.clear();
        window.location.href = 'login.html'; 
        return; 
    }

    // --- 3. LÓGICA DO HEADER (Logout, Dropdown) ---
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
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

    // --- 4. LÓGICA DA PÁGINA DE SERVIÇOS ---
    const categoryButtonsList = document.getElementById('category-buttons-list');
    const subcategoryGridTitle = document.getElementById('subcategory-grid-title');
    const subcategoryCardContainer = document.getElementById('subcategory-card-container');
    let allCategoriesData = []; 

    // --- 5. Função para Carregar Categorias ---
    async function loadCategorias() {
        try {
            const response = await fetch('http://localhost:8080/api/categorias');
            if (!response.ok) { throw new Error('Falha ao carregar categorias.'); }
            
            allCategoriesData = await response.json();
            
            if (allCategoriesData.length > 0) {
                renderCategoryButtons(allCategoriesData);
                renderSubcategoryCards(allCategoriesData[0]); 
            } else {
                categoryButtonsList.innerHTML = '<li>Nenhuma categoria encontrada.</li>';
                subcategoryGridTitle.textContent = 'Nenhum serviço disponível.';
            }
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            categoryButtonsList.innerHTML = '<li><span style="color: red;">Erro ao carregar categorias.</span></li>';
        }
    }

    // --- 6. Função para Renderizar Botões de Categoria ---
    function renderCategoryButtons(categories) {
        categoryButtonsList.innerHTML = ''; 
        categories.forEach((category, index) => {
            const li = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = category.nome;
            button.dataset.index = index; 

            if (index === 0) { button.classList.add('active'); }

            button.addEventListener('click', () => {
                categoryButtonsList.querySelectorAll('button.active').forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                renderSubcategoryCards(category);
            });

            li.appendChild(button);
            categoryButtonsList.appendChild(li);
        });
    }

    // --- 7. Função para Renderizar Cards de Subcategoria (A CORREÇÃO) ---
    function renderSubcategoryCards(category) {
        subcategoryCardContainer.innerHTML = ''; 
        subcategoryGridTitle.textContent = `Serviços em ${category.nome}`;

        if (!category.subcategorias || category.subcategorias.length === 0) {
            subcategoryCardContainer.innerHTML = '<p>Nenhuma especialidade cadastrada para esta categoria.</p>';
            return;
        }

        category.subcategorias.forEach(sub => {
            const cardLink = document.createElement('a');
            cardLink.href = `lista-profissionais.html?subcategoriaId=${sub.id}&nome=${encodeURIComponent(sub.nome)}`;

            
            cardLink.className = 'subcategory-card';
            
            const name = document.createElement('span');
            name.textContent = sub.nome;
            cardLink.appendChild(name);
            subcategoryCardContainer.appendChild(cardLink);
        });
    }

    // --- 8. INICIA A LÓGICA DA PÁGINA ---
    loadCategorias();

}); // Fim do DOMContentLoaded