# Äraarvamismäng

Ava [mäng GitHub Pagesis](https://margushanni.github.io/araarvamismang/) arvutis või telefonis. Vali ülempiir vahemikus 2–1000 ja arva salajane number ära. Alustad 10 punktiga ning iga vale vastus vähendab skoori ühe võrra.

## Edetabel

Võidetud mängu skoor saadetakse automaatselt koos sisestatud nimega [tulemuste teenusesse](https://araarvamismang-tulemused.stoutdart257.chatgpt.site/scores). Nimi ja skoor on avalikud. GitHubi kontot pole mängimiseks vaja. Iga nime kohta säilib parim tulemus.

Mäng loeb värskeid tulemusi teenusest ja varasemaid tulemusi [GitHubi edetabelist](leaderboard.json). GitHub Actions kopeerib tulemused faili ligikaudu iga 15 minuti järel. Ajakava võib GitHubis viibida. Saatmisvea korral proovib mäng uuesti iga 30 sekundi järel ning järgmisel avamisel, kui brauseri kohalik salvestus on saadaval.

Nimi ja skoor pärinevad mängija brauserist ning neid saab võltsida. Teenus kontrollib sisendi vormingut ja skoori ülempiiri. Katkestatud mängu tulemust ei saadeta.

## Tehniline info

- `receiver/` sisaldab Sitesi vastuvõtuteenuse lähtekoodi, D1 migratsiooni ja ehitusskripti. Teenuse avaldamine toimub Sitesi kaudu. GitHubi koopia uuendamine üksi teenust ei avalda.
- `.github/workflows/sync-scores.yml` käivitab `scripts/sync_scores.py` ning säilitab iga nime parima tulemuse. Töövoog vajab õigust kirjutada harusse `main`.
- `python -m unittest discover -s tests` kontrollib sünkroniseerimist. Teenuse testid saab käivitada kaustas `receiver` käsuga `npm test`.
- GitHub Pages avaldab haru `main` juurkausta.

`index.ts` on käsureaversioon, mis kasutab eraldi kohalikku faili `skoorid.json`. See fail on Gitist välja jäetud.
