// Die einzige Gästeliste. Startseite und interviews.html lesen beide daraus.
// Reihenfolge = Bekanntheit: Die Startseite zeigt die ersten 14 (Handy), 20 (iPad) oder 24 (Computer).
// Alle weiteren Gäste stehen nur in der Interview-Übersicht.
// Pflicht: name, slug. Alles andere darf leer bleiben ('').
// foto: z. B. 'bilder/olexesh.jpg', erscheint dann automatisch in Kugel und Kachel.
// datum: Erscheinungstag des Interviews (JJJJ-MM-TT), bestimmt die Reihenfolge in der Übersicht.
// gross: true macht die Kugel größer.
// seite: eigene Interview-Seite. entwurf: true heisst, sie ist nur mit interviews.html?vorschau verlinkt, sonst geht es wie bisher zu YouTube oder Spotify.
const GAESTE = [
  {name: 'Kool Savas', slug: 'koolsavas', foto: 'bilder/kool-savas.jpg', youtube: 'https://www.youtube.com/watch?v=fCiZmqDyDo4', spotify: '', datum: '2024-03-13', gross: true},
  {name: 'Samra', slug: 'samra', foto: 'bilder/samra.jpg', youtube: 'https://www.youtube.com/watch?v=aW2qGeSFSVw', spotify: '', datum: '2025-03-02', gross: true},
  {name: 'Olexesh', slug: 'olexesh', foto: 'bilder/olexesh.jpg', youtube: 'https://www.youtube.com/watch?v=PM09n0nv14Q', spotify: 'https://open.spotify.com/episode/7bDIA6n0I4RjelaZVWrgHB', datum: '2023-12-14', gross: true},
  {name: 'Prinz Pi', slug: 'prinzpi', foto: 'bilder/prinz-pi.jpg', youtube: 'https://www.youtube.com/watch?v=vz4BiyWnRJM', spotify: '', datum: '2025-05-19', seite: 'interview/prinz-pi.html', entwurf: true, gross: true},
  {name: 'Tream', slug: 'tream', foto: 'bilder/tream.jpg', youtube: 'https://www.youtube.com/watch?v=gaEIoBw1O-c', spotify: 'https://open.spotify.com/episode/580a4fw2GIV3j80uvFZHwQ', datum: '2023-10-05', gross: true},
  {name: 'Veysel', slug: 'veysel', foto: 'bilder/veysel.jpg', youtube: 'https://www.youtube.com/watch?v=oVH7oHgwZ0E', spotify: '', datum: '2025-02-03', gross: true},
  {name: 'Haiyti', slug: 'haiyti', foto: 'bilder/haiyti.jpg', youtube: 'https://www.youtube.com/watch?v=h77nV0G8Nkg', spotify: '', datum: '2026-12-10', gross: false},
  {name: 'Celo & Abdi', slug: 'celoabdi', foto: 'bilder/celo-abdi.jpg', youtube: 'https://www.youtube.com/watch?v=wwsf3nuyCCI', spotify: 'https://open.spotify.com/episode/3wJnMzEjZuvVcvaTnAs8EP', datum: '2022-12-05', gross: false},
  {name: 'Sierra Kidd', slug: 'sierrakidd', foto: 'bilder/sierra-kidd.jpg', youtube: 'https://www.youtube.com/watch?v=RQhsLpuoi3Q', spotify: '', datum: '2025-12-16', gross: false},
  {name: 'Kitty Kat', slug: 'kittykat', foto: 'bilder/kitty-kat.jpg', youtube: 'https://www.youtube.com/watch?v=MoE05phOAJY', spotify: 'https://open.spotify.com/episode/4f0glHDMt1lD78VEc1eIOZ', datum: '2021-07-19', gross: false},
  {name: 'Ali Bumaye', slug: 'alibumaye', foto: 'bilder/ali-bumaye.jpg', youtube: 'https://www.youtube.com/watch?v=70VyGmCjwUU', spotify: '', datum: '2025-10-16', gross: false},
  {name: 'Fard', slug: 'fard', foto: 'bilder/fard.jpg', youtube: 'https://www.youtube.com/watch?v=HRn7bQMdO3w', spotify: '', datum: '2024-03-16', gross: false},
  {name: 'Eno', slug: 'eno', foto: 'bilder/eno.jpg', youtube: 'https://www.youtube.com/watch?v=TSs5fBBUq7w', spotify: 'https://open.spotify.com/episode/27eXemclKvEEApR5PhYOIz', datum: '2023-09-20', gross: false},
  {name: 'Shoki', slug: 'shoki', foto: 'bilder/shoki.jpg', youtube: 'https://www.youtube.com/watch?v=nvMMLCUt9dA', spotify: '', datum: '2026-08-20', gross: false},
  {name: 'Majoe', slug: 'majoe', foto: 'bilder/majoe.jpg', youtube: 'https://www.youtube.com/watch?v=0F90qSRDN2w', spotify: '', datum: '2025-11-20', gross: false},
  {name: 'Alpa Gun', slug: 'alpagun', foto: 'bilder/alpa-gun.jpg', youtube: 'https://www.youtube.com/watch?v=sjtISB1tGEk', spotify: '', datum: '2026-10-19', gross: false},
  {name: 'Nate57', slug: 'nate57', foto: 'bilder/nate57.jpg', youtube: 'https://www.youtube.com/watch?v=ihKYC8MFbcc', spotify: '', datum: '2025-11-28', gross: false},
  {name: 'Silla', slug: 'silla', foto: 'bilder/silla.jpg', youtube: 'https://www.youtube.com/watch?v=Vhv-6rJ9RA4', spotify: '', datum: '2026-04-23', gross: false},
  {name: 'Bozza', slug: 'bozza', foto: 'bilder/bozza.jpg', youtube: 'https://www.youtube.com/watch?v=YcPShfVI2JE', spotify: '', datum: '2025-04-28', gross: false},
  {name: 'Ali As', slug: 'alias', foto: 'bilder/ali-as.jpg', youtube: 'https://www.youtube.com/watch?v=2wCLn3-lo5E', spotify: 'https://open.spotify.com/episode/1pTjU1Nrs0srseKT98gXPQ', datum: '2023-02-27', gross: false},
  {name: 'Takt32', slug: 'takt32', foto: 'bilder/takt32.jpg', youtube: 'https://www.youtube.com/watch?v=Q7cr25m9hoA', spotify: '', datum: '2025-06-05', gross: false},
  {name: 'Chapo102', slug: 'chapo102', foto: 'bilder/chapo102.jpg', youtube: 'https://www.youtube.com/watch?v=Zppv4bDlY4w', spotify: '', datum: '2025-07-31', gross: false},
  {name: 'Toni der Assi', slug: 'toniderassi', foto: 'bilder/toni-der-assi.jpg', youtube: 'https://www.youtube.com/watch?v=klrqThr9lv4', spotify: '', datum: '2026-05-22', gross: false},
  {name: 'YKKE', slug: 'ykke', foto: 'bilder/yung-kafa-kuecuek-efendi.jpg', youtube: 'https://www.youtube.com/watch?v=0YPyYKrkgzw', spotify: 'https://open.spotify.com/episode/3eWDDhHMaz2QFc7bK64cIi', datum: '2023-04-24', gross: false},

  // Nur in der Interview-Übersicht
  {name: 'B-Tight', slug: 'b-tight', foto: '', youtube: 'https://www.youtube.com/watch?v=TZeZsUieFJQ', spotify: 'https://open.spotify.com/episode/0JNKAUaGLFbC1n7A6GlQvm', datum: '2023-06-15', gross: false},
  {name: 'Lil Lano', slug: 'lillano', foto: '', youtube: 'https://www.youtube.com/watch?v=T_pGWl2KnU4', spotify: 'https://open.spotify.com/episode/5IR2NjWe84GWYQlc01F7Fs', datum: '2022-04-18', gross: false},
  {name: 'Mosenu', slug: 'mosenu', foto: '', youtube: 'https://www.youtube.com/watch?v=BQVAixUhGZU', spotify: 'https://open.spotify.com/episode/37ZSXCPXxWyG2QzyGg5wVN', datum: '2023-11-15', gross: false},
  {name: 'Orkan Çe', slug: 'orkance', foto: '', youtube: 'https://www.youtube.com/watch?v=nLmst0URGAA', spotify: 'https://open.spotify.com/episode/0qvLsEKBXOHqmUDlovqb8I', datum: '2022-08-08', gross: false},
  {name: 'Jan Rode', slug: 'janrode', foto: '', youtube: 'https://www.youtube.com/watch?v=pZ_kex1q8B0', spotify: 'https://open.spotify.com/episode/2fl7aajFuKEYLbJlsFKqNS', datum: '2023-08-17', gross: false},
  {name: 'Falk Schacht', slug: 'falkschacht', foto: '', youtube: '', spotify: 'https://open.spotify.com/episode/6q56wIAal8pw3kndsoMJ4M', datum: '2022-11-21', seite: 'interview/falk-schacht.html', entwurf: true, fotoEntwurf: 'bilder/interview/falk-schacht.jpg', gross: false},
  {name: 'Patrick Thiede', slug: 'patrickthiede', foto: '', youtube: 'https://www.youtube.com/watch?v=lkVgmUx36q4', spotify: 'https://open.spotify.com/episode/1xGtuWEypQEVDhkCxUNdRK', datum: '2022-12-19', gross: false},
  {name: 'Phillip Böndel', slug: 'phillipboendel', foto: '', youtube: '', spotify: 'https://open.spotify.com/episode/0EehUlFc323pFgTWudwcT0', datum: '2023-05-08', gross: false},
  {name: 'Pascal Kerouche', slug: 'pascalkerouche', foto: '', youtube: 'https://www.youtube.com/watch?v=bNTz5ivRwDE', spotify: 'https://open.spotify.com/episode/7rbVlXTvkfveDcBkYrplU4', datum: '2023-05-17', gross: false},
];

// Vorschau gilt, bis der Tab geschlossen wird
const VORSCHAU = (() => { try { if (/[?&]vorschau/.test(location.search)) sessionStorage.setItem('vorschau', '1'); return sessionStorage.getItem('vorschau') === '1' } catch (e) { return false } })();
if (VORSCHAU) for (const g of GAESTE) g.foto = g.foto || g.fotoEntwurf || '';

// Eigene Seite vor YouTube vor Spotify. Fehlt alles, geht es zur Kachel in der Übersicht.
const interviewLink = g => (g.seite && (!g.entwurf || VORSCHAU) && g.seite) || g.youtube || g.spotify || 'interviews.html#' + g.slug;
