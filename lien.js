'use strict';
// Lien fixe de MÉTÉO MOBA : lit l'adresse du moment, annoncée et SIGNÉE par le PC serveur,
// vérifie la signature avec la clé épinglée, vérifie que le serveur répond, puis y envoie le visiteur.
(function () {
  var CANAL = 'https://ntfy.sh/meteo-moba-91e65f936d412039';
  var CLE = 'b9J8N5K+NRSl4UY1z1/jZR5F3myG0AZmcA7mMmFCQEA=';
  var etat = document.getElementById('etat');
  var b64 = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  function annonces(texte) {
    var l = [];
    texte.split('\n').forEach(function (ligne) {
      if (!ligne || ligne.length > 2048) return;
      try {
        var e = JSON.parse(ligne); if (e.event !== 'message') return;
        var m = JSON.parse(e.message);
        if (m.k !== CLE || typeof m.a !== 'string' || typeof m.t !== 'number') return;
        if (!/^https:\/\/[a-z0-9]+(-[a-z0-9]+)+\.trycloudflare\.com$/i.test(m.a)) return;
        if (!nacl.sign.detached.verify(new TextEncoder().encode('METEO-MOBA|' + m.a + '|' + m.t), b64(m.s), b64(CLE))) return;
        l.push(m);
      } catch (x) { /* annonce ignorée */ }
    });
    return l.sort(function (x, y) { return y.t - x.t; });
  }
  function repond(a) {
    var c = new AbortController(); setTimeout(function () { c.abort(); }, 12000);
    return fetch(a + '/api/etat', { signal: c.signal, cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (e) { return e.nom === 'MÉTÉO MOBA'; }).catch(function () { return false; });
  }
  fetch(CANAL + '/json?poll=1&since=12h', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(async function (t) {
    var l = annonces(t), vues = {};
    for (var i = 0; i < l.length; i++) {
      if (vues[l[i].a]) continue; vues[l[i].a] = 1;
      if (await repond(l[i].a)) {
        var a = l[i].a, apk = /[?&]apk=1/.test(location.search);
        document.getElementById('ouvrir').href = a + '/';
        document.getElementById('apk').href = a + '/telechargement/Meteo-Moba.apk';
        document.getElementById('liens').className = '';
        etat.textContent = 'Serveur trouvé. Ouverture…';
        location.replace(apk ? a + '/telechargement/Meteo-Moba.apk' : a + '/');
        return;
      }
    }
    etat.textContent = 'Le serveur MÉTÉO MOBA est momentanément éteint. Réessayez dans quelques minutes.';
    setTimeout(function () { location.reload(); }, 60000);
  }).catch(function () { etat.textContent = 'Pas de connexion Internet. Réessayez dans un instant.'; setTimeout(function () { location.reload(); }, 30000); });
})();
