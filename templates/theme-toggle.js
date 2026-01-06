/**
 * Script de Alternância de Tema
 * Suporta a troca de tema escuro/claro com persistência localStorage
 */

(function () {
    'use strict';

    // Constantes do tema
    const THEME_KEY = 'acs_theme';
    const DARK_THEME = 'dark';
    const LIGHT_THEME = 'light';

    // Inicializar tema no carregamento da página
    function initTheme() {
        const savedTheme = localStorage.getItem(THEME_KEY) || DARK_THEME;
        setTheme(savedTheme, false);
        createToggleButton();
    }

    // Definir tema
    function setTheme(theme, animate = true) {
        if (animate) {
            document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        }

        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);

        // Atualizar ícone do botão de alternância
        updateToggleIcon(theme);

        if (animate) {
            setTimeout(() => {
                document.body.style.transition = '';
            }, 300);
        }
    }

    // Alternar entre temas
    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || DARK_THEME;
        const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
        setTheme(newTheme);

        // Acionar evento personalizado para outros componentes que podem precisar de atualização
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: newTheme } }));
    }

    // Crie o botão de alternância flutuante
    function createToggleButton() {
        // Verifique se o botão já existe
        if (document.getElementById('theme-toggle-btn')) {
            return;
        }

        const button = document.createElement('button');
        button.id = 'theme-toggle-btn';
        button.className = 'theme-toggle';
        button.title = 'Toggle Theme (Dark/Light)';
        button.innerHTML = '<i class="fas fa-moon"></i>';
        button.addEventListener('click', toggleTheme);

        document.body.appendChild(button);

        // Atualizar ícone com base no tema atual
        const currentTheme = document.documentElement.getAttribute('data-theme') || DARK_THEME;
        updateToggleIcon(currentTheme);
    }

    // Atualizar ícone do botão de alternância
    function updateToggleIcon(theme) {
        const button = document.getElementById('theme-toggle-btn');
        if (!button) return;

        const icon = button.querySelector('i');
        if (icon) {
            if (theme === LIGHT_THEME) {
                icon.className = 'fas fa-sun';
                button.title = 'Switch to Dark Theme';
            } else {
                icon.className = 'fas fa-moon';
                button.title = 'Switch to Light Theme';
            }
        }
    }

    //  Tema atual
    function getCurrentTheme() {
        return document.documentElement.getAttribute('data-theme') || DARK_THEME;
    }

    //Expor funções globalmente para uso externo
    window.ThemeToggle = {
        toggle: toggleTheme,
        setTheme: setTheme,
        getCurrentTheme: getCurrentTheme,
        DARK: DARK_THEME,
        LIGHT: LIGHT_THEME
    };

    // Inicializar quando DOM estiver pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTheme);
    } else {
        initTheme();
    }
})();
