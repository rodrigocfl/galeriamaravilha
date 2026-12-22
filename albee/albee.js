/* Albee — assistente do app da Galeria Maravilha.
 * Cérebro: Claude (rota /albee/api.php). Voz e ouvido: Gemini Live (token temporário gerado no servidor).
 * Sincronizar garimpo: fila na Hostinger, executada pelo notebook com o Claude Code + Claude in Chrome.
 */
(function () {
  'use strict';
  const API = '/albee/api.php';
  const HIST = 'albee_hist';
  let uid = 0;

  /* ---------- utilidades ---------- */
  const chave = () => { try { return localStorage.getItem('gm_chave') || ''; } catch (e) { return ''; } };
  const el = (tag, attrs, ...filhos) => {
    const n = document.createElement(tag);
    for (const k in (attrs || {})) {
      if (k === 'class') n.className = attrs[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    filhos.flat().forEach(f => { if (f != null) n.append(f.nodeType ? f : document.createTextNode(String(f))); });
    return n;
  };
  const svg = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const real = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const tocar = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} };

  async function api(a, dados) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ a, chave: chave() }, dados || {})) });
    let j = null;
    try { j = await r.json(); } catch (e) {}
    if (!j || !j.ok) throw new Error((j && j.erro) || ('Erro ' + r.status));
    return j;
  }

  function esfera(tam, girando) {
    const id = 'alb' + (++uid);
    return svg(`<svg class="alb-esfera" width="${tam}" height="${tam}" viewBox="22 22 156 156" aria-hidden="true"><defs><clipPath id="c${id}"><circle cx="100" cy="100" r="78"/></clipPath><filter id="f${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><radialGradient id="h${id}" cx="35%" cy="30%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#c${id})"><rect width="200" height="200" fill="#5e1220"/><g filter="url(#f${id})" class="${girando === false ? '' : 'alb-gira'}"><circle cx="70" cy="80" r="48" fill="#e76f51"/><circle cx="135" cy="120" r="52" fill="#c6a26b"/><circle cx="95" cy="150" r="40" fill="#8f1d33"/><circle cx="140" cy="60" r="30" fill="#f4d58d"/></g><circle cx="100" cy="100" r="78" fill="url(#h${id})"/></g></svg>`);
  }
  const IC = {
    voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4"/></svg>',
    ondas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    engrenagem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
  };

  /* ---------- microfone: grava em PCM 16 kHz e monta WAV (funciona no Safari e no Chrome do iPhone) ---------- */
  const WORKLET = `class Mic extends AudioWorkletProcessor{constructor(){super();this.buf=[];this.pos=0}
  process(ins){const c=ins[0]&&ins[0][0];if(!c)return true;const passo=sampleRate/16000;
  for(;this.pos<c.length;this.pos+=passo){const s=Math.max(-1,Math.min(1,c[Math.floor(this.pos)]));this.buf.push(s<0?s*32768:s*32767)}
  this.pos-=c.length;if(this.buf.length>=640){this.port.postMessage(Int16Array.from(this.buf).buffer);this.buf=[]}return true}}
  registerProcessor('alb-mic',Mic);`;
  const Gravador = (function () {
    let ctx = null, stream = null, no = null, ouvinte = null, pronto = null;
    function contexto() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.resume) ctx.resume(); return ctx; }
    function abrir() {
      contexto();   // nasce no toque (exigência do iPhone)
      if (pronto) return pronto;
      pronto = (async () => {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
        const fonte = ctx.createMediaStreamSource(stream);
        no = new AudioWorkletNode(ctx, 'alb-mic');
        const mudo = ctx.createGain(); mudo.gain.value = 0;
        fonte.connect(no); no.connect(mudo); mudo.connect(ctx.destination);
        no.port.onmessage = e => { if (ouvinte) ouvinte(new Int16Array(e.data)); };
      })().catch(e => { pronto = null; throw e; });
      return pronto;
    }
    function fechar() {
      ouvinte = null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      try { no && no.disconnect(); } catch (e) {}
      stream = null; no = null; pronto = null;
    }
    const rms = ch => { let s = 0; for (let i = 0; i < ch.length; i++) s += ch[i] * ch[i]; return Math.sqrt(s / ch.length) / 32768; };
    function wav(chunks) {
      const n = chunks.reduce((t, c) => t + c.length, 0), buf = new ArrayBuffer(44 + n * 2), d = new DataView(buf);
      const txt = (o, t) => { for (let i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); };
      txt(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); txt(8, 'WAVE'); txt(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); txt(36, 'data'); d.setUint32(40, n * 2, true);
      let o = 44; chunks.forEach(c => { for (let i = 0; i < c.length; i++, o += 2) d.setInt16(o, c[i], true); });
      let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
      return btoa(s);
    }
    /* Escuta até a pessoa falar e fazer uma pausa; devolve o áudio da fala em WAV (base64), ou '' se nada foi dito. */
    function capturarFala(opc) {
      opc = opc || {};
      return new Promise(resolve => {
        let pre = [], fala = [], falando = false, silencio = 0, dur = 0, ruido = 0.006, n = 0, espera = 0;
        const fim = r => { ouvinte = null; resolve(r); };
        ouvinte = ch => {
          const v = rms(ch), seg = ch.length / 16000; n++;
          if (opc.nivel) opc.nivel(v);
          if (!falando) {
            if (n > 3) ruido = ruido * 0.95 + Math.min(v, 0.05) * 0.05;
            pre.push(ch); if (pre.length > 12) pre.shift();
            espera += seg;
            if (v > Math.max(0.018, ruido * 3)) { falando = true; fala = pre.slice(); }
            else if (opc.desistir && espera > opc.desistir) fim('');
          } else {
            fala.push(ch); dur += seg;
            if (v < Math.max(0.014, ruido * 2.2)) silencio += seg; else silencio = 0;
            if (silencio > (opc.pausa || 1.1) || dur > 30) fim(dur - silencio < 0.35 ? '' : wav(fala));
          }
        };
        capturarFala.cancelar = () => fim(null);
        capturarFala.concluir = () => fim(falando && dur > 0.35 ? wav(fala) : '');
      });
    }
    return { abrir, fechar, capturarFala, contexto };
  })();

  /* ---------- ditado: grava, o Gemini transcreve e o texto entra no campo ---------- */
  const Ditado = (function () {
    let ativo = false;
    async function alternar() {
      if (ativo) { Gravador.capturarFala.concluir && Gravador.capturarFala.concluir(); return; }
      tocar();
      try { await Gravador.abrir(); } catch (e) { alert('Preciso de permissão para usar o microfone.'); return; }
      ativo = true; btnDitar.classList.add('ouvindo'); campo.placeholder = 'Ouvindo… fale e pare um instante';
      const audio = await Gravador.capturarFala({ pausa: 1.6, desistir: 12 });
      btnDitar.classList.remove('ouvindo');
      if (audio) {
        campo.placeholder = 'Transcrevendo…';
        try { const t = (await api('ouvir', { audio })).texto; if (t) { campo.value = (campo.value ? campo.value.replace(/\s*$/, ' ') : '') + t; campo.dispatchEvent(new Event('input')); } }
        catch (e) { alert(e.message); }
      }
      ativo = false; campo.placeholder = 'Pergunte à Albee…';
      if (!document.querySelector('#albee .alb-voz.ativa')) Gravador.fechar();
    }
    return { existe: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), alternar, parar: () => { if (ativo) alternar(); } };
  })();

  /* ---------- montagem ---------- */
  let raiz, telas = {}, msgsBox, campo, btnEnviar, btnDitar;
  let historico = [];
  try { historico = JSON.parse(localStorage.getItem(HIST) || '[]'); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(HIST, JSON.stringify(historico.slice(-40))); } catch (e) {} };

  function montar() {
    // a Albee mora no menu do rodapé: Início · Sacolinhas · Clientes · [+] · Estoque · Caixa · Albee
    const nav = document.querySelector('nav');
    if (!nav || document.querySelector('.alb-nav')) return;
    const mais = nav.querySelector('[data-t="mais"]'), clientes = nav.querySelector('[data-t="clientes"]');
    if (mais && clientes) nav.insertBefore(clientes, mais);   // mantém o + no centro: 3 de cada lado
    const bt = el('button', { class: 'alb-nav', type: 'button', 'aria-label': 'Abrir a Albee' }, esfera(25), el('span', { class: 'rot' }, 'Albee'));
    bt.onclick = () => { tocar(); abrir('chat'); };
    nav.append(bt);

    raiz = el('div', { id: 'albee', role: 'dialog', 'aria-label': 'Albee' });
    // chat
    msgsBox = el('div', { class: 'alb-msgs', 'aria-live': 'polite' });
    campo = el('textarea', { rows: '1', placeholder: 'Pergunte à Albee…', 'aria-label': 'Mensagem para a Albee', enterkeyhint: 'send' });
    campo.addEventListener('input', () => { campo.style.height = 'auto'; campo.style.height = Math.min(campo.scrollHeight, 120) + 'px'; });
    campo.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } });
    // campo vazio: o botão vira microfone e abre o modo voz (como no WhatsApp)
    // [campo] [microfone = ditar no campo] [ondas = modo voz; vira seta de enviar quando há texto]
    btnEnviar = el('button', { class: 'alb-enviar', 'aria-label': 'Modo voz', onclick: () => { if (campo.value.trim()) enviar(); else { tocar(); abrir('voz'); } } }, svg(IC.ondas));
    const trocarBotao = () => { const temTexto = !!campo.value.trim(); btnEnviar.replaceChildren(svg(temTexto ? IC.enviar : IC.ondas)); btnEnviar.setAttribute('aria-label', temTexto ? 'Enviar' : 'Modo voz'); };
    btnDitar = el('button', { class: 'alb-ditar', 'aria-label': 'Ditar mensagem', onclick: () => Ditado.alternar() }, svg(IC.mic));
    if (!Ditado.existe) btnDitar.style.display = 'none';
    campo.addEventListener('input', trocarBotao);
    const chip = (rot, txt) => el('button', { class: 'alb-chip', onclick: () => enviar(txt) }, rot);
    telas.chat = el('section', { class: 'alb-tela' },
      el('div', { class: 'alb-topo' },
        el('button', { class: 'alb-ic', 'aria-label': 'Fechar a Albee', onclick: fechar }, svg(IC.voltar)),
        esfera(40),
        el('div', { class: 'alb-meio' }, el('h1', null, 'Albee'), el('div', { class: 'alb-sub' }, 'assistente da Galeria')),
        el('button', { class: 'alb-ic', 'aria-label': 'Ajustes da Albee', onclick: () => abrir('ajustes') }, svg(IC.engrenagem))),
      msgsBox,
      el('div', { class: 'alb-chips' },
        chip('Sacolinhas vencendo', 'Quais sacolinhas estão vencidas ou vencendo?'),
        chip('Peças paradas', 'Quais peças estão encalhadas e o que você faria com elas?'),
        chip('Como foi a semana?', 'Como foram as vendas desta semana?')),
      el('div', { class: 'alb-entrada' }, campo, btnDitar, btnEnviar));
    telas.voz = montarVoz();
    telas.sync = montarSync();
    telas.ajustes = montarAjustes();
    raiz.append(telas.chat, telas.voz, telas.sync, telas.ajustes);
    document.body.append(raiz);
    desenharMsgs();
  }

  let syncDireto = false;
  function abrir(qual, direto) {
    if (qual === 'sync') syncDireto = !!direto;
    if (!chave()) { alert('Entre no app com a senha primeiro.'); return; }
    raiz.classList.add('aberta');
    document.documentElement.style.overflow = 'hidden';
    Object.values(telas).forEach(t => t.classList.remove('ativa'));
    telas[qual].classList.add('ativa');
    if (qual === 'chat') { desenharMsgs(); setTimeout(() => msgsBox.scrollTop = msgsBox.scrollHeight, 0); }
    if (qual === 'voz') Voz.iniciar();
    if (qual === 'sync') Sync.abrir();
    if (qual === 'ajustes') Ajustes.abrir();
    history.pushState({ albee: qual }, '');
  }
  function fechar() {
    Voz.parar();
    Sync.parar();
    raiz.classList.remove('aberta');
    document.documentElement.style.overflow = '';
  }
  window.addEventListener('popstate', () => { if (raiz && raiz.classList.contains('aberta')) { if (telas.chat.classList.contains('ativa') || (syncDireto && telas.sync.classList.contains('ativa'))) fechar(); else { Voz.parar(); Sync.parar(); Object.values(telas).forEach(t => t.classList.remove('ativa')); telas.chat.classList.add('ativa'); } } });

  /* ---------- chat ---------- */
  let ocupado = false;
  function desenharMsgs(extra) {
    msgsBox.replaceChildren();
    if (!historico.length && !extra) {
      msgsBox.append(el('div', { class: 'alb-vazio' }, esfera(96), el('b', null, 'Oi, eu sou a Albee'), 'Pergunte sobre vendas, sacolinhas, estoque e clientes, ou peça minha opinião sobre uma peça.'));
      return;
    }
    historico.forEach(m => msgsBox.append(el('div', { class: 'alb-msg ' + (m.de === 'eu' ? 'eu' : 'albee') }, m.texto)));
    if (extra) msgsBox.append(extra);
    msgsBox.scrollTop = msgsBox.scrollHeight;
  }
  function limpar() { if (!historico.length || confirm('Apagar a conversa com a Albee?')) { historico = []; guardar(); desenharMsgs(); } }
  async function enviar(txt) {
    const texto = (txt || campo.value).trim();
    if (!texto || ocupado) return;
    Ditado.parar();
    tocar();
    ocupado = true; btnEnviar.disabled = true;
    if (!txt) { campo.value = ''; campo.style.height = 'auto'; campo.dispatchEvent(new Event('input')); }
    const ant = historico.slice(-16);
    historico.push({ de: 'eu', texto });
    desenharMsgs(el('div', { class: 'alb-msg albee pensando' }, 'pensando…'));
    try {
      const r = await api('chat', { historico: ant, texto, modo: 'texto' });
      historico.push({ de: 'albee', texto: r.texto });
      guardar();
      desenharMsgs();
    } catch (e) {
      historico.pop();
      const semChave = /Falta a chave/.test(e.message);
      desenharMsgs(el('div', { class: 'alb-msg erro' }, semChave ? 'A Albee ainda não tem a chave do Claude.' : e.message,
        semChave ? el('div', null, el('button', { class: 'alb-chip ouro', style: 'margin-top:8px', onclick: () => abrir('ajustes') }, 'Abrir ajustes')) : null));
      if (!txt) { campo.value = texto; campo.dispatchEvent(new Event('input')); }
    } finally { ocupado = false; btnEnviar.disabled = false; }
  }

  /* ---------- voz (Gemini Live) ---------- */
  let vozEls = {};
  function montarVoz() {
    vozEls.estado = el('div', { class: 'alb-voz-estado' }, '');
    vozEls.eu = el('div', { class: 'alb-voz-eu' }, '');
    vozEls.ela = el('div', { class: 'alb-voz-ela' }, '');
    vozEls.mudo = el('button', { class: 'alb-redondo', 'aria-label': 'Silenciar microfone', onclick: () => Voz.mudo() }, svg(IC.micOff));
    const t = el('section', { class: 'alb-tela alb-voz', 'data-estado': 'parado' },
      el('div', { class: 'alb-voz-topo' },
        el('div', { class: 'alb-voz-rot' }, 'Albee · ao vivo'),
        el('button', { class: 'alb-btn-claro', onclick: () => { Voz.parar(); abrir('chat'); } }, 'Texto')),
      el('div', { class: 'alb-palco' },
        el('button', { class: 'alb-orbe', type: 'button', 'aria-label': 'Interromper a Albee', onclick: () => Voz.interromper() }, el('div', { class: 'anel' }), el('div', { class: 'anel2' }), esfera(170)),
        vozEls.estado,
        el('div', { class: 'alb-voz-txt' }, vozEls.eu, vozEls.ela)),
      el('div', { class: 'alb-voz-botoes' },
        vozEls.mudo,
        el('button', { class: 'alb-encerrar', 'aria-label': 'Encerrar conversa por voz', onclick: () => { Voz.parar(); abrir('chat'); } }, svg(IC.x))),
      el('div', { class: 'alb-voz-dica' }, 'Fale e faça uma pausa. Toque na esfera para interromper.'));
    vozEls.tela = t;
    return t;
  }

  /* Modo voz: o celular grava, o Gemini transcreve (ouvido), o Claude responde com os dados da Galeria (cérebro)
   * e o Gemini fala (voz). Toda resposta passa pelo Claude: nada de voz respondendo sozinha. */
  const Voz = (function () {
    let ativo = false, mudo = false, ctx = null, fonte = null, vozHist = [], sessao = 0;
    const estado = (s, txt) => { vozEls.tela.setAttribute('data-estado', s); vozEls.estado.textContent = txt || ''; };
    const orbe = () => vozEls.tela.querySelector('.alb-orbe .alb-esfera');

    async function ouvir() {
      if (!ativo || mudo) return;
      const minha = sessao;
      estado('ouvindo', 'Ouvindo…');
      const audio = await Gravador.capturarFala({ pausa: 1.1, nivel: v => { const o = orbe(); if (o) o.style.transform = 'scale(' + (1 + Math.min(v * 4, 0.12)) + ')'; } });
      const o = orbe(); if (o) o.style.transform = '';
      if (!ativo || minha !== sessao || audio === null) return;
      if (!audio) return ouvir();
      estado('pensando', 'Entendendo…');
      let texto = '';
      try { texto = (await api('ouvir', { audio })).texto; } catch (e) { if (ativo && minha === sessao) { estado('parado', e.message); setTimeout(ouvir, 2500); } return; }
      if (!ativo || minha !== sessao) return;
      if (!texto) return ouvir();
      vozEls.eu.textContent = 'Você: “' + texto + '”';
      responder(texto);
    }

    async function responder(pergunta) {
      const minha = sessao;
      estado('pensando', 'Pensando…');
      vozEls.ela.textContent = '';
      let texto;
      try { texto = (await api('chat', { historico: vozHist.slice(-10), texto: pergunta, modo: 'voz' })).texto; }
      catch (e) { texto = /Falta a chave/.test(e.message) ? 'Ainda não tenho a chave do Claude. Coloque nos ajustes.' : 'Não consegui pensar agora. ' + e.message; }
      if (!ativo || minha !== sessao) return;
      vozHist.push({ de: 'eu', texto: pergunta }, { de: 'albee', texto });
      historico.push({ de: 'eu', texto: pergunta }, { de: 'albee', texto }); guardar();
      vozEls.ela.textContent = texto;
      await falar(texto, minha);
      if (ativo && minha === sessao) ouvir();
    }

    async function falar(texto, minha) {
      estado('pensando', 'Preparando a voz…');
      try {
        const r = await api('falar', { texto });
        if (!ativo || minha !== sessao) return;
        const bin = atob(r.audio), n = bin.length >> 1, taxa = r.taxa || 24000;
        const buf = ctx.createBuffer(1, n, taxa), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) { let v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8); if (v >= 32768) v -= 65536; d[i] = v / 32768; }
        await new Promise(fim => {
          fonte = ctx.createBufferSource(); fonte.buffer = buf; fonte.connect(ctx.destination);
          fonte.onended = () => { fonte = null; fim(); };
          estado('falando', 'Toque na esfera para interromper');
          fonte.start();
        });
      } catch (e) {
        // sem a voz do Gemini, usa a voz do próprio celular para não ficar muda
        if (!ativo || minha !== sessao || !window.speechSynthesis) return;
        await new Promise(fim => {
          const u = new SpeechSynthesisUtterance(texto); u.lang = 'pt-BR'; u.onend = fim; u.onerror = fim;
          estado('falando', 'Toque na esfera para interromper');
          speechSynthesis.speak(u);
        });
      }
    }

    function calar() { try { fonte && fonte.stop(); } catch (e) {} fonte = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
    function interromper() { if (!ativo) return; sessao++; calar(); Gravador.capturarFala.cancelar && Gravador.capturarFala.cancelar(); setTimeout(ouvir, 150); }

    async function iniciar() {
      if (ativo) return;
      ativo = true; mudo = false; sessao++; vozEls.mudo.classList.remove('mudo');
      vozEls.eu.textContent = ''; vozEls.ela.textContent = '';
      ctx = Gravador.contexto();
      estado('pensando', 'Ligando o microfone…');
      try { await Gravador.abrir(); } catch (e) { ativo = false; estado('parado', 'Preciso de permissão para usar o microfone.'); return; }
      ouvir();
    }
    function parar() {
      ativo = false; sessao++; calar();
      Gravador.capturarFala.cancelar && Gravador.capturarFala.cancelar();
      Gravador.fechar();
      if (vozEls.tela) estado('parado', '');
    }
    function alternarMudo() {
      mudo = !mudo; vozEls.mudo.classList.toggle('mudo', mudo); vozEls.mudo.setAttribute('aria-label', mudo ? 'Ligar microfone' : 'Silenciar microfone');
      if (!ativo) return;
      if (mudo) { sessao++; Gravador.capturarFala.cancelar && Gravador.capturarFala.cancelar(); estado('parado', 'Microfone desligado'); } else ouvir();
    }
    return { iniciar, parar, mudo: alternarMudo, interromper };
  })();


  /* ---------- ajustes ---------- */
  let ajEls = {};
  function montarAjustes() {
    const campoChave = (rot, ph, ajuda) => {
      const inp = el('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: ph });
      const info = el('div', { class: 'alb-nota' }, ajuda);
      return { inp, info, bloco: el('div', { class: 'alb-campo' }, el('label', { class: 'alb-rot' }, rot, inp), info) };
    };
    ajEls.claude = campoChave('Chave do Claude', 'sk-ant-…', 'console.anthropic.com → API Keys → Create Key');
    ajEls.gemini = campoChave('Chave do Gemini (voz)', 'AQ.… ou AIza…', 'aistudio.google.com → Get API key, na conta rcflima');
    ajEls.dUrl = el('input', { type: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'https://api.anthropic.com/v1/claude_code/routines/trig_…/fire' });
    ajEls.dUrlInfo = el('div', { class: 'alb-nota' }, '');
    ajEls.dTok = campoChave('Token do gatilho', 'sk-ant-oat01-…', 'Gerado uma vez só, na tela do gatilho API');
    ajEls.modelo = el('select', { 'aria-label': 'Cérebro do chat' });
    ajEls.voz = el('select', { 'aria-label': 'Voz' });
    ajEls.status = el('div', { class: 'alb-nota', 'aria-live': 'polite' }, '');
    ajEls.salvar = el('button', { class: 'alb-btn', onclick: () => Ajustes.salvar() }, 'Salvar');
    return el('section', { class: 'alb-tela' },
      el('div', { class: 'alb-topo' },
        el('button', { class: 'alb-ic', 'aria-label': 'Voltar', onclick: () => abrir('chat') }, svg(IC.voltar)),
        el('div', { class: 'alb-meio' }, el('h1', null, 'Ajustes da Albee'), el('div', { class: 'alb-sub' }, 'As chaves ficam guardadas no servidor, fora do celular'))),
      el('div', { class: 'alb-tela ativa alb-sync', style: 'display:flex;flex-direction:column' },
        el('div', { class: 'alb-cartao alb-form' }, ajEls.claude.bloco, ajEls.gemini.bloco),
        el('div', { class: 'alb-cartao alb-form' },
          el('label', { class: 'alb-rot' }, 'Cérebro do chat', ajEls.modelo),
          el('div', { class: 'alb-nota' }, 'A rápida custa menos e serve para o dia a dia. A mais esperta pensa melhor em análises e opiniões.'),
          el('label', { class: 'alb-rot' }, 'Voz', ajEls.voz)),
        ajEls.status),
      el('div', { class: 'alb-rodape' }, ajEls.salvar, el('button', { class: 'alb-btn sec', onclick: () => { limpar(); } }, 'Apagar a conversa com a Albee')));
  }
  const Ajustes = (function () {
    function preencher(r) {
      ajEls.claude.info.textContent = r.claude ? 'Guardada (termina em ' + r.claude.slice(-4) + '). Cole outra só para trocar.' : 'Ainda não colocada. console.anthropic.com → API Keys → Create Key';
      ajEls.gemini.info.textContent = r.gemini ? 'Guardada (termina em ' + r.gemini.slice(-4) + '). Cole outra só para trocar.' : 'Ainda não colocada. aistudio.google.com → Get API key, na conta rcflima';
      ajEls.dUrl.value = r.disparo_url || '';
      ajEls.dUrlInfo.textContent = r.disparo_url ? 'Configurado.' : 'Ainda não configurado: o botão só deixa o pedido na fila.';
      ajEls.dTok.info.textContent = r.disparo_token ? 'Guardado (termina em ' + r.disparo_token.slice(-4) + '). Cole outro só para trocar.' : 'Ainda não colocado.';
      ajEls.modelo.replaceChildren(...Object.entries(r.modelos).map(([v, t]) => { const o = el('option', { value: v }, t); if (v === r.modelo) o.selected = true; return o; }));
      ajEls.voz.replaceChildren(...r.vozes.map(v => { const o = el('option', { value: v }, v); if (v === r.voz) o.selected = true; return o; }));
    }
    async function abrir() {
      ajEls.status.textContent = 'Carregando…'; ajEls.claude.inp.value = ''; ajEls.gemini.inp.value = ''; ajEls.dTok.inp.value = '';
      try { preencher(await api('ajustes_ler')); ajEls.status.textContent = ''; } catch (e) { ajEls.status.textContent = e.message; }
    }
    async function salvar() {
      tocar();
      ajEls.salvar.disabled = true; ajEls.status.textContent = 'Testando e salvando…';
      try {
        const r = await api('ajustes_salvar', { anthropic_key: ajEls.claude.inp.value.trim(), gemini_key: ajEls.gemini.inp.value.trim(), disparo_url: ajEls.dUrl.value.trim(), disparo_token: ajEls.dTok.inp.value.trim(), modelo: ajEls.modelo.value, voz: ajEls.voz.value });
        ajEls.claude.inp.value = ''; ajEls.gemini.inp.value = ''; ajEls.dTok.inp.value = '';
        preencher(r); ajEls.status.textContent = 'Salvo. As chaves foram testadas e estão funcionando.';
      } catch (e) { ajEls.status.textContent = e.message; }
      finally { ajEls.salvar.disabled = false; }
    }
    return { abrir, salvar };
  })();

  /* ---------- sincronizar garimpo ---------- */
  let syncEls = {};
  function montarSync() {
    syncEls.sub = el('div', { class: 'alb-sub' }, '');
    syncEls.corpo = el('div', { class: 'alb-tela ativa alb-sync', style: 'display:flex;flex-direction:column' });
    syncEls.rodape = el('div', { class: 'alb-rodape' });
    return el('section', { class: 'alb-tela' },
      el('div', { class: 'alb-topo' },
        el('button', { class: 'alb-ic', 'aria-label': 'Voltar', onclick: () => syncDireto ? history.back() : abrir('chat') }, svg(IC.voltar)),
        el('div', { class: 'alb-meio' }, el('h1', null, 'Garimpo'), syncEls.sub)),
      syncEls.corpo, syncEls.rodape);
  }

  const Sync = (function () {
    let job = null, online = false, timer = null, marcados = new Set(), enviando = false;
    const ativoJob = j => j && (j.status === 'fila' || j.status === 'rodando');
    function parar() { clearTimeout(timer); timer = null; }
    async function abrir() {
      parar(); job = null;
      syncEls.corpo.replaceChildren(el('div', { class: 'alb-nota' }, 'Carregando…')); syncEls.rodape.replaceChildren();
      try { const r = await api('sync_ultimo'); online = r.note_online; job = r.job; } catch (e) { syncEls.corpo.replaceChildren(el('div', { class: 'alb-msg erro' }, e.message)); return; }
      // um garimpo de mais de 2 dias já está fechado: oferece um novo
      if (job && !ativoJob(job) && Date.now() / 1000 - job.criado > 2 * 86400) job = null;
      preparar(); desenhar(); seguir();
    }
    function preparar() {
      marcados = new Set();
      const r = job && job.resultado;
      if (r) (r.prontas || []).forEach(p => { if (!(job.lancadas || []).includes(String(p.codigo))) marcados.add(String(p.codigo)); });
    }
    function seguir() {
      parar();
      if (!job || !ativoJob(job)) return;
      timer = setTimeout(async () => {
        try { const r = await api('sync_status', { id: job.id }); const antes = job.status; job = r.job; online = r.note_online; if (antes !== job.status && job.status === 'pronto') preparar(); desenhar(); } catch (e) {}
        seguir();
      }, 4000);
    }
    async function criar() {
      if (enviando) return; enviando = true; tocar();
      try { const r = await api('sync_criar', {}); const s = await api('sync_status', { id: r.id }); job = s.job; online = s.note_online; preparar(); desenhar(); seguir(); }
      catch (e) { alert(e.message); }
      finally { enviando = false; }
    }
    async function confirmar() {
      if (enviando || !marcados.size) return;
      if (!confirm(marcados.size === 1 ? 'Lançar 1 venda no app?' : 'Lançar ' + marcados.size + ' vendas no app?')) return;
      enviando = true; desenhar();
      try {
        const r = await api('sync_confirmar', { id: job.id, codigos: Array.from(marcados) });
        job = r.job; preparar();
        let msg = r.lancadas.length === 1 ? '1 venda lançada.' : r.lancadas.length + ' vendas lançadas.';
        if (r.erros.length) msg += '\n\nNão lancei:\n' + r.erros.map(e => '#' + e.codigo + ': ' + e.erro).join('\n');
        alert(msg);
        try { if (typeof window.atualizarPainel === 'function') window.atualizarPainel(); } catch (e) {}
      } catch (e) { alert(e.message); }
      finally { enviando = false; desenhar(); }
    }
    async function responder(inp) {
      const t = inp.value.trim(); if (!t) return;
      try { const r = await api('sync_msg', { id: job.id, texto: t }); job = r.job; inp.value = ''; desenhar(); seguir(); } catch (e) { alert(e.message); }
    }
    function linha(p, conferir) {
      const cod = String(p.codigo), feita = (job.lancadas || []).includes(cod);
      const cx = el('input', { type: 'checkbox', 'aria-label': 'Lançar #' + cod, onchange: e => { e.target.checked ? marcados.add(cod) : marcados.delete(cod); desenharRodape(); } });
      cx.checked = marcados.has(cod); cx.disabled = feita || !p.cliente;
      return el('label', { class: 'alb-linha' + (feita ? ' feita' : '') }, cx,
        el('span', { class: 'cod' }, '#' + cod),
        el('span', { class: 'desc' }, (p.peca || ''), p.cliente ? [' → ', el('b', null, p.cliente)] : null, feita ? ' ✓' : null,
          conferir && p.motivo ? el('span', { class: 'motivo' }, p.motivo) : null),
        el('span', null, p.valor != null && p.valor !== '' ? real(p.valor) : ''));
    }
    function desenhar() {
      const c = syncEls.corpo; c.replaceChildren();
      const dBr = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('/') : d;
      syncEls.sub.textContent = job && job.resultado ? [job.resultado.evento, dBr(job.resultado.data)].filter(Boolean).join(' · ') : 'Lê o grupo e cruza com o Estoque';
      if (!job) {
        c.append(el('div', { class: 'alb-vazio' }, esfera(96), el('b', null, 'Lançar o último garimpo'),
          'O Chrome do computador abre o grupo no WhatsApp, lê as fotos e os “quero”, cruza com o Estoque e traz a lista para você conferir. Nada é lançado sem o seu ok.'));
        desenharRodape(); return;
      }
      const passos = el('div', { class: 'alb-cartao alb-passos' });
      const evs = (job.eventos || []).slice(-6);
      evs.forEach((e, i) => {
        const atual = i === evs.length - 1 && ativoJob(job);
        passos.append(el('div', { class: 'alb-passo' + (atual ? ' atual' : '') }, el('span', { class: 'bola' }, atual ? '' : '✓'), e.texto));
      });
      if (job.status === 'fila') passos.append(el('div', { class: 'alb-passo atual' }, el('span', { class: 'bola' }, ''), online ? 'Esperando o Chrome do computador pegar o pedido' : 'Esperando o computador: abra o Chrome no perfil Pessoal'));
      c.append(passos);
      const r = job.resultado;
      if (r) {
        const prontas = r.prontas || [], conf = r.conferir || [], sobras = r.sobras || [];
        const total = prontas.reduce((s, p) => s + (Number(p.valor) || 0), 0);
        if (r.resumo) c.append(el('div', { class: 'alb-nota' }, r.resumo));
        c.append(el('h2', { class: 'alb-h2' }, 'Prontas para lançar · ' + prontas.length, el('span', null, real(total))));
        if (prontas.length) c.append(el('div', { class: 'alb-cartao' }, prontas.map(p => linha(p, false))));
        if (conf.length) {
          c.append(el('h2', { class: 'alb-h2 alb-alerta' }, 'Para a Dani conferir · ' + conf.length));
          c.append(el('div', { class: 'alb-cartao alb-conferir' }, conf.map(p => linha(p, true))));
        }
        if (sobras.length) c.append(el('div', { class: 'alb-nota' }, sobras.length + ' peças sem “quero” continuam no estoque' + (sobras.length <= 8 ? ': ' + sobras.map(s => '#' + s.codigo).join(', ') : '') + '.'));
      }
      const msgs = job.mensagens || [];
      if (msgs.length || job.status === 'pronto' || job.status === 'erro') {
        const papo = el('div', { class: 'alb-cartao alb-papo' });
        msgs.slice(-8).forEach(m => papo.append(el('div', { class: 'alb-msg ' + (m.de === 'eu' ? 'eu' : 'albee') }, m.texto)));
        if (!ativoJob(job)) {
          const inp = el('input', { placeholder: 'Responder ao Claude…', 'aria-label': 'Responder ao Claude', enterkeyhint: 'send', onkeydown: e => { if (e.key === 'Enter') responder(inp); } });
          papo.append(el('div', { class: 'alb-resp' }, inp, el('button', { class: 'alb-enviar', 'aria-label': 'Enviar ao Claude', onclick: () => responder(inp) }, svg(IC.enviar))));
        }
        c.append(papo);
      }
      desenharRodape();
    }
    function desenharRodape() {
      const f = syncEls.rodape; f.replaceChildren();
      if (!job) f.append(el('button', { class: 'alb-btn', onclick: criar, disabled: enviando ? '' : false }, 'Sincronizar agora'));
      else if (job.resultado) {
        f.append(el('button', { class: 'alb-btn', onclick: confirmar, disabled: (enviando || !marcados.size) ? '' : false }, enviando ? 'Lançando…' : marcados.size ? (marcados.size === 1 ? 'Confirmar 1 lançamento' : 'Confirmar ' + marcados.size + ' lançamentos') : 'Nada marcado para lançar'));
        f.append(el('button', { class: 'alb-btn sec', onclick: () => { job = null; desenhar(); } }, 'Sincronizar outro garimpo'));
      } else if (job.status === 'erro') f.append(el('button', { class: 'alb-btn', onclick: () => { job = null; desenhar(); } }, 'Tentar de novo'));
    }
    return { abrir, parar };
  })();

  // usado pelo painel do Início: abre a Albee e já pergunta
  window.Albee = { perguntar: txt => { if (!raiz) return; abrir('chat'); enviar(txt); }, abrir: (q, direto) => abrir(q || 'chat', direto) };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();
