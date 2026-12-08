// Interações do portfólio: tema claro/escuro, barra ao rolar, revelação das seções,
// terminal do Mutare e botão de copiar e-mail.
(function () {
  const raiz = document.documentElement;
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tema ----------
  const botaoTema = document.getElementById('btn-tema');
  const corDaBarra = document.querySelector('meta[name="theme-color"]');

  function aplicarTema(tema) {
    raiz.dataset.tema = tema;
    botaoTema.setAttribute('aria-label', tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo noturno');
    corDaBarra.setAttribute('content', tema === 'escuro' ? '#0c0a17' : '#f6f5fb');
    try { localStorage.setItem('tema', tema); } catch (e) { /* navegador sem armazenamento: segue sem salvar */ }
  }
  aplicarTema(raiz.dataset.tema);

  botaoTema.addEventListener('click', () => {
    const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    if (!document.startViewTransition || semMovimento) {
      aplicarTema(novo);
      return;
    }
    // O novo tema aparece num círculo que cresce a partir do botão
    const r = botaoTema.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transicao = document.startViewTransition(() => aplicarTema(novo));
    transicao.ready.then(() => {
      raiz.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  // ---------- Barra compacta depois de rolar ----------
  const barra = document.getElementById('barra');
  const atualizarBarra = () => barra.classList.toggle('rolou', scrollY > 40);
  addEventListener('scroll', atualizarBarra, { passive: true });
  atualizarBarra();

  // ---------- Revelação ao rolar ----------
  document.querySelectorAll('.grupos .revelar').forEach((el, i) => el.style.setProperty('--atraso', `${i * 0.08}s`));
  const revelar = document.querySelectorAll('.revelar');
  if (!('IntersectionObserver' in window) || semMovimento) {
    revelar.forEach((el) => el.classList.add('visivel'));
  } else {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visivel');
          observador.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revelar.forEach((el) => observador.observe(el));
  }

  // ---------- Terminal do Mutare: digita quando aparece ----------
  const terminal = document.getElementById('terminal');
  const linhas = [...terminal.querySelectorAll('p')];
  function mostrarTudo() { linhas.forEach((p) => p.classList.add('escrita')); }

  if (semMovimento || !('IntersectionObserver' in window)) {
    mostrarTudo();
  } else {
    const textos = linhas.map((p) => p.textContent);
    const digitar = async () => {
      for (let i = 0; i < linhas.length; i++) {
        const p = linhas[i];
        p.textContent = '';
        p.classList.add('escrita', 'cursor');
        for (const letra of textos[i]) {
          p.textContent += letra;
          await new Promise((ok) => setTimeout(ok, 14));
        }
        await new Promise((ok) => setTimeout(ok, 120));
        if (i < linhas.length - 1) p.classList.remove('cursor');
      }
    };
    const observaTerminal = new IntersectionObserver((entradas) => {
      if (entradas[0].isIntersecting) {
        observaTerminal.disconnect();
        digitar();
      }
    }, { threshold: 0.4 });
    observaTerminal.observe(terminal);
  }

  // ---------- Copiar e-mail ----------
  const botaoCopiar = document.getElementById('btn-copiar');
  const aviso = document.getElementById('aviso-copia');
  botaoCopiar.addEventListener('click', async () => {
    const email = botaoCopiar.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      botaoCopiar.textContent = 'E-mail copiado';
      aviso.textContent = '';
    } catch (e) {
      aviso.textContent = `Não foi possível copiar. O e-mail é ${email}.`;
    }
    setTimeout(() => { botaoCopiar.textContent = 'Copiar e-mail'; }, 2500);
  });
})();
