# Cockpit

Un cockpit personnel pour le téléphone : trois choses par jour, les biens loués, les loyers, les taxes, les projets, les papiers, l'argent, les anniversaires, la voiture, les compteurs.

L'appli publiée est vide. Ce qu'on y met reste dans l'appareil : pas de compte, pas de serveur, et elle s'interdit elle-même d'envoyer quoi que ce soit (`connect-src 'none'` tout en haut de la page). Une fois ouverte, elle marche sans internet.

**Ce dépôt est public. Aucun nom, aucun montant, aucun papier, aucun fichier de données n'y entre jamais.**

## L'accueil, en deux règles

1. Trois choses par jour, les plus pressées d'abord (`Vie.presse`). Ce qui tombe aujourd'hui et le critique passent toujours. Le reste attend derrière « Tout voir » : rien ne disparaît.
2. Une question par jour donne une date à ce qui n'en a pas, ou l'efface.

## Reprendre le travail

| Branche | Contenu |
|---|---|
| `main` | les morceaux de l'appli, à modifier |
| `gh-pages` | l'appli assemblée, celle qui est en ligne |

1. Modifier les morceaux sur `main`, puis la ligne `VERSION` de `construire.py`.
2. `node essais/calculs.js` vérifie les calculs.
3. `python3 construire.py` écrit l'appli dans `appli/`. Python et Node suffisent, rien à installer.
4. Copier `appli/*` sur `gh-pages` et pousser. L'appli installée se met à jour toute seule et propose « Voir ».

Avant de publier, lister dans `noms.txt` (ignoré par git) les mots qui ne doivent pas sortir : l'assemblage s'arrête s'il en trouve un.

## Les morceaux

| Fichier | Rôle |
|---|---|
| `calculs.js` | loyers, retards, impôt, taxes, papiers, lecture d'une phrase. Aucun affichage, donc testable seul |
| `local.js` | rangement dans l'appareil (IndexedDB), copie de secours, chargement d'un fichier |
| `facades.js` | petits dessins des biens |
| `parts/` | les pages et les feuilles de saisie, assemblées dans l'ordre des noms |
| `style.css`, `index.modele.html` | l'apparence, le squelette de la page |
| `agenda.modele.html` | la page qui ajoute une date au Calendrier, ouverte dans Safari : une appli posée sur l'écran d'accueil n'en a pas le droit. La date voyage derrière le « # » de l'adresse, que le navigateur n'envoie jamais |
| `polices/` | Figtree pour l'écran, Barlow pour les PDF, licence SIL Open Font |
| `essais/calculs.js` | essais des calculs, avec des biens inventés |

## Les données

Une ligne par chose, rangée sous `collection/identifiant`.

| Collection | Champs principaux |
|---|---|
| `biens` | `nom`, `loyers` (depuis, montant), `part` et `retenue` en %, `jour`, `rythme` (3 ou 12, absent = au mois), `terme` (`debut` = premier mois couvert, `du` = jour du paiement), `bailDebut`, `bailFin`, `caution`, `usage` |
| `mouvements` | `type` (entree, depense), `cat`, `bien`, `montant`, `date`, `mois` et `nb` (premier mois payé, nombre de mois) |
| `echeances` | `type`, `cat`, `bien`, `montant`, `date`, `freq` en mois |
| `taches` | `titre`, `date`, `projet`, `bien`, `crit` (0, 1, 2), `freq` en mois ou en jours si négatif, `cree` (le jour où elle a été notée), `fait` |
| `projets` | `nom`, `but`, `etat`, `domaine`, `icone`, `cible`, `mis`, `parMois`, `jour` et `retour`, `budget`, `valises` (t, ok), `modele` |
| `papiers` | `nom`, `bien`, `fin`, `fichier` ; `projet` pour un billet, `voiture` pour un papier de la voiture, `salle` et `prise` pour une photo d'état des lieux. **Un fichier par ligne** : au démarrage, un fichier qu'aucune ligne ne cite est effacé |
| `fetes` | `nom`, `jour` (MM-JJ), `annee`, `avant` en jours, `idees` (une par ligne), `offerts` (an, quoi), `pret` et `vu` (la date pour laquelle c'est réglé) |
| `voitures` | `nom`, `pays`, `km`, `kmLe`, `ct`, `assurance`, `revision`, `assureur`, `assistance`, `entretien` |
| `compteurs` | `nom`, `genre` (elec, gaz, eau), `lieu`, `prix`, `abo`, `tous` (mois entre deux relevés), `releves` (d, v) |
| `boite` | les cartes à valider : rien n'est rangé sans un oui |
| `mots` | les commentaires posés sur une tuile : `cle`, `texte`, `le`, `lu` (vide tant que rien ne l'a traité) |
| `suivis` | une tuile remise à plus tard ou confiée : `cle`, `jusque`, `qui`, `fois` |

La clé d'une tuile dit de quoi elle parle : `t:` tâche, `e:` échéance, `i:` impôt, `x:` taxe, `p:` papier, `l:` loyer, `f:` anniversaire, `v:` date de la voiture, `c:` compteur, `n:` anniversaire d'un bail, `a:` et `b:` papier ou bail qui se termine.

Une nouvelle collection se déclare à deux endroits : `COL` dans `parts/01-base.js`, et `bon` dans `demarrer()` (`parts/09-boutons.js`), qui dit quel champ la rend valable.

La copie de secours est un fichier JSON : `{cockpit: 3, date, lignes, fichiers}`. Un fichier de mise à jour ajoute `id`, `mot` et `bases` (les lignes des fichiers précédents) : l'appli compare et n'apporte que la différence, sans toucher à ce qui a été changé, validé ou supprimé à la main.

## La suite prévue

La même appli sur un Mac, avec un modèle ouvert qui tourne sur place, sans internet. Il lit les commentaires dont `lu` est vide, propose des cartes dans `boite`, et ne change rien lui-même.

## À revoir chaque année

Les règles fiscales de `calculs.js` sont celles de fin 2026. L'appli le rappelle chaque mois de janvier.
