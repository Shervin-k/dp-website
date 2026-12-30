// Die einzige Gästeliste. Startseite und interviews.html lesen beide daraus.
// Reihenfolge = Bekanntheit: Die Startseite zeigt die ersten 14 (Handy), 20 (iPad) oder 24 (Computer).
// Alle weiteren Gäste stehen nur in der Interview-Übersicht.
// Pflicht: name, slug. Alles andere darf leer bleiben ('').
// foto: z. B. 'bilder/olexesh.webp' (512 px), erscheint dann automatisch in Kugel und Kachel. Liegt dasselbe Bild groesser in bilder/gross/, nimmt die Interview-Seite dieses.
// datum: Erscheinungstag des Interviews (JJJJ-MM-TT), bestimmt die Reihenfolge in der Übersicht.
// label: nur wenn „Interview mit …“ für Vorlesehilfen nicht passt.
// gross: true macht die Kugel größer.
// seite: eigene Interview-Seite. entwurf: true heisst, sie ist nur mit interviews.html?vorschau verlinkt, sonst geht es wie bisher zu YouTube oder Spotify.
const GAESTE = [
  {name: 'Kool Savas', slug: 'koolsavas', foto: 'bilder/kool-savas.webp', youtube: 'https://www.youtube.com/watch?v=fCiZmqDyDo4', spotify: 'https://open.spotify.com/episode/25OEZb6vPPGlRRebNzaSlu', datum: '2024-03-13', seite: 'interview/kool-savas.html', gross: true},
  {name: 'Samra', slug: 'samra', foto: 'bilder/samra.webp', youtube: 'https://www.youtube.com/watch?v=aW2qGeSFSVw', spotify: 'https://open.spotify.com/episode/1XClLrklSX3wzN7vtW0smH', datum: '2025-03-02', seite: 'interview/samra.html', gross: true},
  {name: 'Olexesh', slug: 'olexesh', foto: 'bilder/olexesh.webp', youtube: 'https://www.youtube.com/watch?v=64kVNBHKyEM', spotify: 'https://open.spotify.com/episode/7tvreiM9NbFKRvCWmmQP2I', datum: '2026-09-03', seite: 'interview/olexesh.html', gross: true},
  {name: 'Prinz Pi', slug: 'prinzpi', foto: 'bilder/prinz-pi.webp', youtube: 'https://www.youtube.com/watch?v=vz4BiyWnRJM', spotify: 'https://open.spotify.com/episode/68z1UWPPbeBZewL92n6jH5', datum: '2025-05-19', seite: 'interview/prinz-pi.html', gross: true},
  {name: 'Tream', slug: 'tream', foto: 'bilder/tream.webp', youtube: 'https://www.youtube.com/watch?v=gaEIoBw1O-c', spotify: 'https://open.spotify.com/episode/580a4fw2GIV3j80uvFZHwQ', datum: '2023-10-05', seite: 'interview/tream.html', gross: true},
  {name: 'Veysel', slug: 'veysel', foto: 'bilder/veysel.webp', youtube: 'https://www.youtube.com/watch?v=oVH7oHgwZ0E', spotify: 'https://open.spotify.com/episode/4Va0VNlY3NEfxMAlJaV4Xb', datum: '2025-02-03', seite: 'interview/veysel.html', gross: true},
  {name: 'Haiyti', slug: 'haiyti', foto: 'bilder/haiyti.webp', youtube: 'https://www.youtube.com/watch?v=h77nV0G8Nkg', spotify: 'https://open.spotify.com/episode/0ifNAWx4KMtUOwK4XLchCH', datum: '2026-12-10', seite: 'interview/haiyti.html', gross: false},
  {name: 'Celo & Abdi', slug: 'celoabdi', foto: 'bilder/celo-abdi.webp', youtube: 'https://www.youtube.com/watch?v=wwsf3nuyCCI', spotify: 'https://open.spotify.com/episode/3wJnMzEjZuvVcvaTnAs8EP', datum: '2022-12-05', seite: 'interview/celo-abdi.html', gross: false},
  {name: 'Sierra Kidd', slug: 'sierrakidd', foto: 'bilder/sierra-kidd.webp', youtube: 'https://www.youtube.com/watch?v=RQhsLpuoi3Q', spotify: 'https://open.spotify.com/episode/12aXHew1dTUE2tCeSQw2kD', datum: '2025-12-16', seite: 'interview/sierra-kidd.html', gross: false},
  {name: 'Kitty Kat', slug: 'kittykat', foto: 'bilder/kitty-kat.webp', youtube: 'https://www.youtube.com/watch?v=MoE05phOAJY', spotify: 'https://open.spotify.com/episode/3RntaZK5otBEa7y7Bhjeqg', datum: '2026-09-17', seite: 'interview/kitty-kat.html', gross: false},
  {name: 'Ali Bumaye', slug: 'alibumaye', foto: 'bilder/ali-bumaye.webp', youtube: 'https://www.youtube.com/watch?v=70VyGmCjwUU', spotify: 'https://open.spotify.com/episode/0RCf0GACzr2oB38IuaPQYk', datum: '2025-10-16', seite: 'interview/ali-bumaye.html', gross: false},
  {name: 'Fard', slug: 'fard', foto: 'bilder/fard.webp', youtube: 'https://www.youtube.com/watch?v=HRn7bQMdO3w', spotify: '', datum: '2024-03-16', seite: 'interview/fard.html', gross: false},
  {name: 'Eno', slug: 'eno', foto: 'bilder/eno.webp', youtube: 'https://www.youtube.com/watch?v=TSs5fBBUq7w', spotify: 'https://open.spotify.com/episode/27eXemclKvEEApR5PhYOIz', datum: '2023-09-20', seite: 'interview/eno.html', gross: false},
  {name: 'Shoki', slug: 'shoki', foto: 'bilder/shoki.webp', youtube: 'https://www.youtube.com/watch?v=nvMMLCUt9dA', spotify: 'https://open.spotify.com/episode/5zerdDUXMaBC3AEQmeJaNU', datum: '2026-08-20', seite: 'interview/shoki.html', gross: false},
  {name: 'Majoe', slug: 'majoe', foto: 'bilder/majoe.webp', youtube: 'https://www.youtube.com/watch?v=0F90qSRDN2w', spotify: 'https://open.spotify.com/episode/3r0dbsif1s8QvaSauERJcn', datum: '2025-11-20', seite: 'interview/majoe.html', gross: false},
  {name: 'Alpa Gun', slug: 'alpagun', foto: 'bilder/alpa-gun.webp', youtube: 'https://www.youtube.com/watch?v=sjtISB1tGEk', spotify: 'https://open.spotify.com/episode/14J6bf1vLTY89LkLzumsMg', datum: '2026-10-19', seite: 'interview/alpa-gun.html', gross: false},
  {name: 'Nate57', slug: 'nate57', foto: 'bilder/nate57.webp', youtube: 'https://www.youtube.com/watch?v=ihKYC8MFbcc', spotify: 'https://open.spotify.com/episode/4omuI48jACnQQcwISpIjtV', datum: '2025-11-28', seite: 'interview/nate57.html', gross: false},
  {name: 'Silla', slug: 'silla', foto: 'bilder/silla.webp', youtube: 'https://www.youtube.com/watch?v=Vhv-6rJ9RA4', spotify: 'https://open.spotify.com/episode/6WB2IIjbF6sTzUZOYUbiLs', datum: '2026-04-23', seite: 'interview/silla.html', gross: false},
  {name: 'Bozza', slug: 'bozza', foto: 'bilder/bozza.webp', youtube: 'https://www.youtube.com/watch?v=YcPShfVI2JE', spotify: 'https://open.spotify.com/episode/3MQ0AwHQ67GhlUrjPHsO5O', datum: '2025-04-28', seite: 'interview/bozza.html', gross: false},
  {name: 'Ali As', slug: 'alias', foto: 'bilder/ali-as.webp', youtube: 'https://www.youtube.com/watch?v=dCaZSFFxB24', spotify: 'https://open.spotify.com/episode/2nyxV4ufsCmq5G1TolLFUk', datum: '2025-10-30', seite: 'interview/ali-as.html', gross: false},
  {name: 'Takt32', slug: 'takt32', foto: 'bilder/takt32.webp', youtube: 'https://www.youtube.com/watch?v=Q7cr25m9hoA', spotify: 'https://open.spotify.com/episode/0izfxmqYgSD7G8P54mQJHF', datum: '2025-06-05', seite: 'interview/takt32.html', gross: false},
  {name: 'Chapo102', slug: 'chapo102', foto: 'bilder/chapo102.webp', youtube: 'https://www.youtube.com/watch?v=Zppv4bDlY4w', spotify: 'https://open.spotify.com/episode/674Wu4wJsSyt46xQehChon', datum: '2025-07-31', seite: 'interview/chapo102.html', gross: false},
  {name: 'Toni der Assi', slug: 'toniderassi', foto: 'bilder/toni-der-assi.webp', youtube: 'https://www.youtube.com/watch?v=klrqThr9lv4', spotify: 'https://open.spotify.com/episode/4T9eRJgRCqiO5Aqq3C8n6k', datum: '2026-05-22', seite: 'interview/toni-der-assi.html', gross: false},
  {name: 'YKKE', slug: 'ykke', foto: 'bilder/yung-kafa-kuecuek-efendi.webp', youtube: 'https://www.youtube.com/watch?v=HYvz_tj_5Dg', spotify: 'https://open.spotify.com/episode/04keR96WBmgKyNFENELmAw', datum: '2025-02-24', seite: 'interview/yung-kafa-kuecuek-efendi.html', gross: false},

  // Nur in der Interview-Übersicht
  {name: 'Miksu / Macloud', slug: 'miksumacloud', foto: 'bilder/miksu-macloud.webp', youtube: 'https://www.youtube.com/watch?v=hvqbGO6EJeQ', spotify: 'https://open.spotify.com/episode/7Bj2dBzuJjUjYHwtJ63Ff1', datum: '2026-05-04', seite: 'interview/miksu-macloud.html', gross: false},
  {name: 'Xatar-Doku', slug: 'xatardoku', label: 'Interview zur Xatar-Doku', foto: 'bilder/xatar-doku.webp', youtube: 'https://www.youtube.com/watch?v=yJSRTYXIEHg', spotify: 'https://open.spotify.com/episode/2HAQgxU0FtGAKr8ixIouN1', datum: '2026-05-07', seite: 'interview/xatar-doku.html', gross: false},
  {name: '6euroneunzig', slug: '6euroneunzig', foto: 'bilder/6euroneunzig.webp', youtube: 'https://www.youtube.com/watch?v=1Oos8KzxXuI', spotify: 'https://open.spotify.com/episode/79ww1hpK4HaN7MAgimjjsL', datum: '2025-08-14', seite: 'interview/6euroneunzig.html', gross: false},
  {name: 'Vicky', slug: 'vicky', foto: 'bilder/vicky.webp', youtube: 'https://www.youtube.com/watch?v=mypIZvbYHcQ', spotify: 'https://open.spotify.com/episode/0s19zlpZWrgj70M5GyJyQ7', datum: '2025-06-19', seite: 'interview/vicky.html', gross: false},
  {name: 'Xalo Selam', slug: 'xaloselam', foto: 'bilder/xalo-selam.webp', youtube: 'https://www.youtube.com/watch?v=0Z9KL3DJsTk', spotify: 'https://open.spotify.com/episode/1Bd9x8QqsUMpmtWNpxyi4s', datum: '2025-06-10', seite: 'interview/xalo-selam.html', gross: false},
  {name: 'Stacks102', slug: 'stacks102', foto: 'bilder/stacks102.webp', youtube: 'https://www.youtube.com/watch?v=h8HVQeTQZcE', spotify: 'https://open.spotify.com/episode/5KdPFIwV7eRGzE5A3PEdWi', datum: '2024-03-12', seite: 'interview/stacks102.html', gross: false},
  {name: 'Shaho Casado', slug: 'shahocasado', foto: 'bilder/shaho-casado.webp', youtube: 'https://www.youtube.com/watch?v=2-YfAuJxCdM', spotify: 'https://open.spotify.com/episode/6w9R35UFBt8jrk2bFrrNmr', datum: '2024-12-02', seite: 'interview/shaho-casado.html', gross: false},
  {name: 'Flawlezz', slug: 'flawlezz', foto: 'bilder/flawlezz.webp', youtube: 'https://www.youtube.com/watch?v=ZkyCTfkwqTk', spotify: 'https://open.spotify.com/episode/64K4mmQKRswBiUUH8oY8R1', datum: '2024-11-07', seite: 'interview/flawlezz.html', gross: false},
  {name: 'B-Tight', slug: 'b-tight', foto: 'bilder/b-tight.webp', youtube: 'https://www.youtube.com/watch?v=dyPmVRw5sCg', spotify: 'https://open.spotify.com/episode/4lCld9KZPIaYXWMGTs6kv8', datum: '2026-03-05', seite: 'interview/b-tight.html', gross: false},
  {name: 'Lil Lano', slug: 'lillano', foto: 'bilder/lil-lano.webp', youtube: 'https://www.youtube.com/watch?v=T_pGWl2KnU4', spotify: 'https://open.spotify.com/episode/5IR2NjWe84GWYQlc01F7Fs', datum: '2022-04-18', seite: 'interview/lil-lano.html', gross: false},
  {name: 'Mosenu', slug: 'mosenu', foto: 'bilder/mosenu.webp', youtube: 'https://www.youtube.com/watch?v=BQVAixUhGZU', spotify: 'https://open.spotify.com/episode/37ZSXCPXxWyG2QzyGg5wVN', datum: '2023-11-15', seite: 'interview/mosenu.html', gross: false},
  {name: 'Orkan Çe', slug: 'orkance', foto: 'bilder/orkan-ce.webp', youtube: 'https://www.youtube.com/watch?v=nLmst0URGAA', spotify: 'https://open.spotify.com/episode/0qvLsEKBXOHqmUDlovqb8I', datum: '2022-08-08', seite: 'interview/orkan-ce.html', gross: false},
  {name: 'Jan Rode', slug: 'janrode', foto: 'bilder/jan-rode.webp', youtube: 'https://www.youtube.com/watch?v=pZ_kex1q8B0', spotify: 'https://open.spotify.com/episode/2fl7aajFuKEYLbJlsFKqNS', datum: '2023-08-17', seite: 'interview/jan-rode.html', gross: false},
  {name: 'Falk Schacht', slug: 'falkschacht', foto: 'bilder/falk-schacht.webp', youtube: '', spotify: 'https://open.spotify.com/episode/6q56wIAal8pw3kndsoMJ4M', datum: '2022-11-21', seite: 'interview/falk-schacht.html', gross: false},
  {name: 'Patrick Thiede', slug: 'patrickthiede', foto: 'bilder/patrick-thiede.webp', youtube: 'https://www.youtube.com/watch?v=lkVgmUx36q4', spotify: 'https://open.spotify.com/episode/1xGtuWEypQEVDhkCxUNdRK', datum: '2022-12-19', seite: 'interview/patrick-thiede.html', gross: false},
  {name: 'Phillip Böndel', slug: 'phillipboendel', foto: 'bilder/phillip-boendel.webp', youtube: '', spotify: 'https://open.spotify.com/episode/0EehUlFc323pFgTWudwcT0', datum: '2023-05-08', gross: false},
  {name: 'Pascal Kerouche', slug: 'pascalkerouche', foto: 'bilder/pascal-kerouche.webp', youtube: 'https://www.youtube.com/watch?v=bNTz5ivRwDE', spotify: 'https://open.spotify.com/episode/7rbVlXTvkfveDcBkYrplU4', datum: '2023-05-17', seite: 'interview/pascal-kerouche.html', gross: false},
];

// Vorschau gilt, bis der Tab geschlossen wird
const VORSCHAU = (() => { try { if (/[?&]vorschau/.test(location.search)) sessionStorage.setItem('vorschau', '1'); return sessionStorage.getItem('vorschau') === '1' } catch (e) { return false } })();
if (VORSCHAU) for (const g of GAESTE) g.foto = g.foto || g.fotoEntwurf || '';

// Eigene Seite vor YouTube vor Spotify. Fehlt alles, geht es zur Kachel in der Übersicht.
const interviewLink = g => (g.seite && (!g.entwurf || VORSCHAU) && g.seite) || g.youtube || g.spotify || 'interviews.html#' + g.slug;
