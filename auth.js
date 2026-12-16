(function () {
  var SUPABASE_URL = 'https://pmhivtdkfentpylpwnyr.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_62xxAfEiRWXiOxNHpLjzZw_6KurokSS';

  var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  // ---------- Styles ----------
  var css =
    '.auth-actions{display:flex;gap:8px;align-items:center}' +
    '#authBtn{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);border-radius:8px;padding:10px 16px;font-size:inherit;cursor:pointer}' +
    '.auth-overlay{position:fixed;inset:0;background:rgba(15,29,58,.72);display:none;align-items:center;justify-content:center;padding:16px;z-index:1000}' +
    '.auth-overlay.open{display:flex}' +
    '.auth-box{background:#fff;color:#0f1d3a;width:100%;max-width:380px;border-radius:12px;padding:24px;position:relative;box-sizing:border-box}' +
    '.auth-box h2{margin:0 0 6px;font-size:22px}' +
    '.auth-box p{margin:0 0 14px;font-size:14px;color:#4a5570}' +
    '.auth-box label{display:block;margin:10px 0 4px;font-size:14px}' +
    '.auth-box input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #c9d0e0;border-radius:8px;font-size:16px}' +
    '.auth-box button.main{width:100%;margin-top:16px;padding:12px;border:0;border-radius:8px;background:#1a6be8;color:#fff;font-size:16px;cursor:pointer}' +
    '.auth-box button.main:disabled{opacity:.6}' +
    '.auth-links{display:flex;justify-content:space-between;gap:8px;margin-top:12px;flex-wrap:wrap}' +
    '.auth-links button{background:none;border:0;color:#1a6be8;font-size:14px;padding:4px 0;cursor:pointer}' +
    '.auth-close{position:absolute;top:8px;right:12px;background:none;border:0;font-size:26px;line-height:1;color:#4a5570;cursor:pointer}' +
    '.auth-msg{margin-top:12px;font-size:14px;min-height:18px}' +
    '.auth-msg.err{color:#b3261e}.auth-msg.ok{color:#1b7a3d}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- Bouton dans l'en-tête ----------
  var langBtn = document.getElementById('langBtn');
  var authBtn = document.createElement('button');
  authBtn.id = 'authBtn';
  authBtn.type = 'button';
  authBtn.textContent = 'Connexion';
  if (langBtn && langBtn.parentNode) {
    var wrap = document.createElement('div');
    wrap.className = 'auth-actions';
    langBtn.parentNode.insertBefore(wrap, langBtn);
    wrap.appendChild(authBtn);
    wrap.appendChild(langBtn);
  } else {
    document.body.insertBefore(authBtn, document.body.firstChild);
  }

  // ---------- Fenêtre de connexion ----------
  var overlay = document.createElement('div');
  overlay.className = 'auth-overlay';
  overlay.innerHTML =
    '<div class="auth-box" role="dialog" aria-modal="true">' +
    '<button class="auth-close" type="button" aria-label="Fermer">&times;</button>' +
    '<h2 id="authTitle"></h2>' +
    '<p id="authHint"></p>' +
    '<div id="fieldEmail"><label for="authEmail">E-mail</label>' +
    '<input id="authEmail" type="email" autocomplete="email"></div>' +
    '<div id="fieldPass"><label for="authPass" id="authPassLabel">Mot de passe</label>' +
    '<input id="authPass" type="password" autocomplete="current-password"></div>' +
    '<button class="main" id="authSubmit" type="button"></button>' +
    '<div class="auth-links" id="authLinks"></div>' +
    '<div class="auth-msg" id="authMsg" role="status"></div>' +
    '</div>';
  document.body.appendChild(overlay);

  var $ = function (id) { return document.getElementById(id); };
  var mode = 'login';
  var session = null;

  function setMsg(text, kind) {
    var m = $('authMsg');
    m.textContent = text || '';
    m.className = 'auth-msg' + (kind ? ' ' + kind : '');
  }

  function link(label, target) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', function () { setMode(target); });
    return b;
  }

  function setMode(m) {
    mode = m;
    setMsg('');
    var links = $('authLinks');
    links.innerHTML = '';
    $('fieldEmail').style.display = '';
    $('fieldPass').style.display = '';
    $('authPassLabel').textContent = 'Mot de passe';
    $('authPass').autocomplete = 'current-password';

    if (m === 'login') {
      $('authTitle').textContent = 'Connexion';
      $('authHint').textContent = 'Connectez-vous pour retrouver votre compte.';
      $('authSubmit').textContent = 'Se connecter';
      links.appendChild(link('Mot de passe oublié ?', 'forgot'));
      links.appendChild(link('Créer un compte', 'signup'));
    } else if (m === 'signup') {
      $('authTitle').textContent = 'Créer un compte';
      $('authHint').textContent = 'Choisissez un mot de passe de 6 caractères minimum.';
      $('authSubmit').textContent = 'Créer mon compte';
      $('authPass').autocomplete = 'new-password';
      links.appendChild(link('J’ai déjà un compte', 'login'));
    } else if (m === 'forgot') {
      $('authTitle').textContent = 'Mot de passe oublié';
      $('authHint').textContent = 'Nous vous envoyons un lien pour choisir un nouveau mot de passe.';
      $('authSubmit').textContent = 'Envoyer le lien';
      $('fieldPass').style.display = 'none';
      links.appendChild(link('Retour à la connexion', 'login'));
    } else if (m === 'recovery') {
      $('authTitle').textContent = 'Nouveau mot de passe';
      $('authHint').textContent = 'Choisissez votre nouveau mot de passe.';
      $('authSubmit').textContent = 'Enregistrer le mot de passe';
      $('fieldEmail').style.display = 'none';
      $('authPassLabel').textContent = 'Nouveau mot de passe';
      $('authPass').autocomplete = 'new-password';
    }
  }

  function open(m) {
    setMode(m || 'login');
    overlay.classList.add('open');
  }
  function close() {
    overlay.classList.remove('open');
    $('authPass').value = '';
  }

  function frenchError(err) {
    var t = (err && err.message) || '';
    if (/invalid login credentials/i.test(t)) return 'E-mail ou mot de passe incorrect.';
    if (/email not confirmed/i.test(t)) return 'Confirmez d’abord votre e-mail avec le lien reçu.';
    if (/already registered/i.test(t)) return 'Cette adresse a déjà un compte. Utilisez « Mot de passe oublié ».';
    if (/rate limit|too many/i.test(t)) return 'Trop de tentatives. Attendez quelques minutes.';
    if (/at least 6/i.test(t)) return 'Le mot de passe doit avoir au moins 6 caractères.';
    return t || 'Une erreur est survenue.';
  }

  async function submit() {
    var email = $('authEmail').value.trim();
    var pass = $('authPass').value;
    var btn = $('authSubmit');
    btn.disabled = true;
    setMsg('');
    try {
      var res;
      if (mode === 'login') {
        res = await client.auth.signInWithPassword({ email: email, password: pass });
        if (res.error) throw res.error;
        close();
      } else if (mode === 'signup') {
        res = await client.auth.signUp({ email: email, password: pass });
        if (res.error) throw res.error;
        setMsg('Compte créé. Vérifiez votre e-mail pour le confirmer.', 'ok');
      } else if (mode === 'forgot') {
        var back = window.location.origin + window.location.pathname;
        res = await client.auth.resetPasswordForEmail(email, { redirectTo: back });
        if (res.error) throw res.error;
        setMsg('E-mail envoyé. Ouvrez le lien reçu (pensez aux spams).', 'ok');
      } else if (mode === 'recovery') {
        res = await client.auth.updateUser({ password: pass });
        if (res.error) throw res.error;
        setMsg('Mot de passe enregistré. Vous êtes connecté.', 'ok');
        setTimeout(close, 1500);
      }
    } catch (err) {
      setMsg(frenchError(err), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- Événements ----------
  $('authSubmit').addEventListener('click', submit);
  overlay.querySelector('.auth-close').addEventListener('click', close);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') submit();
    if (e.key === 'Escape') close();
  });

  authBtn.addEventListener('click', async function () {
    if (session) {
      await client.auth.signOut();
    } else {
      open('login');
    }
  });

  function refreshButton() {
    authBtn.textContent = session ? 'Déconnexion' : 'Connexion';
    authBtn.title = session && session.user ? session.user.email : '';
  }

  client.auth.onAuthStateChange(function (event, s) {
    session = s;
    refreshButton();
    if (event === 'PASSWORD_RECOVERY') open('recovery');
  });
})();
