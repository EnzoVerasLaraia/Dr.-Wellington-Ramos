/* Dr. Wellington Ramos, dentista na Ceilândia
   Todo o site leva a uma conversa no WhatsApp. Este arquivo monta os links
   com mensagens prontas, cuida do gerador de mensagem, do menu e da barra
   fixa do celular. Sem dependências. */

(() => {
  'use strict';

  // ---- Configuração -------------------------------------------------------
  const WHATSAPP = '5561985622021'; // (61) 98562-2021
  const MSG_PADRAO = 'Olá, Dr. Wellington! Vim pelo site e quero agendar uma avaliação.';

  const waUrl = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

  // ---- Links de WhatsApp com mensagem pronta ------------------------------
  document.querySelectorAll('[data-wa]').forEach((link) => {
    if (link.id === 'builder-cta') return; // controlado pelo gerador
    link.href = waUrl(link.dataset.msg || MSG_PADRAO);
  });

  // Conversão: registra o clique em qualquer ferramenta de medição instalada
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-wa]');
    if (!link) return;
    const origem = link.dataset.cta || 'desconhecido';

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'whatsapp_click', { cta: origem });
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: 'whatsapp_click', cta: origem });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Contact', { content_name: origem });
    }
  });

  // ---- Gerador de mensagem -----------------------------------------------
  const form = document.getElementById('builder');
  const bolha = document.getElementById('preview');
  const ctaGerador = document.getElementById('builder-cta');

  if (form && bolha && ctaGerador) {
    const ASSUNTOS = {
      avaliacao: 'quero agendar uma avaliação',
      dor: 'estou com dor de dente e preciso de atendimento',
      limpeza: 'quero agendar uma limpeza',
      clareamento: 'quero saber sobre clareamento dental',
      estetica: 'quero saber sobre estética do sorriso',
      botox: 'quero saber sobre botox',
    };
    const PERIODOS = {
      manha: 'Prefiro horário pela manhã.',
      tarde: 'Prefiro horário à tarde.',
      qualquer: '',
    };

    const limparNome = (valor) => {
      const nome = String(valor || '').trim().replace(/\s+/g, ' ');
      return nome ? nome.charAt(0).toLocaleUpperCase('pt-BR') + nome.slice(1) : '';
    };

    const compor = () => {
      const dados = new FormData(form);
      const nome = limparNome(dados.get('nome'));
      const assunto = ASSUNTOS[dados.get('assunto')] || ASSUNTOS.avaliacao;
      const periodo = PERIODOS[dados.get('periodo')] || '';

      const partes = ['Olá, Dr. Wellington!'];
      if (nome) partes.push(`Aqui é ${nome}.`);
      partes.push(`Vim pelo site e ${assunto}.`);
      if (periodo) partes.push(periodo);
      return partes.join(' ');
    };

    let troca;
    const renderizar = (animar) => {
      const texto = compor();
      ctaGerador.href = waUrl(texto);
      if (bolha.textContent === texto) return;

      clearTimeout(troca);
      if (!animar) {
        bolha.classList.remove('is-out');
        bolha.textContent = texto;
        return;
      }
      // Saída rápida, entrada um pouco mais lenta
      bolha.classList.add('is-out');
      troca = setTimeout(() => {
        bolha.textContent = texto;
        bolha.classList.remove('is-out');
      }, 120);
    };

    // Digitar o nome atualiza na hora; trocar de opção ganha a transição
    form.addEventListener('input', (event) => renderizar(event.target.type === 'radio'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      ctaGerador.click();
    });
    renderizar(false);
  }

  // ---- Menu do celular ----------------------------------------------------
  const botaoMenu = document.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');
  const conteudo = [document.querySelector('main'), document.querySelector('footer')];

  if (botaoMenu && menu) {
    const definirMenu = (aberto) => {
      botaoMenu.setAttribute('aria-expanded', String(aberto));
      botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('is-open', aberto);
      document.documentElement.classList.toggle('menu-open', aberto);
      conteudo.forEach((el) => { if (el) el.inert = aberto; });
      if (aberto) {
        const primeiro = menu.querySelector('a');
        if (primeiro) primeiro.focus({ preventScroll: true });
      }
    };

    botaoMenu.addEventListener('click', () => {
      definirMenu(botaoMenu.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) definirMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        definirMenu(false);
        botaoMenu.focus();
      }
    });
    window.matchMedia('(min-width: 1080px)').addEventListener('change', (event) => {
      if (event.matches) definirMenu(false);
    });
  }

  // ---- Barra fixa do celular ---------------------------------------------
  // Aparece quando o botão do topo sai da tela e some quando outro botão
  // de agendamento já está visível, para nunca mostrar dois iguais.
  const dock = document.getElementById('dock');
  const ctaTopo = document.getElementById('hero-cta');
  const alvos = ['hero-cta', 'builder-cta', 'band-cta']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (dock && ctaTopo && 'IntersectionObserver' in window) {
    const visiveis = new Set();
    const atualizar = () => {
      const passouDoTopo = ctaTopo.getBoundingClientRect().bottom < 0;
      const mostrar = passouDoTopo && visiveis.size === 0;
      dock.classList.toggle('is-visible', mostrar);
      dock.inert = !mostrar;
    };
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) visiveis.add(entrada.target);
        else visiveis.delete(entrada.target);
      });
      atualizar();
    });
    alvos.forEach((alvo) => observador.observe(alvo));
  }

  // ---- Ano no rodapé ------------------------------------------------------
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
