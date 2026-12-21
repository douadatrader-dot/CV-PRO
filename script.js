document.addEventListener('DOMContentLoaded', function () {

  /* ====== À REMPLIR ====== */
  const PRICE = 1500;
  const PAY_OM = '697418409';
  const PAY_MTN = '651966259';
  const ADMIN_WHATSAPP = '697418409';
  /* ======================= */

  const SUPABASE_URL = 'https://pmhivtdkfentpylpwnyr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_62xxAfEiRWXiOxNHpLjzZw_6KurokSS';

  const DRAFT_KEY = 'cvpro_draft';
  const QUEUE_KEY = 'cvpro_queue';
  const VERIFY_KEY = 'cvpro_verify';
  const FIELDS = ['name', 'job', 'email', 'phone', 'education', 'experience', 'skills'];

  const cvForm = document.getElementById('cvForm');
  const cvPreview = document.getElementById('cvPreview');
  const langBtn = document.getElementById('langBtn');
  const printBtn = document.getElementById('printBtn');

  if (!cvForm || !cvPreview) {
    console.error('Formulaire CV PRO introuvable.');
    return;
  }

  /* ---------- Stockage local (jamais bloquant) ---------- */
  function store(key, val) {
    try {
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  /* ---------- Sauvegarde automatique du formulaire ---------- */
  function saveDraft() {
    const o = {};
    FIELDS.forEach(function (id) {
      const f = document.getElementById(id);
      o[id] = f ? f.value : '';
    });
    store(DRAFT_KEY, o);
  }
  (function restoreDraft() {
    const draft = load(DRAFT_KEY) || {};
    FIELDS.forEach(function (id) {
      const f = document.getElementById(id);
      if (!f) return;
      if (draft[id]) f.value = draft[id];
      f.addEventListener('input', saveDraft);
    });
  })();

  /* ---------- Réseau : requêtes avec délai maximum ---------- */
  function fetchT(url, opts, ms) {
    const c = new AbortController();
    const t = setTimeout(function () { c.abort(); }, ms || 20000);
    return fetch(url, Object.assign({}, opts, { signal: c.signal }))
      .finally(function () { clearTimeout(t); });
  }

  function isHttpError(err) {
    return String((err && err.message) || '').indexOf('HTTP ') === 0;
  }

  async function postOrder(payload) {
    const res = await fetchT(SUPABASE_URL + '/rest/v1/Commande', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  async function checkPayment(reference, phone) {
    const res = await fetchT(SUPABASE_URL + '/rest/v1/rpc/verifier_paiement', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ p_reference: reference, p_telephone: phone })
    }, 15000);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const statut = String(await res.json() || '').toLowerCase();
    return ['payé', 'paye', 'paid', 'confirmé', 'confirme'].includes(statut);
  }

  /* ---------- Utilitaires d'affichage ---------- */
  function unlockPrint() {
    document.body.classList.remove('nopay');
    if (printBtn) {
      printBtn.disabled = false;
      printBtn.textContent = 'Imprimer mon CV';
    }
  }

  function el(tag, text, styles) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (styles) Object.assign(e.style, styles);
    return e;
  }

  function addSection(container, title, content) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const paragraph = document.createElement('p');
    paragraph.textContent = content || 'Non renseigné';
    container.appendChild(heading);
    container.appendChild(paragraph);
  }

  // Ne pas imprimer le bandeau ni le bloc de paiement avec le CV
  const printStyle = document.createElement('style');
  printStyle.textContent = '@media print{#cvproBanner,.cv-paybox{display:none!important}}';
  document.head.appendChild(printStyle);

  let banner = null;
  function showBanner(text) {
    if (!banner) {
      banner = el('div', '', {
        position: 'fixed', left: '12px', right: '12px', bottom: '12px',
        padding: '12px 14px', background: '#0f172a', color: '#fff',
        borderRadius: '10px', fontSize: '14px', zIndex: '9999',
        boxShadow: '0 4px 14px rgba(0,0,0,.3)'
      });
      banner.id = 'cvproBanner';
      document.body.appendChild(banner);
    }
    banner.textContent = text;
  }

  /* ---------- Vérification du paiement (automatique) ---------- */
  let verifyTimer = null;
  function startVerification(reference, phone) {
    store(VERIFY_KEY, { reference: reference, phone: phone });
    clearInterval(verifyTimer);
    async function tick(manual) {
      try {
        if (await checkPayment(reference, phone)) {
          clearInterval(verifyTimer);
          store(VERIFY_KEY, null);
          unlockPrint();
          showBanner('✅ Paiement confirmé. Cliquez sur « Generer mon CV » puis imprimez ou enregistrez en PDF.');
          return true;
        }
        if (manual) showBanner('Paiement pas encore confirmé. Réessayez dans quelques minutes.');
      } catch (err) {
        if (manual) showBanner('Vérification impossible. Vérifiez votre connexion.');
      }
      return false;
    }
    verifyTimer = setInterval(function () { tick(false); }, 15000);
    tick(false);
    return tick;
  }

  /* ---------- Envoi différé (file d'attente) ---------- */
  let activeUI = null;   // interface de paiement actuellement affichée
  let flushing = false;

  async function flushQueue() {
    const q = load(QUEUE_KEY);
    if (!q || flushing || !navigator.onLine) return;
    flushing = true;
    try {
      await postOrder(q.payload);
      store(QUEUE_KEY, null);
      const tick = startVerification(q.payload.reference, q.phone);
      if (activeUI && activeUI.reference === q.payload.reference) {
        activeUI.onSent(tick);
      } else {
        showBanner('✅ Commande envoyée. Vérification du paiement en cours…');
      }
    } catch (err) {
      if (isHttpError(err) && /HTTP 4/.test(err.message)) {
        // Refus définitif du serveur : inutile de réessayer
        store(QUEUE_KEY, null);
        showBanner('Votre commande n’a pas pu être envoyée. Contactez-nous sur WhatsApp.');
      }
      // Sinon (réseau ou erreur serveur 5xx) : on garde et on réessaiera
    }
    flushing = false;
  }

  window.addEventListener('online', flushQueue);
  setInterval(flushQueue, 20000);

  /* ---------- Bloc de paiement ---------- */
  function buildPayBox(d) {
    const box = el('div', '', { marginTop: '24px', padding: '16px', border: '1px solid #cfd8f0', borderRadius: '12px' });
    box.className = 'cv-paybox';
    box.appendChild(el('h3', 'Paiement'));

    const lines = ['Montant : ' + PRICE.toLocaleString('fr-FR') + ' FCFA'];
    if (PAY_OM) lines.push('Orange Money : ' + PAY_OM);
    if (PAY_MTN) lines.push('MTN MoMo : ' + PAY_MTN);
    if (!PAY_OM && !PAY_MTN) lines.push('Contactez-nous pour obtenir le numéro de paiement.');
    lines.push('Envoyez le montant, puis entrez la référence reçue par SMS.');
    lines.forEach(function (t) { box.appendChild(el('p', t)); });

    const sel = el('select', '', { width: '100%', padding: '10px', margin: '8px 0' });
    ['Orange Money', 'MTN MoMo'].forEach(function (m) {
      const o = document.createElement('option');
      o.value = m; o.textContent = m; sel.appendChild(o);
    });
    box.appendChild(sel);

    const ref = el('input', '', { width: '100%', padding: '10px', margin: '8px 0' });
    ref.placeholder = 'Référence de la transaction';
    box.appendChild(ref);

    const msg = el('p', '', { margin: '8px 0' });
    const btn = el('button', 'J’ai payé, envoyer ma commande', { width: '100%', padding: '12px', fontWeight: 'bold', cursor: 'pointer' });
    btn.type = 'button';
    box.appendChild(btn);
    box.appendChild(msg);

    function addWhatsApp(reference) {
      if (!ADMIN_WHATSAPP) return;
      const num = ADMIN_WHATSAPP.replace(/\D/g, '').replace(/^237/, '');
      const a = el('a', 'Prévenir sur WhatsApp', { display: 'block', marginTop: '10px' });
      a.href = 'https://wa.me/237' + num + '?text=' + encodeURIComponent(
        'Bonjour, nouvelle commande CV PRO\nNom : ' + d.name + '\nTél : ' + d.phone +
        '\nPaiement : ' + sel.value + '\nRéférence : ' + reference);
      a.target = '_blank'; a.rel = 'noopener';
      box.appendChild(a);
    }

    function addCheckButton(tick) {
      const check = el('button', 'Vérifier mon paiement', { width: '100%', padding: '12px', marginTop: '10px', cursor: 'pointer' });
      check.type = 'button';
      check.addEventListener('click', async function () {
        const ok = await tick(true);
        if (ok) {
          check.remove();
          msg.textContent = '✅ Paiement confirmé. Vous pouvez maintenant imprimer ou enregistrer votre CV en PDF.';
        }
      });
      box.appendChild(check);
    }

    btn.addEventListener('click', async function () {
      const reference = ref.value.trim();
      if (reference.length < 5) {
        msg.textContent = 'Entrez la référence reçue par SMS après le paiement.';
        return;
      }
      btn.disabled = true;
      msg.textContent = 'Envoi en cours…';

      const payload = {
        nom: d.name,
        'Téléphone': d.phone,
        email: d.email,
        profession: d.job,
        formation: d.education,
        experience: d.experience,
        competences: d.skills,
        type_cv: 'CV Professionnel',
        moyen_paiement: sel.value,
        reference: reference,
        Montant: PRICE
      };

      try {
        await postOrder(payload);
        msg.textContent = '✅ Commande reçue. Paiement en cours de vérification : le bouton « Imprimer mon CV » s’activera dès la confirmation.';
        ref.disabled = true; sel.disabled = true;
        const tick = startVerification(reference, d.phone);
        addCheckButton(tick);
        addWhatsApp(reference);
      } catch (err) {
        if (isHttpError(err)) {
          // Le serveur a répondu avec une erreur : on laisse réessayer
          btn.disabled = false;
          msg.textContent = 'Envoi impossible pour le moment. Réessayez dans un instant.';
          return;
        }
        // Problème de réseau : on met la commande en attente
        store(QUEUE_KEY, { payload: payload, phone: d.phone });
        ref.disabled = true; sel.disabled = true;
        msg.textContent = '📶 Pas de réseau pour le moment. Votre commande est enregistrée et sera envoyée automatiquement dès le retour de la connexion. Vous pouvez garder cette page ouverte.';
        addWhatsApp(reference);
        activeUI = {
          reference: reference,
          onSent: function (tick) {
            msg.textContent = '✅ Commande envoyée. Paiement en cours de vérification : le bouton « Imprimer mon CV » s’activera dès la confirmation.';
            addCheckButton(tick);
          }
        };
        flushQueue();
      }
    });
    return box;
  }

  /* ---------- Génération de l'aperçu ---------- */
  cvForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const d = {
      name: document.getElementById('name').value.trim(),
      job: document.getElementById('job').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      education: document.getElementById('education').value.trim(),
      experience: document.getElementById('experience').value.trim(),
      skills: document.getElementById('skills').value.trim()
    };
    saveDraft();

    cvPreview.replaceChildren();

    const heading = document.createElement('h2');
    heading.textContent = d.name || 'Votre nom';
    cvPreview.appendChild(heading);

    const profession = document.createElement('p');
    profession.textContent = d.job || 'Profession';
    cvPreview.appendChild(profession);

    const contact = document.createElement('p');
    contact.textContent = [d.email, d.phone].filter(Boolean).join(' | ');
    cvPreview.appendChild(contact);

    cvPreview.appendChild(document.createElement('hr'));

    addSection(cvPreview, 'Formation', d.education);
    addSection(cvPreview, 'Expérience professionnelle', d.experience);
    addSection(cvPreview, 'Compétences', d.skills);

    if (d.name && d.phone) cvPreview.appendChild(buildPayBox(d));

    cvPreview.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      alert('La version anglaise sera disponible prochainement !');
    });
  }

  /* ---------- Reprise au chargement de la page ---------- */
  (function resume() {
    const pending = load(VERIFY_KEY);
    if (load(QUEUE_KEY)) {
      showBanner('📶 Une commande est en attente d’envoi. Elle partira dès que la connexion le permet.');
      flushQueue();
    } else if (pending && pending.reference) {
      showBanner('Vérification de votre paiement en cours…');
      startVerification(pending.reference, pending.phone);
    }
  })();

});
