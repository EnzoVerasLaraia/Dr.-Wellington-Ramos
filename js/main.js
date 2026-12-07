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
  const texto = document.getElementById('preview');
  const bolha = texto && texto.closest('.chat__bubble');
  const ctaGerador = document.getElementById('builder-cta');

  if (form && texto && bolha && ctaGerador) {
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
      const mensagem = compor();
      ctaGerador.href = waUrl(mensagem);
      if (texto.textContent === mensagem) return;

      clearTimeout(troca);
      if (!animar) {
        bolha.classList.remove('is-out');
        texto.textContent = mensagem;
        return;
      }
      // Saída rápida, entrada um pouco mais lenta
      bolha.classList.add('is-out');
      troca = setTimeout(() => {
        texto.textContent = mensagem;
        bolha.classList.remove('is-out');
      }, 120);
    };

    // Hora no canto da bolha, como numa conversa de verdade
    const hora = document.getElementById('preview-time');
    if (hora) {
      const agora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      hora.textContent = agora();
      setInterval(() => { hora.textContent = agora(); }, 30000);
    }

    // Digitar o nome atualiza na hora; trocar de opção ganha a transição
    form.addEventListener('input', (event) => renderizar(event.target.type === 'radio'));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      ctaGerador.click();
    });
    renderizar(false);
  }

  // ---- Azulejos que giram -------------------------------------------------
  // Nos painéis de Brasília, cada peça podia ser assentada em qualquer
  // posição. Aqui a pessoa gira as peças com um toque (ou passando o mouse),
  // e o mural do topo vira uma peça de vez em quando enquanto está na tela.
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');

  const girar = (peca) => {
    if (!peca || peca.hasAttribute('data-turning')) return;
    const atual = parseFloat(getComputedStyle(peca).getPropertyValue('--r')) || 0;
    peca.style.setProperty('--r', String(atual + 1));
    if (reduzir.matches || typeof peca.animate !== 'function') return;

    // A peça "sai" da parede, gira e assenta de novo
    peca.setAttribute('data-turning', '');
    const anim = peca.animate(
      [
        { scale: '1', boxShadow: '0 0 0 0 rgb(0 0 0 / 0)' },
        { scale: '0.86', boxShadow: '0 14px 26px -10px rgb(0 0 0 / 0.35)', offset: 0.45 },
        { scale: '1', boxShadow: '0 0 0 0 rgb(0 0 0 / 0)' },
      ],
      { duration: 640, easing: 'cubic-bezier(0.33, 1, 0.68, 1)' }
    );
    const soltar = () => peca.removeAttribute('data-turning');
    anim.onfinish = soltar;
    anim.oncancel = soltar;
  };

  const girarTodas = (painel) => {
    painel.querySelectorAll('.tile').forEach((peca, i) => {
      setTimeout(() => girar(peca), i * 70);
    });
  };

  document.querySelectorAll('[data-tiles]').forEach((painel) => {
    const emLinha = painel.closest('.treat__row');

    // Toque ou clique: no mural gira a peça tocada; nos tratamentos, o painel todo
    painel.addEventListener('click', (event) => {
      if (emLinha) girarTodas(painel);
      else girar(event.target.closest('.tile'));
    });

    if (!mouse.matches) return;
    if (emLinha) {
      // Passar o mouse sobre o tratamento gira o painel dele
      emLinha.addEventListener('pointerenter', () => girarTodas(painel));
    } else {
      let ultima = null;
      painel.addEventListener('pointerover', (event) => {
        const peca = event.target.closest('.tile');
        if (peca && peca !== ultima) girar(peca);
        ultima = peca;
      });
      painel.addEventListener('pointerleave', () => { ultima = null; });
    }
  });

  // O mural do topo se mexe sozinho, uma peça por vez, só enquanto aparece
  const mural = document.querySelector('.mural[data-tiles]');
  if (mural && 'IntersectionObserver' in window) {
    const pecas = Array.from(mural.querySelectorAll('.tile'));
    let naTela = false;
    let anterior = -1;

    new IntersectionObserver(([entrada]) => {
      naTela = entrada.isIntersecting;
    }).observe(mural);

    setTimeout(() => {
      setInterval(() => {
        if (!naTela || document.hidden || reduzir.matches || pecas.length < 2) return;
        let i;
        do { i = Math.floor(Math.random() * pecas.length); } while (i === anterior);
        anterior = i;
        girar(pecas[i]);
      }, 2600);
    }, 1600);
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

  // ---- Vídeo "como chegar" (Instagram) ------------------------------------
  // O script do Instagram pesa e rastreia; só entra quando a pessoa chega
  // perto da seção de endereço. Até lá (ou se falhar) fica o link do vídeo.
  const video = document.querySelector('.band__video');
  if (video) {
    const carregarInstagram = () => {
      if (window.instgrm && window.instgrm.Embeds) {
        window.instgrm.Embeds.process();
        return;
      }
      if (document.getElementById('ig-embed')) return;
      const script = document.createElement('script');
      script.id = 'ig-embed';
      script.async = true;
      script.src = 'https://www.instagram.com/embed.js';
      document.body.appendChild(script);
    };

    if ('IntersectionObserver' in window) {
      const vigia = new IntersectionObserver((entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          vigia.disconnect();
          carregarInstagram();
        }
      }, { rootMargin: '600px 0px' });
      vigia.observe(video);
    } else {
      carregarInstagram();
    }
  }

  // ---- Ano no rodapé ------------------------------------------------------
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
