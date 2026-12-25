# MétéoScope

> **Will it rain on my parade?** Tu donnes une activité, un lieu, une date et des heures. MétéoScope rejoue ce moment dans chaque année enregistrée par la NASA depuis 2001, et compte les fois où ça tourne mal.

Projet né dans l'équipe **KASTWO** au **NASA International Space Apps Challenge 2025**. La version du hackathon est gardée telle quelle dans [`hackathon-2025/`](hackathon-2025/).

**En ligne : https://meteoscop.pages.dev**

## Lancer

```sh
npm start        # http://localhost:8080
npm test         # 36 tests
npm run build    # prépare dist/, prêt à publier
npm run deploy   # publie sur Cloudflare Pages
```

Node 22 ou plus récent, aucune dépendance, aucune clé, aucun serveur : le navigateur parle directement à la NASA.

## Ce que ça fait

Trois questions (quoi, où, quand), une réponse en une phrase, puis des détails à ouvrir si on veut.

- **Rejouer** : 15 jours autour de la date, dans environ 25 années, soit près de 375 vrais jours. Une scène animée montre chacun avec sa pluie, son vent et son soleil.
- **Compter** : « ton défilé est gâché 1 fois sur 12 », avec une fourchette d'incertitude.
- **Prévoir** : à moins de 15 jours, 122 futurs calculés par trois centres météo.
- **Décaler** : le risque pour chaque heure du jour et pour chaque date de l'année.
- **Voir de l'espace** : la vraie photo satellite NASA du jour rejoué, au-dessus de la ville.
- **Comparer** : le même événement dans quatre villes au plus, sans trancher quand l'écart peut venir du hasard.
- **L'harmattan** : la brume sèche de novembre à mars, tirée des aérosols de la NASA et réglée sur la visibilité des aéroports.
- **Le carnet de vérité** : garde un événement, dis après coup s'il a été gâché, et vois si MétéoScope avait raison. Tout reste dans le navigateur.
- **L'affiche** : une image 1080 × 1920 avec la scène et le verdict, prête pour un statut.
- **Depuis ta naissance** : ce que les nuits ont gagné à cette date, d'après la NASA depuis 1981.
- **Décider** : la règle coût-perte dit si la bâche vaut son prix.
- **Emporter** : lien de partage et export CSV avec sources et unités.

## Les données

| Source | Usage |
|---|---|
| [NASA POWER](https://power.larc.nasa.gov/), API horaire (MERRA-2, GEOS-IT, CERES) | température, humidité, vent, pluie, soleil et aérosols, heure par heure |
| [NASA Worldview Snapshots](https://wvs.earthdata.nasa.gov/) (GIBS : Terra, Aqua, Suomi NPP, NOAA-20) | photos satellite du jour rejoué |
| NASA POWER, valeurs quotidiennes depuis 1981 | évolution des nuits et des après-midi |
| NASA GPM IMERG, stockage public `nasa-power` | témoin indépendant pour la pluie |
| [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/) | relevés horaires de 9 aéroports, pour corriger la NASA |
| NOAA GHCN-Daily | pluviomètre de Cotonou et thermomètres de six villes du Bénin, témoins indépendants |
| [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) | prévisions d'ensemble ECMWF, NOAA et DWD, et recherche de villes |

L'API gratuite d'Open-Meteo est réservée à un usage non commercial.

## Pourquoi corriger la NASA

Une maille d'environ 50 km étale les averses tropicales. À Cotonou, par tranches de 3 heures, la NASA brute voit de la pluie 29 % du temps, l'aéroport 5,8 %. MétéoScope applique une correction par quantiles, calculée sur 2010-2017 puis **testée sur 2018-2025** :

| Écart moyen, en points | NASA brute | Corrigée |
|---|---|---|
| Cotonou | 23,1 | 2,8 |
| Lomé | 18,1 | 2,4 |
| Accra | 20,6 | 2,2 |
| Lagos | 23,8 | 5,1 |
| Abidjan | 22,5 | 6,8 |
| Niamey | 6,7 | 3,0 |
| Ouagadougou | 11,3 | 3,8 |
| Dakar | 8,6 | 1,1 |
| Paris | 8,0 | 6,7 |

Loin de ces aéroports, l'application le dit et le résultat n'est qu'une indication.

Refaire la correction : `tools/fetch-stations.sh` pour la NASA, les CSV d'aéroports dans `metar/`, puis `node tools/calibrate.mjs <dossier>`.

## Les limites viennent d'où

De règles publiées quand il y en a : WBGT à 32 °C (FIFA), 28 °C (World Athletics, ACGIH, même méthode que l'ISO 7243), indice de chaleur du National Weather Service, 85 % d'humidité pour peindre (ISO 8502-4), échelle de Beaufort, limites de grue et de drone. Les autres, surtout la pluie, sont des repères de l'équipe, signalés comme tels et réglables. Tout est dans `src/activities.js`.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `src/nasa.js` | charge la NASA et découpe les fenêtres |
| `src/calibration.js` | corrige pluie, chaleur, humidité et vent |
| `src/heat.js` | WBGT de Liljegren, indice de chaleur, hauteur du soleil |
| `src/risk.js` | mesures, verdict, incertitude, règle coût-perte |
| `src/ensemble.js` | les 122 futurs |
| `src/space.js` | la photo satellite du jour |
| `src/duel.js` | la comparaison de villes |
| `src/climate.js` | la tendance depuis 1981 |
| `src/haze.js` | la brume sèche |
| `src/notebook.js`, `src/notebook-ui.js` | le carnet de vérité |
| `src/poster.js` | l'affiche |
| `src/extras.js` | l'affichage de ces trois parties |
| `src/scene.js` | la scène dessinée, 8 décors |
| `src/app.js` | l'écran |

## Le réchauffement, vérifié

`tools/check-climate.mjs` compare la NASA aux thermomètres de six villes du Bénin. En juin et en août depuis 1981, les nuits montent partout, nettement 11 fois sur 12. Depuis 1995, ce n'est net que 5 fois sur 12, contre 9 pour la NASA. En novembre et en janvier, les deux se contredisent souvent. La page le dit.

## La brume sèche, vérifiée

Part des jours, de novembre à mars, où l'on voit à 5 km ou moins, sur 2018-2025, jamais vues par le réglage :

| | Aéroport | MétéoScope |
|---|---|---|
| Cotonou | 14,8 % | 14,5 % |
| Lomé | 5,6 % | 8,7 % |
| Niamey | 23,8 % | 24,6 % |
| Ouagadougou | 14,4 % | 13,9 % |

Dakar a raté ce test et n'est pas réglé. Un réglage emprunté au voisin se trompe du simple au double : à plus de 80 km de ces aéroports, la brume n'est pas calculée, et la page le dit. Refaire : `node tools/calibrate-haze.mjs <dossier> --write`, après `calibrate.mjs`.

## Ce que ça ne sait pas faire

Une averse très locale, un coup de vent d'orage, une rue plus chaude que l'aéroport. Les rafales passées sont estimées à partir du vent moyen. MétéoScope ne remplace pas les alertes de [Météo Bénin](https://www.meteobenin.bj/). La NASA n'a pas validé cette application.

## Équipe

Idée et prototype : équipe **KASTWO**, Space Apps 2025. Version 2 : **Malick Aminou** ([@M7-kode](https://github.com/M7-kode)). Polices Bagel Fat One et Rethink Sans, licence OFL.
