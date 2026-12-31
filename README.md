# Église CEMA — Site Officiel

Site web immersif et photoréaliste de l’**Église CEMA** (100 % statique, ultra-léger, zéro dépendance externe, compatible GitHub Pages et Vercel).

## Expérience d’entrée au défilement
En défilant de haut en bas, le visiteur vit l’entrée complète dans le sanctuaire :
1. **Marche vers l’église** : un groupe de fidèles avance sur le parvis vers les grandes portes ouvertes de l’Église CEMA.
2. **Entrée & bancs** : passage par les portes dans la nef baignée de lumière dorée pendant que les fidèles s’installent et s’asseyent dans les bancs.
3. **La chaire** : travelling central dévoilant l’assemblée assise, la chaire sculptée avec la Bible ouverte et la croix illuminée.
4. **« Bienvenue à l'église CEMA »** : apparition de la page d’accueil dans le sanctuaire, suivie du compte à rebours du prochain culte, des **affiches officielles téléchargeables en PNG**, des programmes hebdomadaires, des ministères, des notes de prédication et du formulaire d’intention de prière.

## Personnaliser les contenus
Toutes les informations (horaires, adresse, numéro WhatsApp, affiches, prédications) sont centralisées dans `js/cema-data.js`.

## Lancer en local
Double-cliquez sur `Lancer-Eglise-CEMA.bat` ou exécutez :
```bash
node server.js
```
Puis ouvrez `http://127.0.0.1:4200`.
