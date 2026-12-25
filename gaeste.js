// Die einzige Gästeliste. Startseite und interviews.html lesen beide daraus.
// Pflicht: name, slug. Alles andere darf leer bleiben ('').
// foto: z. B. 'bilder/olexesh.jpg', erscheint dann automatisch in Kugel und Kachel.
// datum: Erscheinungstag der Spotify-Folge (JJJJ-MM-TT), bestimmt die Reihenfolge in der Übersicht.
// gross: true macht die Kugel größer. Auf dem Handy erscheinen die ersten 10 Gäste, sonst die ersten 16.
const GAESTE = [
  {name: 'Olexesh', slug: 'olexesh', foto: '', youtube: 'https://www.youtube.com/watch?v=PM09n0nv14Q', spotify: 'https://open.spotify.com/episode/7bDIA6n0I4RjelaZVWrgHB', datum: '2023-12-14', gross: true},
  {name: 'Tream', slug: 'tream', foto: '', youtube: 'https://www.youtube.com/watch?v=gaEIoBw1O-c', spotify: 'https://open.spotify.com/episode/580a4fw2GIV3j80uvFZHwQ', datum: '2023-10-05', gross: false},
  {name: 'B-Tight', slug: 'b-tight', foto: '', youtube: 'https://www.youtube.com/watch?v=TZeZsUieFJQ', spotify: 'https://open.spotify.com/episode/0JNKAUaGLFbC1n7A6GlQvm', datum: '2023-06-15', gross: true},
  {name: 'Eno', slug: 'eno', foto: '', youtube: 'https://www.youtube.com/watch?v=TSs5fBBUq7w', spotify: 'https://open.spotify.com/episode/27eXemclKvEEApR5PhYOIz', datum: '2023-09-20', gross: false},
  {name: 'Celo & Abdi', slug: 'celoabdi', foto: '', youtube: 'https://www.youtube.com/watch?v=wwsf3nuyCCI', spotify: 'https://open.spotify.com/episode/3wJnMzEjZuvVcvaTnAs8EP', datum: '2022-12-05', gross: false},
  {name: 'Kitty Kat', slug: 'kittykat', foto: '', youtube: 'https://www.youtube.com/watch?v=MoE05phOAJY', spotify: 'https://open.spotify.com/episode/4f0glHDMt1lD78VEc1eIOZ', datum: '2021-07-19', gross: true},
  {name: 'Ali As', slug: 'alias', foto: '', youtube: 'https://www.youtube.com/watch?v=2wCLn3-lo5E', spotify: 'https://open.spotify.com/episode/1pTjU1Nrs0srseKT98gXPQ', datum: '2023-02-27', gross: false},
  {name: 'YKKE', slug: 'ykke', foto: '', youtube: 'https://www.youtube.com/watch?v=0YPyYKrkgzw', spotify: 'https://open.spotify.com/episode/3eWDDhHMaz2QFc7bK64cIi', datum: '2023-04-24', gross: false},
  {name: 'Lil Lano', slug: 'lillano', foto: '', youtube: 'https://www.youtube.com/watch?v=T_pGWl2KnU4', spotify: 'https://open.spotify.com/episode/5IR2NjWe84GWYQlc01F7Fs', datum: '2022-04-18', gross: false},
  {name: 'Mosenu', slug: 'mosenu', foto: '', youtube: 'https://www.youtube.com/watch?v=BQVAixUhGZU', spotify: 'https://open.spotify.com/episode/37ZSXCPXxWyG2QzyGg5wVN', datum: '2023-11-15', gross: true},
  {name: 'Orkan Çe', slug: 'orkance', foto: '', youtube: 'https://www.youtube.com/watch?v=nLmst0URGAA', spotify: 'https://open.spotify.com/episode/0qvLsEKBXOHqmUDlovqb8I', datum: '2022-08-08', gross: false},
  {name: 'Jan Rode', slug: 'janrode', foto: '', youtube: 'https://www.youtube.com/watch?v=pZ_kex1q8B0', spotify: 'https://open.spotify.com/episode/2fl7aajFuKEYLbJlsFKqNS', datum: '2023-08-17', gross: false},
  {name: 'Falk Schacht', slug: 'falkschacht', foto: '', youtube: '', spotify: 'https://open.spotify.com/episode/6q56wIAal8pw3kndsoMJ4M', datum: '2022-11-21', gross: false},
  {name: 'Patrick Thiede', slug: 'patrickthiede', foto: '', youtube: 'https://www.youtube.com/watch?v=lkVgmUx36q4', spotify: 'https://open.spotify.com/episode/1xGtuWEypQEVDhkCxUNdRK', datum: '2022-12-19', gross: true},
  {name: 'Phillip Böndel', slug: 'phillipboendel', foto: '', youtube: '', spotify: 'https://open.spotify.com/episode/0EehUlFc323pFgTWudwcT0', datum: '2023-05-08', gross: false},
  {name: 'Pascal Kerouche', slug: 'pascalkerouche', foto: '', youtube: 'https://www.youtube.com/watch?v=bNTz5ivRwDE', spotify: 'https://open.spotify.com/episode/7rbVlXTvkfveDcBkYrplU4', datum: '2023-05-17', gross: false},
];

// YouTube vor Spotify. Fehlt beides, geht es zur Kachel in der Übersicht.
const interviewLink = g => g.youtube || g.spotify || 'interviews.html#' + g.slug;
