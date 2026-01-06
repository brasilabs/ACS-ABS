// =============================================================================
// ACS-AM Melhorias de segurança
// =============================================================================
// Este arquivo contém melhorias de segurança para a interface web
// Inclua este arquivo ANTES do código principal da aplicação
// =============================================================================

(function () {
    'use strict';

    // =========================================================================
    // 1. Funções de validação de entrada
    // =========================================================================

    window.ACSecurity = {

        /**
         * Validar número de série
         * @param {string} sn - Número de série a validar
         * @returns {string} Número de série validado
         * @throws {Error} Se a validação falhar
         */
        validateSerialNumber: function (sn) {
            if (!sn || typeof sn !== 'string') {
                throw new Error('É necessário o número do série.');
            }

            // Números de série: alfanumérico, traço, sublinhado, 1-64 caracteres
            const snRegex = /^[A-Z0-9\-_]{1,64}$/i;

            if (!snRegex.test(sn)) {
                throw new Error('Formato de número de série inválido. Apenas alfanumérico, traço e sublinhado são permitidos.');
            }

            return sn.trim();
        },

        /**
         * Validar SSID
         * @param {string} ssid - SSID do WiFi a validar
         * @returns {string} SSID validado
         * @throws {Error} Se a validação falhar
         */
        validateSSID: function (ssid) {
            if (!ssid || typeof ssid !== 'string') {
                throw new Error('O SSID é obrigatório.');
            }

            const trimmed = ssid.trim();

            // SSID: 1-32 Caracteres
            if (trimmed.length < 1 || trimmed.length > 32) {
                throw new Error('O SSID deve ter entre 1 e 32 caracteres.');
            }

            // Permitido: alfanumérico, espaço, traço, sublinhado
            const ssidRegex = /^[a-zA-Z0-9\s\-_]+$/;

            if (!ssidRegex.test(trimmed)) {
                throw new Error('O SSID contém caracteres inválidos. Somente caracteres alfanuméricos, espaço, traço e sublinhado são permitidos.');
            }

            return trimmed;
        },

        /**
         * Validar Senha WiFi
         * @param {string} password - Senha WiFi a validar
         * @param {boolean} required - Se a senha é obrigatória
         * @returns {string} Senha validada
         * @throws {Error} Se a validação falhar
         */
        validateWiFiPassword: function (password, required = false) {
            if (!password || password === '') {
                if (required) {
                    throw new Error('A senha é obrigatória');
                }
                return ''; //Senha vazia significa nenhuma alteração
            }

            // Mínimo de 8 caracteres.
            if (password.length < 8) {
                throw new Error('A senha deve ter pelo menos 8 caracteres');
            }

            // WPA2 máximo: 63 caracteres
            if (password.length > 63) {
                throw new Error('A senha deve ter maximo de 63 caracteres');
            }

            // Permitir apenas caracteres ASCII imprimíveis
            const validCharsRegex = /^[\x20-\x7E]+$/;
            if (!validCharsRegex.test(password)) {
                throw new Error('A senha contém caracteres inválidos. Use apenas caracteres ASCII imprimíveis.');
            }

            return password;
        },

        /**
         * Higienizar HTML para evitar XSS
         * @param {string} str - Cadeia de caracteres a higienizar
         * @returns {string} Coluna higienizada
         */
        sanitizeHTML: function (str) {
            if (!str) return '';

            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        },

        /**
         * Escape de entidades HTML
         * @param {string} str - A string a ser revertida.
         * @returns {string} Cadeia de caracteres de escape
         */
        escapeHTML: function (str) {
            if (!str) return '';

            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };

            return str.replace(/[&<>"']/g, m => map[m]);
        }
    };

    // =========================================================================
    // 2. Limitação de taxa
    // =========================================================================

    window.RateLimiter = {
        calls: {},
        limits: {
            'reboot': { max: 3, window: 60000 },      // 3 por minuto
            'refresh': { max: 10, window: 60000 },    // 10 por minuto
            'wifi': { max: 5, window: 60000 },        // 5 por minuto
            'api': { max: 30, window: 60000 }         // 30 por minuto
        },

        /**
         * Verificar se a ação está limitada
         * @param {string} action - Nome da ação
         * @returns {boolean} True se permitido, lança erro se limitado
         */
        check: function (action) {
            const now = Date.now();
            const limit = this.limits[action] || this.limits['api'];

            if (!this.calls[action]) {
                this.calls[action] = [];
            }

            // Remover chamadas antigas fora da janela de tempo
            this.calls[action] = this.calls[action].filter(
                time => now - time < limit.window
            );

            if (this.calls[action].length >= limit.max) {
                const waitTime = Math.ceil((this.calls[action][0] + limit.window - now) / 1000);
                throw new Error(`Limite de taxa excedido. Aguarde ${waitTime} seconds.`);
            }

            this.calls[action].push(now);
            return true;
        },

        /**
         * Redefinir o limitador de taxa para ação específica
         * @param {string} action - Nome da ação
         */
        reset: function (action) {
            if (action) {
                this.calls[action] = [];
            } else {
                this.calls = {};
            }
        }
    };

    // =========================================================================
    // 3. Armazenamento Seguro
    // =========================================================================

    window.SecureStorage = {
        /**
         * Criptografia simples (melhor do que nada, mas use HTTPS!)
         * @param {string} text - Texto para encriptar
         * @returns {string} Texto encriptado
         */
        encrypt: function (text) {
            // Criptografia XOR simples com chave aleatória
            // NOTA: Isto NÃO é seguro! Use HTTPS e sessões do lado do servidor!
            return btoa(text);
        },

        /**
         * Simplementar descodificação
         * @param {string} encriptado - Texto encriptado
         * @returns {string} Texto descriptografado:
         */
        decrypt: function (encrypted) {
            try {
                return atob(encrypted);
            } catch (e) {
                return '';
            }
        },

        /**
         * Salvar a chave da API com segurança
         * @param {string} key - Chave de API
         */
        saveApiKey: function (key) {
            if (!key) return;

            // Use sessionStorage em vez de localStorage (desmarcado ao fechar o navegador)
            sessionStorage.setItem('acs_api_key', this.encrypt(key));

            // Definir expiração (1 hora)
            const expiration = Date.now() + (60 * 60 * 1000);
            sessionStorage.setItem('acs_api_key_exp', expiration.toString());
        },

        /**
         * Obter chave de API
         * @returns {string} Chave de API ou string vazia
         */
        getApiKey: function () {
            const encrypted = sessionStorage.getItem('acs_api_key');
            const expiration = sessionStorage.getItem('acs_api_key_exp');

            if (!encrypted || !expiration) {
                return '';
            }

            // VERIFICAR A DATA DE VALIDADE
            if (Date.now() > parseInt(expiration)) {
                this.clearApiKey();
                return '';
            }

            return this.decrypt(encrypted);
        },

        /**
         *Limpar chave de API
         */
        clearApiKey: function () {
            sessionStorage.removeItem('acs_api_key');
            sessionStorage.removeItem('acs_api_key_exp');
        }
    };

    // =========================================================================
    // 4. Tratamento de erros de rede com nova tentativa
    // =========================================================================

    window.fetchWithRetry = async function (url, options = {}, retries = 3, backoff = 1000) {
        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(url, options);

                // Se o erro do servidor e não a última tentativa, tente novamente
                if (response.status >= 500 && i < retries - 1) {
                    console.warn(`Erro do servidor ${response.status}, vamos tentar novamente ${backoff * (i + 1)}ms...`);
                    await new Promise(resolve => setTimeout(resolve, backoff * (i + 1)));
                    continue;
                }

                return response;
            } catch (error) {
                //Erro de rede.
                if (i === retries - 1) {
                    throw new Error(`Erro de rede após ${retries} Tentativas: ${error.message}`);
                }

                console.warn(`Erro de rede, vamos tentar novamente ${backoff * (i + 1)}ms...`);
                await new Promise(resolve => setTimeout(resolve, backoff * (i + 1)));
            }
        }
    };

    // =========================================================================
    // 5. Verificação de cabeçalhos de segurança
    // =========================================================================

    window.checkSecurityHeaders = async function () {
        try {
            const response = await fetch('/api/stats', { method: 'HEAD' });

            const warnings = [];

            // Verificar se há cabeçalhos de segurança
            if (!response.headers.get('X-Content-Type-Options')) {
                warnings.push('Missing X-Content-Type-Options header');
            }

            if (!response.headers.get('X-Frame-Options')) {
                warnings.push('Missing X-Frame-Options header');
            }

            if (!response.headers.get('X-XSS-Protection')) {
                warnings.push('Missing X-XSS-Protection header');
            }

            if (!response.headers.get('Strict-Transport-Security') && window.location.protocol === 'https:') {
                warnings.push('Missing HSTS header (HTTPS only)');
            }

            if (warnings.length > 0) {
                console.warn('Security warnings:', warnings);
            }

            return warnings;
        } catch (error) {
            console.error('Falha ao verificar cabeçalhos de segurança:', error);
            return [];
        }
    };

    // =========================================================================
    // 6. Desativar Consola em Produção
    // =========================================================================

    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        //Desativar métodos de consola em produção
        const noop = function () { };
        console.log = noop;
        console.warn = noop;
        console.error = noop;
        console.info = noop;
        console.debug = noop;
    }

    // =========================================================================
    // 7. Denunciante de Violação da Política de Segurança de Conteúdo (CSP)
    // =========================================================================

    document.addEventListener('securitypolicyviolation', (e) => {
        console.error('Violação de CSP:', {
            blockedURI: e.blockedURI,
            violatedDirective: e.violatedDirective,
            originalPolicy: e.originalPolicy
        });

        //Opcionalmente, enviar para o servidor para registo
        // fetch('/api/csp-report', {
        //     method: 'POST',
        //     body: JSON.stringify({
        //         blockedURI: e.blockedURI,
        //         violatedDirective: e.violatedDirective
        //     })
        // });
    });

    // =========================================================================
    // 8.Inicializar Verificações de Segurança ao Carregar
    // =========================================================================

    document.addEventListener('DOMContentLoaded', () => {
        // Verifique se há HTTPS (pule para host local e IPs privados)
        const hostname = window.location.hostname;
        const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
        const isPrivateIP = /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(hostname);

        if (window.location.protocol !== 'https:' && !isLocalhost && !isPrivateIP) {
            // HTTPS warning - desativado porque muitas implantações usam HTTP por trás do proxy
            // Descomente abaixo para mostrar o aviso
            /*
            console.warn('WARNING: Não está a usar HTTPS! Os seus dados não estão encriptados.');

            // Show warning banner only for public access
            const banner = document.createElement('div');
            banner.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#ff9800;color:#fff;padding:10px;text-align:center;z-index:9999;';
            banner.innerHTML = '<strong>⚠️ Security Warning:</strong> This connection is not secure. Please use HTTPS.';
            document.body.insertBefore(banner, document.body.firstChild);
            */
        }

        // Verificar cabeçalhos de segurança
        checkSecurityHeaders();

        // Migrar de localStorage para sessionStorage
        const oldKey = localStorage.getItem('acs_api_key');
        if (oldKey) {
            SecureStorage.saveApiKey(oldKey);
            localStorage.removeItem('acs_api_key');
        }
    });

    // =========================================================================
    // 9. Evite o Clickjacking
    // =========================================================================

    if (window.top !== window.self) {
        // A página está num iframe
        console.warn('Página carregada no iframe - possível tentativa de clickjacking');

        // Romper com o iframe
        window.top.location = window.self.location;
    }

    // =========================================================================
    // 10.Exportar para uso na aplicação principal
    // =========================================================================

    console.info('Módulo de segurança ACS carregado');

})();
