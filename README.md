# Verkiezingssimulator België

Peilinggemiddelde → zetels per kieskring, voor alle Belgische parlementen:
Kamer en Senaat (tabblad Federaal), Vlaams, Waals, Brussels (per taalgroep), Federatie Wallonië-Brussel, Duitstalig en Europees Parlement.
De interface is beschikbaar in het Nederlands, Frans, Duits en Engels (keuze rechtsboven); per taal staan de eigen deelstaten eerst (Engels volgt de Nederlandse volgorde).

## Functies
- Peilingen invoeren per regio (Vlaanderen, Wallonië, Brussel, Duitstalige Gemeenschap)
- Peilingen toevoegen of wissen kan alleen een beheerder: knop ‘Beheer’ rechtsboven, aanmelden met het beheerderswachtwoord (in de code staat alleen de SHA-256 van `bevsim:`+wachtwoord, `ADMIN_HASH` in index.html). Gewone bezoekers zien het invulformulier niet. In de gedeelde versie op claude.ai zien de eigenaar en bijdragers met schrijfrecht het formulier zonder wachtwoord.
- Gewogen gemiddelde in 538-stijl: halfwaardetijd, steekproefgewicht, gewicht per peiler, correctie voor huiseffecten
- Swing van regio naar kieskring (proportioneel of uniform), D'Hondt met 5%-kiesdrempel
- Nauwkeurigheidsscore per peiler in 538-stijl: elke peiling uit de laatste 100 dagen voor 2019 en 2024 vergeleken met de uitslag, plus-minus t.o.v. de andere peilers, cijfer A+ tot D en een gewicht (0,5–1,5) dat automatisch in het gemiddelde meetelt
- Monte-Carlosimulatie met 80%-intervallen en coalitiekansen
- Senaat: 50 deelstaatsenatoren (D'Hondt op Vlaams Parlement, resp. Waals + Brussels FR) en 10 gecoöpteerden (grootste overschotten op de Kamerstemmen); de Duitstalige senator gaat naar de grootste partij in het DG-parlement. Geeft met de uitslag van 2024 exact de echte verdeling.
- Federatie Wallonië-Brussel: 75 leden van het Waals Parlement plus 19 Brusselse Franstaligen, verdeeld met D'Hondt op de zetels van elke fractie in de Franse taalgroep
- Uitslagen 2003–2024: Kamer per kieskring, de andere parlementen als totalen
- Elk tabblad heeft een eigen adres (#vlaams, #federaal-senaat, #europees-fr …), dus een link opent meteen het juiste parlement

## Installeren als app (PWA)
Open de GitHub Pages-pagina op je gsm en kies ‘Toevoegen aan beginscherm’ (iPhone: deelknop in Safari; Android: menu in Chrome). De app werkt daarna ook offline.
Updates gaan vanzelf: als er verbinding is, haalt de app altijd eerst de nieuwste bestanden op; de offline kopie wordt alleen gebruikt zonder netwerk.

## Bestanden
- `index.html` – interface
- `model.js` – basisdata 2024, ingebouwde peilingen en rekenmodel (geen DOM, ook bruikbaar in Node)
- `hist.js` – historische uitslagen 2003–2024
- `ratings.js` – peilingen vlak voor 2019 en 2024 en de nauwkeurigheidsscore per peiler
- `manifest.webmanifest`, `sw.js`, `icons/` – installatie als app en offline gebruik
- `i18n.js` – teksten in het Nederlands, Frans, Duits en Engels, en de volgorde van de tabbladen per taal
- `handleiding.html` – handleiding in het Nederlands, Frans, Duits en Engels (link rechtsboven in de app)

## Lokaal draaien
Open `index.html` via een lokale webserver, bijvoorbeeld `python3 -m http.server`.
Buiten claude.ai worden eigen peilingen bewaard in `localStorage`.

## Bronnen
FOD Binnenlandse Zaken (officiële uitslagen 2024), De Kamer (officiële uitslagen 2003–2019), Wikipedia (kieskringpagina's, regionale en Europese verkiezingen, peilingen sinds 2024). Peilingen vanaf november 2026: De Grote Peiling (Ipsos voor HLN, VTM, Le Soir, RTL), de flitspeiling van iVOX voor HLN en VTM, en Dedicated voor LN24, met de regionale cijfers van [filipvanlaenen.github.io](https://filipvanlaenen.github.io/belgian_polls/) en de berichtgeving in de pers. Als een peiling niet alle partijen publiceert, tellen de ontbrekende partijen niet mee in het gemiddelde; in de modus ‘Laatste peiling’ worden ze aangevuld met het gemiddelde.

## Bekende beperkingen
- Nauwkeurigheidsscore: Wikipedia heeft geen peilingen per peiler voor 2014, dus de score rust op 21 peilingen (2019 en 2024). Peilers met één peiling worden sterk naar het gemiddelde gekrompen; ULB/UAntwerpen peilde niet vlak voor een verkiezing en krijgt gewicht 0,9.
- Brussels Parlement, Franse taalgroep: het model geeft met de cijfers van 2024 MR 19 / PTB 16 in plaats van 20 / 15.
- Vóór 2014 zijn Brussel-Halle-Vilvoorde en Leuven samengenomen.
- Waals Parlement wordt per provincie berekend (benadering van de apparentering).
