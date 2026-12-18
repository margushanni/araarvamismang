# Äraarvamismäng

Arva ära juhuslik arv mängija valitud vahemikus. Alustad 10 punktiga ja iga vale vastus vähendab skoori ühe võrra.

## Mängimine

Ava [mäng GitHub Pagesis](https://margushanni.github.io/araarvamismang/) arvutis või telefonis. Vali ülempiir vahemikus 2–1000 ja arva salajane number ära. Mängu saab avada ka kohalikult failist `index.html`. Edetabeli lugemiseks on vaja internetiühendust.

## Ühine edetabel

Mängu avamisel laaditakse tulemused failist [leaderboard.json](leaderboard.json). Pärast võitu vajuta „Saada tulemus GitHubi“, logi GitHubi sisse ja kinnita avaneval lehel „Submit new issue“. GitHub Actions salvestab tulemuse GitHubi kasutajanime alla ja sulgeb tulemuse issue. Iga konto kohta säilib parim tulemus. Värskenda mängu lehte, et näha uuendatud edetabelit.

Tulemus esitatakse avalikult ning GitHubi konto nimi ja skoor on nähtavad. Skoor pärineb brauserist ja seda saab käsitsi võltsida. Töövoog kontrollib skoori vormingut ja ülempiiri. Katkestatud mängu tulemust ei saadeta.

## Seadistus ja kontroll

GitHub Pages peab avaldama haru `main` juurkausta. GitHub Actions peab olema lubatud ning töövool peab olema õigus kirjutada repositooriumi ja sulgeda issuesid. Harukaitse peab lubama töövool edetabeli muudatusi harusse `main` kirjutada. Töövoog asub failis `.github/workflows/leaderboard.yml` ja tulemuse töötlemine failis `scripts/record_score.py`.

Käivitada saab testid käsuga `python -m unittest discover -s tests`. Tervikliku kontrolli jaoks mängi Pagesi lehel voor lõpuni, saada tulemus ning kontrolli Actionsi käivitust ja edetabeli värskendumist.

`index.ts` on käsureaversioon, mis kasutab eraldi kohalikku faili `skoorid.json`. See fail on Gitist välja jäetud.
