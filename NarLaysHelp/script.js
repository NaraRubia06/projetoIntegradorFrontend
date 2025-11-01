// Espera o HTML ser totalmente carregado antes de rodar o script
document.addEventListener('DOMContentLoaded', () => {

    /**
     * Função reutilizável para configurar um carrossel
     * @param {string} sliderId - O ID do container que rola
     * @param {string} prevId - O ID do botão de "anterior"
     * @param {string} nextId - O ID do botão de "próximo"
     * @param {string} cardSelector - O seletor CSS para encontrar um card (ex: '.testimonial-card')
     */
    function setupCarousel(sliderId, prevId, nextId, cardSelector) {
        const slider = document.getElementById(sliderId);
        const prevButton = document.getElementById(prevId);
        const nextButton = document.getElementById(nextId);

        if (!slider || !prevButton || !nextButton) {
            console.warn(`Carrossel não iniciado: Elementos não encontrados para ${sliderId}`);
            return;
        }

        // Pega o 'gap' (espaçamento) do CSS
        const sliderStyle = window.getComputedStyle(slider);
        const gap = parseFloat(sliderStyle.gap) || 25; // 25 é o fallback do nosso CSS

        // Lógica do botão "Próximo"
        nextButton.addEventListener('click', () => {
            const card = slider.querySelector(cardSelector);
            if (card) {
                // Rola o slider para a direita no tamanho de um card + o gap
                const cardWidth = card.offsetWidth;
                slider.scrollLeft += cardWidth + gap;
            }
        });

        // Lógica do botão "Anterior"
        prevButton.addEventListener('click', () => {
            const card = slider.querySelector(cardSelector);
            if (card) {
                // Rola o slider para a esquerda no tamanho de um card + o gap
                const cardWidth = card.offsetWidth;
                slider.scrollLeft -= cardWidth + gap;
            }
        });
    }

    // Inicia o carrossel de Depoimentos
    setupCarousel(
        'testimonials-slider', 
        'testimonials-prev', 
        'testimonials-next', 
        '.testimonial-card'
    );

    // Inicia o carrossel de Dicas
    setupCarousel(
        'tips-slider', 
        'tips-prev', 
        'tips-next', 
        '.tip-card'
    );

});

// TELA DE INSERIR OS DADOS CADASTRAIS DO PRESTADOR DE SERVIÇO

// Espera o HTML carregar
document.addEventListener('DOMContentLoaded', () => {

    // Pega os 3 PASSOS
    const step1 = document.getElementById('form-step-1');
    const step2 = document.getElementById('form-step-2');
    const step3 = document.getElementById('form-step-3');

    // Pega os BOTÕES
    const btnNext1 = document.getElementById('btn-next-1'); // (Step 1 -> 2)
    const btnPrev2 = document.getElementById('btn-prev-2'); // (Step 2 -> 1)
    const btnNext2 = document.getElementById('btn-next-2'); // (Step 2 -> 3)
    const btnPrev3 = document.getElementById('btn-prev-3'); // (Step 3 -> 2)

    // Função para rolar a tela para o topo
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

});