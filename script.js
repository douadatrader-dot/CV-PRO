document.addEventListener('DOMContentLoaded', function () {

  /* ====== À REMPLIR ====== */
  const PRICE = 1500;            // prix d'un CV en FCFA
  const PAY_OM = '697418409';             // votre numéro Orange Money (ex : 655123456)
  const PAY_MTN = '651966259';            // votre numéro MTN MoMo (ex : 677123456)
  const ADMIN_WHATSAPP = '697418409';     // votre numéro WhatsApp (ex : 655123456)
  /* ======================= */

  const SUPABASE_URL = 'https://pmhivtdkfentpylpwnyr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_62xxAfEiRWXiOxNHpLjzZw_6KurokSS';

  const cvForm = document.getElementById('cvForm');
  const cvPreview = document.getElementById('cvPreview');
  const langBtn = document.getElementById('langBtn');

  if (!cvForm || !cvPreview) {
    console.error('Formulaire CV PRO introuvable.');
    return;
  }

  function addSection(container, title, content) {
    const heading = document.createElement('h3');
    heading.textContent = title;
    const paragraph = document.createElement('p');
    paragraph.textContent = content || 'Non renseigné';
    container.appendChild(heading);
    container.appendChild(paragraph);
  }

  function el(tag, text, styles) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (styles) Object.assign(e.style, styles);
    return e;
  }

  function buildPayBox(d) {
    const box = el('div', '', { marginTop: '24px', padding: '16px', border: '1px solid #cfd8f0', borderRadius: '12px' });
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

    btn.addEventListener('click', async function () {
      const reference = ref.value.trim();
      if (reference.length < 5) {
        msg.textContent = 'Entrez la référence reçue par SMS après le paiement.';
        return;
      }
      btn.disabled = true;
      msg.textContent = 'Envoi en cours…';
      try {
        const res = await fetch(SUPABASE_URL + '/rest/v1/Commande', {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + SUPABASE_KEY,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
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
          })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        msg.textContent = '✅ Commande reçue. Vous recevrez votre CV sur WhatsApp après vérification du paiement.';
        ref.disabled = true; sel.disabled = true;
        if (ADMIN_WHATSAPP) {
          const num = ADMIN_WHATSAPP.replace(/\D/g, '').replace(/^237/, '');
          const a = el('a', 'Prévenir sur WhatsApp', { display: 'block', marginTop: '10px' });
          a.href = 'https://wa.me/237' + num + '?text=' + encodeURIComponent(
            'Bonjour, nouvelle commande CV PRO\nNom : ' + d.name + '\nTél : ' + d.phone +
            '\nPaiement : ' + sel.value + '\nRéférence : ' + reference);
          a.target = '_blank'; a.rel = 'noopener';
          box.appendChild(a);
        }
      } catch (err) {
        btn.disabled = false;
        msg.textContent = 'Envoi impossible. Vérifiez votre connexion et réessayez.';
      }
    });
    return box;
  }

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

});
