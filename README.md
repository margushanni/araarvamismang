# Äraarvamismäng

Ava [mäng GitHub Pagesis](https://margushanni.github.io/araarvamismang/) arvutis või telefonis. Vali ülempiir vahemikus 2–1000 ja arva salajane number ära. Skoor algab nullist ja punktid saadakse õige vastuse korral.

## Punktiarvestus

Maksimumskoor on valitud ülempiir. Sammude arv on ülempiiri kahendlogaritm ülespoole ümardatuna. Iga vale arvamine vähendab võimalikku skoori ühe sammu võrra. Skoor ümardatakse lähima täisarvuni ja jääb vähemalt nulliks.

Näiteks ülempiiriga 1000 on samme 10. Esimene õige vastus annab 1000 punkti, üks vale ja seejärel õige vastus 900 punkti ning kaks valet 800 punkti. Kümne vale järel on võimalik skoor null.

Valem asub failis `receiver/worker/scoring.js`. Mäng ja vastuvõtuteenus kasutavad sama valemit. Vastuvõtuteenus kontrollib skoori ülempiiri ja valede arvamiste arvu põhjal.

## Edetabel

Võidetud mängu skoor saadetakse automaatselt koos sisestatud nimega [tulemuste teenusesse](https://araarvamismang-tulemused.stoutdart257.chatgpt.site/scores). Nimi ja skoor on avalikud. GitHubi kontot pole mängimiseks vaja. Iga nime kohta säilib parim tulemus.

Mäng loeb värskeid tulemusi teenusest ja [uuest edetabelist](leaderboard-v2.json). GitHub Actions kopeerib tulemused faili ligikaudu iga 15 minuti järel. Ajakava võib GitHubis viibida. Varasema punktiarvestuse tulemused säilivad eraldi [failis](leaderboard.json) ja mängu jaotises „Varasem edetabel“. Neil puudub ülempiir, seega ei võrrelda neid uute skooridega. Saatmisvea korral proovib mäng uuesti iga 30 sekundi järel ning järgmisel avamisel, kui brauseri kohalik salvestus on saadaval.

Nimi ja skoor pärinevad mängija brauserist ning neid saab võltsida. Teenus kontrollib sisendi vormingut ja skoori ülempiiri. Katkestatud mängu tulemust ei saadeta.

## Tehniline info

- `receiver/` sisaldab Sitesi vastuvõtuteenuse lähtekoodi, D1 migratsiooni ja ehitusskripti. Teenuse avaldamine toimub Sitesi kaudu. GitHubi koopia uuendamine üksi teenust ei avalda.
- `.github/workflows/sync-scores.yml` käivitab mõlema edetabeli sünkroniseerimise ning säilitab iga nime parima tulemuse. Töövoog vajab õigust kirjutada harusse `main`.
- `python -m unittest discover -s tests` kontrollib sünkroniseerimist. Teenuse testid saab käivitada kaustas `receiver` käsuga `npm test`.
- GitHub Pages avaldab haru `main` juurkausta.

`index.ts` on käsureaversioon, mis kasutab eraldi kohalikku faili `skoorid-v2.json`. Kohalikud skoorifailid on Gitist välja jäetud.
