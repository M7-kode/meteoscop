# MétéoScope

> **Will It Rain On My Parade?** Une application qui dit, pour une activité en plein air donnée, quel risque la météo fait peser sur elle : maintenir ou reporter.

![Python](https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Gradient%20Boosting-F7931E?logo=scikitlearn&logoColor=white)
![NASA](https://img.shields.io/badge/NASA%20Space%20Apps-2025-0B3D91?logo=nasa&logoColor=white)

Projet de l'équipe **KASTWO** pour le **NASA International Space Apps Challenge 2025**.

---

## Le problème

Planifier une activité en extérieur en ville est difficile : chaleur, froid, vent, humidité ou pluie peuvent gâcher un événement, mettre en danger le public ou faire perdre de l'argent. Une prévision générale ne dit pas si **votre** activité est menacée.

## La solution

MétéoScope évalue le risque **propre à chaque activité** :

- un **score de risque** clair (faible, modéré, élevé, critique) pour l'événement prévu ;
- une **recommandation** : maintenir ou reporter ;
- des indications adaptées au type d'activité.

Activités prises en charge : défilé, concert en plein air, mariage en extérieur, chantier, sport, agriculture. Chacune a ses facteurs critiques (pluie, vent, température, humidité, visibilité) et ses seuils.

## Comment ça marche

1. **Données météo** : [Open-Meteo](https://open-meteo.com/) pour les prévisions horaires locales, [NASA POWER](https://power.larc.nasa.gov/) pour les statistiques climatiques quotidiennes.
2. **Fenêtre de l'activité** : seules les heures de l'événement sont retenues.
3. **Facteurs critiques** : chaque activité pondère les conditions qui la concernent.
4. **Score d'impact** : un modèle de *Gradient Boosting* (scikit-learn) estime la probabilité de perturbation, combinée aux poids de l'activité.
5. **Apprentissage** : les retours des utilisateurs (activité annulée ou non) sont enregistrés et le modèle peut être réentraîné.

---

## Démarrage

```bash
git clone https://github.com/M7-kode/meteoscop.git
cd meteoscop
python -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install fastapi uvicorn requests pandas numpy scikit-learn
uvicorn main:app --reload
```

- Accueil : <http://localhost:8000>
- Tableau de bord urbain (carte Leaflet) : <http://localhost:8000/urban_dashboard>
- Documentation de l'API : <http://localhost:8000/docs>

Au premier lancement, trois fichiers CSV sont créés dans le dossier de lancement : activités, historique météo et retours d'impact.

## API

| Route | Rôle |
|---|---|
| `GET /check_activity` | Évaluer le risque météo d'une activité |
| `GET /check_multiple_activities` | Évaluer plusieurs activités d'un coup |
| `GET /list_activities` · `GET /activity_history` | Activités enregistrées et historique |
| `GET /submit_feedback` | Indiquer si l'activité a été perturbée |
| `GET /retrain_model` | Réentraîner le modèle avec les retours |
| `GET /download_activities` · `/download_weather` · `/download_reports` | Exporter les données en CSV |
| `GET /urban_dashboard` | Carte interactive |

Les paramètres de chaque route sont décrits dans `/docs`.

## Contenu du dépôt

| Fichier | Contenu |
|---|---|
| `main.py` | L'application FastAPI complète |
| `docu.pdf` | Présentation du projet |
| `Drawing Inferences.pptx` | Support de présentation |

## Équipe

Projet de l'équipe **KASTWO**, avec **Malick Aminou** · [@M7-kode](https://github.com/M7-kode)\
[LinkedIn](https://www.linkedin.com/in/malick-aminou-85a700343) · aminoumalickmich@gmail.com
