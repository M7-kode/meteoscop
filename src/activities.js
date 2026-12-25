// Ce que chaque activité supporte. Chaque limite dit d'où elle vient : une norme ou une règle publiée (src), ou un repère de l'équipe KASTWO, à ajuster (src: 'kastwo').
// Le vent s'entend en moyenne sur l'heure, sauf quand la règle parle de rafales, la pluie en mm cumulés pendant l'activité.
export const SOURCES = {
  beaufort5: { short: 'Beaufort 5', title: 'Échelle de Beaufort, force 5 (bonne brise, dès 8 m/s de vent moyen) : les petits arbres se balancent. Nappes, voiles et décors s’envolent.', url: 'https://www.weather.gov/mfl/beaufort' },
  beaufort6: { short: 'Beaufort 6', title: 'Échelle de Beaufort, force 6 (vent frais, dès 10,8 m/s de vent moyen) : les parapluies deviennent difficiles à tenir.', url: 'https://www.weather.gov/mfl/beaufort' },
  kastwo: { short: 'repère de l’équipe', title: 'Repère de l’équipe KASTWO, 2025. Ce n’est pas une norme : ajuste-le.', url: '' },
  fifa: { short: 'FIFA', title: 'FIFA : pauses fraîcheur obligatoires à partir de 32 °C de WBGT. Des chercheurs et le syndicat FIFPRO demandent 28 °C.', url: 'https://www.physoc.org/news_article/call-for-fifa-to-update-its-current-heat-safety-measures-to-protect-health-of-players-at-the-mens-2026-world-cup/' },
  athletics: { short: 'World Athletics', title: 'World Athletics : drapeau noir, risque extrême, au-dessus de 28 °C de WBGT. Valeur citée par Frontiers in Sports and Active Living, 2019.', url: 'https://www.frontiersin.org/articles/10.3389/fspor.2019.00058' },
  acgih: { short: 'ACGIH', title: 'ACGIH, valeur limite pour un travail modéré continu, personnes acclimatées : 28 °C de WBGT. Même méthode que la norme ISO 7243.', url: 'https://www.dir.ca.gov/dosh/doshreg/Heat-illness-prevention-indoors/heat-tlv.pdf' },
  nws: { short: 'NWS', title: 'National Weather Service (États-Unis), indice de chaleur : « danger » à partir de 103 °F, soit 39,4 °C.', url: 'https://www.weather.gov/safety/heat-index' },
  nws90: { short: 'NWS', title: 'National Weather Service (États-Unis), indice de chaleur : « extrême prudence » à partir de 90 °F, soit 32,2 °C.', url: 'https://www.weather.gov/safety/heat-index' },
  istructe: { short: 'IStructE', title: 'IStructE : certaines structures démontables sont calculées pour 18 m/s seulement, d’autres pour 25. Demande la valeur à ton loueur.', url: 'https://istructe.org/resources/guidance/procurement-and-use-of-demountable-structures' },
  crane: { short: 'CPA', title: 'Construction Plant-hire Association : une grue à tour s’arrête en général à 20 m/s (72 km/h), et le Royaume-Uni conseille 16,5 m/s.', url: 'https://cpa.uk.net/downloads/175/CPA-TCIG-TIN-020-Issue-D-140819.PDF' },
  iso8502: { short: 'ISO 8502-4', title: 'ISO 8502-4 : à partir de 85 % d’humidité, peindre devient critique, car le support approche du point de rosée.', url: 'https://cdn.standards.iteh.ai/samples/15718/cd49173442e64b538396bf8f7cf74919/ISO-8502-4-1993.pdf' },
  dji: { short: 'DJI', title: 'DJI Mavic 3 : résistance au vent de 12 m/s au maximum. Vérifie la fiche de ton appareil.', url: 'https://www.dji.com/mavic-3-pro/specs' },
  icao: { short: 'OACI', title: 'Règle des bulletins d’aéroport (METAR) : la brume sèche est signalée quand on voit à 5 km ou moins. Pour un drone, vérifie aussi les règles de ton pays.', url: 'https://www.aviation.govt.nz/assets/licensing-and-certification/meteorology/aerodrome-weather-codes.pdf' },
  mine: { short: 'repère de MétéoScope', title: 'Simple repère : à 3 km, l’air est nettement laiteux et les photos perdent leurs couleurs. Ajuste-le.', url: '' },
  phyto: { short: 'arrêté français', title: 'Arrêté français du 4 mai 2017 : pas de pulvérisation au-dessus de 3 Beaufort, soit 19 km/h de vent moyen. Repère utile, sans valeur légale au Bénin.', url: 'https://aida.ineris.fr/reglementation/arrete-040517-relatif-a-mise-marche-a-lutilisation-produits-phytopharmaceutiques' },
};
// clé : [nom, unité, sens, pas, min, max, décimales, phrase]
export const FACTORS = {
  rain: { name: 'Pluie', unit: 'mm', op: '>=', step: 0.5, min: 0.5, max: 30, dec: 1, why: 'la pluie' },
  gust: { name: 'Rafales', unit: 'm/s', op: '>=', step: 0.5, min: 3, max: 30, dec: 1, why: 'le vent' },
  wind: { name: 'Vent moyen', unit: 'm/s', op: '>=', step: 0.1, min: 2, max: 20, dec: 1, why: 'le vent' },
  wbgt: { name: 'Stress thermique', unit: '°C WBGT', op: '>=', step: 0.5, min: 18, max: 36, dec: 1, why: 'le stress thermique' },
  heat: { name: 'Chaleur ressentie', unit: '°C', op: '>=', step: 0.5, min: 24, max: 54, dec: 1, why: 'la chaleur' },
  cold: { name: 'Froid', unit: '°C', op: '<=', step: 0.5, min: -20, max: 22, dec: 1, why: 'le froid' },
  humid: { name: 'Humidité', unit: '%', op: '>=', step: 1, min: 50, max: 100, dec: 0, why: 'l’humidité' },
  vis: { name: 'Brume sèche', unit: 'km', op: '<=', step: 0.5, min: 1, max: 8, dec: 1, why: 'la brume sèche' },
};
const L = (key, value, src = 'kastwo') => ({ key, value, src });
export const ACTIVITIES = {
  parade: { name: 'un défilé', own: 'ton défilé', scene: 'parade', hours: [16, 19], limits: [L('rain', 2), L('heat', 39.4, 'nws'), L('wind', 10.8, 'beaufort6'), L('cold', 5)] },
  concert: { name: 'un concert', own: 'ton concert', scene: 'concert', hours: [19, 23], limits: [L('rain', 1), L('gust', 18, 'istructe'), L('heat', 39.4, 'nws'), L('cold', 10)] },
  wedding: { name: 'un mariage', own: 'ton mariage', scene: 'wedding', hours: [15, 20], limits: [L('rain', 0.5), L('heat', 39.4, 'nws'), L('wind', 8, 'beaufort5'), L('cold', 15), L('vis', 3, 'mine')] },
  football: { name: 'un match de foot', own: 'ton match', scene: 'football', hours: [16, 18], limits: [L('wbgt', 32, 'fifa'), L('rain', 8), L('wind', 10.8, 'beaufort6')] },
  marathon: { name: 'une course à pied', own: 'ta course', scene: 'run', hours: [6, 10], limits: [L('wbgt', 28, 'athletics'), L('rain', 3), L('cold', 5)] },
  market: { name: 'un marché', own: 'ton marché', scene: 'market', hours: [8, 17], limits: [L('rain', 3), L('wind', 10.8, 'beaufort6'), L('heat', 39.4, 'nws')] },
  terrace: { name: 'une terrasse', own: 'ta terrasse', scene: 'market', hours: [18, 23], limits: [L('rain', 1), L('wind', 8, 'beaufort5'), L('heat', 39.4, 'nws'), L('cold', 12)] },
  works: { name: 'un chantier', own: 'ton chantier', scene: 'works', hours: [8, 17], limits: [L('wbgt', 28, 'acgih'), L('gust', 20, 'crane'), L('rain', 5)] },
  painting: { name: 'une façade à peindre', own: 'ta façade', scene: 'works', hours: [9, 16], limits: [L('humid', 85, 'iso8502'), L('rain', 0.5), L('cold', 10)] },
  field: { name: 'un champ à traiter', own: 'ton traitement', scene: 'field', hours: [7, 10], limits: [L('wind', 5.3, 'phyto'), L('rain', 0.5), L('wbgt', 28, 'acgih')] },
  drone: { name: 'un vol de drone', own: 'ton vol', scene: 'field', hours: [9, 11], limits: [L('gust', 12, 'dji'), L('rain', 0.5), L('vis', 5, 'icao')] },
  delivery: { name: 'des livraisons à moto', own: 'tes livraisons', scene: 'run', hours: [9, 18], limits: [L('rain', 10), L('wind', 10.8, 'beaufort6'), L('wbgt', 28, 'acgih')] },
  shooting: { name: 'un tournage', own: 'ton tournage', scene: 'concert', hours: [8, 12], limits: [L('rain', 0.5), L('wind', 8, 'beaufort5'), L('heat', 39.4, 'nws'), L('vis', 5, 'icao')] },
  outing: { name: 'une sortie dehors', own: 'ta sortie', scene: 'parade', hours: [10, 17], limits: [L('rain', 1), L('heat', 32.2, 'nws90'), L('wind', 10.8, 'beaufort6')] },
};
