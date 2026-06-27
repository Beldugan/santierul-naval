# Șantierul Naval al Evei 🛟

Laborator virtual de fizică pentru copii (8+ ani) pe tema **plutirii și scufundării**. Însoțește lecția *„Plutește sau se scufundă? Misterul apei”* și transformă cele trei experimente de la oră în cinci experimente interactive + un test final, cu insigne și diplomă de „Inginer Naval”.

Aplicația este 100% statică (HTML, CSS, JavaScript simplu, fără build și fără dependențe), deci poate fi găzduită gratuit pe **GitHub Pages**.

## Ce conține

| # | Misiune | Concept de fizică |
|---|---------|-------------------|
| 01 | Plutește sau se scufundă? | Prezice-apoi-testează; densitate vs. apă |
| 02 | Secretul densității | „Ușor / greu pentru mărimea lui”; pragul 1,00 |
| 03 | Secretul formei | Aceeași folie: bilă (cade) vs. barcă (plutește); gaura în cocă |
| 04 | Provocarea încărcăturii | Capacitate, linia de plutire, reproiectare pentru record |
| 05 | Submarinul | Balast cu apă/aer (legătura cu buretele) |
| ★ | Test final | Bilet de ieșire (3 întrebări) + diplomă tipăribilă |

Progresul și insignele se salvează local în browser (`localStorage`).

## Fișiere

```
index.html      – pagina aplicației
styles.css      – stiluri și design
app.js          – logica experimentelor
favicon.svg     – iconița
.nojekyll       – spune GitHub Pages să servească fișierele ca atare
LICENSE         – licență MIT
```

## Cum o încarci pe GitHub Pages

1. Creează un cont pe [github.com](https://github.com) (dacă nu ai deja) și apasă **New repository**.
2. Dă-i un nume, de ex. `santierul-naval`, lasă-l **Public** și creează-l.
3. Apasă **Add file → Upload files** și trage înăuntru toate fișierele din acest folder (sau folosește Git din linia de comandă — vezi mai jos). Apoi **Commit changes**.
4. Mergi la **Settings → Pages**.
5. La *Build and deployment*, sursa **Deploy from a branch**, alege branch-ul `main` și folderul `/ (root)`, apoi **Save**.
6. Așteaptă ~1 minut. Adresa apare tot în **Settings → Pages**, de forma:
   `https://NUMELE-TĂU.github.io/santierul-naval/`

### Varianta din linia de comandă (opțional)

```bash
git init
git add .
git commit -m "Laboratorul de plutire al Evei"
git branch -M main
git remote add origin https://github.com/NUMELE-TĂU/santierul-naval.git
git push -u origin main
```
Apoi activează Pages din **Settings → Pages** ca la pasul 5 de mai sus.

## Cum o testezi local

Deschide pur și simplu `index.html` în browser (dublu-clic). Fonturile se încarcă de la Google Fonts, deci ai nevoie de internet la prima deschidere.

## Personalizare rapidă

- **Numele de pe diplomă** se schimbă direct în aplicație, la *Test final*.
- **Obiectele din Misiunea 1** sunt în lista `OBJECTS` din `app.js` (emoji, nume, densitate, explicație) — poți adăuga sau modifica ușor.
- **Culorile** sunt definite ca variabile CSS la începutul fișierului `styles.css` (`:root`).

---

Realizat ca material didactic complementar pentru tutoring pe Preply. Licență MIT — vezi `LICENSE`.
