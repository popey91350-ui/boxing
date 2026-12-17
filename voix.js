/* Voix des overlays : de vrais fichiers audio joués DANS la page,
   pour que TikTok LIVE Studio (source Lien) les capte comme les autres sons.
   - Phrases fixes : fichiers mp3 du dossier voix/ (pré-enregistrés).
   - Pseudos : synthèse vocale intégrée à la page (meSpeak), donc aussi captée.
   Options d'URL lues ici :
     ?voix=0           aucune voix
     ?voix=navigateur  ancienne voix du navigateur (souvent muette dans LIVE Studio)
     ?pseudo=0         ne dit pas les pseudos (seulement les phrases fixes)
     ?pseudo=google    essaie la voix Google en ligne pour les pseudos (sinon voix intégrée)
     ?vol=80           volume de la voix en %
     ?testvoix=1       dit une phrase test + un pseudo 3 s après le chargement (pour vérifier le son dans le live) */
window.Voix = (() => {
  const P = new URLSearchParams(location.search);
  const MODE = P.get('voix') === '0' ? 'off' : P.get('voix') === 'navigateur' ? 'nav' : 'mp3';
  const PSEUDO = P.get('pseudo') !== '0';
  const VOL = Math.min(1.5, Math.max(0, (+P.get('vol') || 100) / 100));
  const BASE = new URL('voix/', document.currentScript ? document.currentScript.src : location.href).href;

  let AC = null, gain = null;
  const ctx = () => {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); gain = AC.createGain(); gain.gain.value = VOL; gain.connect(AC.destination); } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  };
  addEventListener('pointerdown', ctx); addEventListener('keydown', ctx);

  const cache = new Map();
  function load(name) {
    if (!cache.has(name)) cache.set(name, fetch(BASE + name + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((ok, ko) => ctx().decodeAudioData(b, ok, ko))).catch(() => { cache.delete(name); return null; }));
    return cache.get(name);
  }
  const preload = list => list.forEach(n => { try { load(n); } catch (e) {} });

  async function playFile(name, rate = 1) {
    const a = ctx(); if (!a) return;
    const buf = await load(name); if (!buf) return;
    return new Promise(ok0 => { const ok = () => ok0(true); const s = a.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; s.connect(gain); s.onended = ok; s.start();
      setTimeout(ok, buf.duration / rate * 1000 + 400); });
  }

  // pseudo prononcé : synthèse vocale DANS la page (meSpeak, hors ligne) → vrai son capté par LIVE Studio.
  //   ?pseudo=google essaie d'abord la voix Google en ligne (plus naturelle, mais bloquée dans LIVE Studio chez sam).
  const clean = n => String(n || '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
  function etirer(nom) { const m = nom.match(/^(.*)([aeiouyàâéèêëîïôûù])([^aeiouyàâéèêëîïôûù]*)$/i); return m ? m[1] + m[2].repeat(4) + m[3] : nom; }
  const MS = new URL('mespeak/', BASE.replace(/voix\/$/, '')).href;
  let msReady = null;
  function meSpeakReady() {
    if (!msReady) msReady = new Promise(ok => {
      const sc = document.createElement('script'); sc.src = MS + 'mespeak.js';
      sc.onload = () => { try { meSpeak.loadConfig(MS + 'mespeak_config.json'); meSpeak.loadVoice(MS + 'fr.json', () => {});
        const t0 = Date.now(), w = () => (meSpeak.isConfigLoaded() && meSpeak.isVoiceLoaded('fr')) ? ok(true) : Date.now() - t0 > 15000 ? ok(false) : setTimeout(w, 100); w(); } catch (e) { ok(false); } };
      sc.onerror = () => ok(false); document.head.appendChild(sc); });
    return msReady;
  }
  if (MODE === 'mp3' && PSEUDO) setTimeout(meSpeakReady, 500);
  async function localName(txt) {
    if (!(await meSpeakReady())) return;
    const a = ctx(); if (!a) return;
    let wav; try { wav = meSpeak.speak(txt, { rawdata: 'arraybuffer', voice: 'fr', speed: 135, pitch: 38, amplitude: 160, wordgap: 1 }); } catch (e) { return; }
    if (!wav) return;
    const buf = await new Promise(ok => { try { const r = a.decodeAudioData(wav, ok, () => ok(null)); if (r && r.catch) r.catch(() => ok(null)); } catch (e) { ok(null); } }); if (!buf) return;
    return new Promise(ok => { const s = a.createBufferSource(); s.buffer = buf; s.connect(gain); s.onended = ok; s.start(); setTimeout(ok, buf.duration * 1000 + 400); });
  }
  let onlineFails = P.get('pseudo') === 'google' ? 0 : 99;
  function onlineName(txt) {
    if (onlineFails >= 2) return Promise.resolve(false);
    const url = 'https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=fr&client=gtx&q=' + encodeURIComponent(txt);
    return new Promise(ok => {
      const el = new Audio(); el.referrerPolicy = 'no-referrer'; el.volume = Math.min(1, VOL);
      let done = false; const fin = good => { if (done) return; done = true; onlineFails = good ? 0 : onlineFails + 1; clearTimeout(t); ok(good); };
      const t = setTimeout(() => fin(false), 3000);
      el.onerror = () => fin(false);
      el.onplaying = () => { clearTimeout(t); setTimeout(() => fin(true), 6000); };
      el.onended = () => fin(true);
      el.src = url; const p = el.play(); if (p && p.catch) p.catch(() => fin(false));
    });
  }
  async function playName(nom, stretch) {
    nom = clean(nom); if (!nom || !PSEUDO) return;
    const txt = (stretch ? etirer(nom) : nom) + ' !';
    if (await onlineName(txt)) return;
    await localName(txt);
  }

  // phrase libre (pas de limite à 24 caractères comme les pseudos)
  // phrases pré-enregistrées avec une vraie voix (voix/videur/index.json : texte -> fichier)
  let manifest = null;
  const manifestReady = fetch(BASE + 'videur/index.json?v=' + Date.now()).then(r => r.ok ? r.json() : {}).then(m => { manifest = m; }).catch(() => { manifest = {}; });
  async function sayText(txt) {
    await manifestReady;
    const f = manifest && manifest[String(txt || '').trim()];
    if (f && await playFile(f) !== undefined) return;
    txt = String(txt || '').replace(/[^\p{L}\p{N} ,.!?'’-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 140); if (!txt) return;
    if (await onlineName(txt)) return;
    await localName(txt);
  }

  // ancienne voix du navigateur (option ?voix=navigateur)
  let navVoice = null;
  if ('speechSynthesis' in window) { const pick = () => { navVoice = (speechSynthesis.getVoices() || []).find(v => v.lang && v.lang.startsWith('fr')) || null; }; pick(); speechSynthesis.onvoiceschanged = pick; }
  const navSay = txt => new Promise(ok => { if (!('speechSynthesis' in window)) return ok(); const u = new SpeechSynthesisUtterance(txt); u.voice = navVoice; u.lang = 'fr-FR'; u.onend = u.onerror = ok; speechSynthesis.speak(u); setTimeout(ok, 8000); });

  /* say([...]) : chaque élément est
       'nom-de-fichier'            phrase pré-enregistrée (voix/nom-de-fichier.mp3)
       {nom:'Rayan', etire:true}   pseudo prononcé (étiré façon présentateur)
       {texte:'…'}                 seulement pour la voix navigateur (ignoré sinon)
       {dire:'…'}                  phrase libre (voix Google en ligne, sinon voix intégrée)
     Renvoie une promesse terminée quand tout est dit. */
  async function say(parts) {
    if (MODE === 'off') return new Promise(ok => setTimeout(ok, 2200));
    for (const p of parts) {
      if (MODE === 'nav') { await navSay(typeof p === 'string' ? (TXT[p] || '') : p.nom ? (p.etire ? etirer(clean(p.nom)) : clean(p.nom)) : p.dire || p.texte || ''); continue; }
      try { if (typeof p === 'string') await playFile(p); else if (p.nom) await playName(p.nom, p.etire); else if (p.dire) await sayText(p.dire); } catch (e) {}
    }
  }
  // textes des fichiers (pour la voix navigateur)
  const TXT = {
    'et-voici': 'Et voici', 'merci': 'Merci', 'attention': 'Attention !', 'oh-la-la': 'Oh là là !', 'incroyable': 'Incroyable !', 'bienvenue': 'Bienvenue',
    'roi': "Le nouveau roi de l'arène est", 'dit-entre': "entre dans l'arène !", 'dit-soin': 'soigne son combattant !', 'dit-bouclier': 'active un bouclier !',
    'dit-banane': 'balance une banane !', 'dit-special': "lance l'attaque spéciale !", 'dit-abonne': "merci pour l'abonnement !", 'dit-like': 'a fait exploser la barre de likes !',
    'trone-vide': 'Personne ? Le trône est vide ! Une seule pièce suffit pour devenir roi !', 'likes-ok': 'Objectif de likes atteint ! Merci à tous !',
    'test': 'Test de la voix.', 'att-intro': 'Le live commence très bientôt !', 'att-5min': 'Le live commence dans cinq minutes !', 'att-1min': "Plus qu'une minute !",
    'att-30s': 'Trente secondes !', 'att-like': "Tapez l'écran pour envoyer des likes !", 'att-partage': 'Partagez le live à vos amis !', 'att-cadeau': "Une seule pièce, et ta photo entre dans l'arène !",
    'att-go': "C'est parti ! Bienvenue dans l'arène !", n10: 'Dix', n9: 'Neuf', n8: 'Huit', n7: 'Sept', n6: 'Six', n5: 'Cinq', n4: 'Quatre', n3: 'Trois', n2: 'Deux', n1: 'Un',
  };

  if (P.get('testvoix') === '1') setTimeout(() => say(['test', 'et-voici', { nom: 'Rayan', etire: true }]), 3000);

  return { say, preload, ctx, playFile, playName, sayText, mode: MODE };
})();
