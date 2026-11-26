<img src="assets/icon.svg" width="64" height="64" alt="">

# Preuve

L’atelier de preuves d’unkernelOS, extrait en application autonome. Même éditeur, arbres de déduction, récits français, vocabulaire modifiable et exemples. Le vrai vérificateur Poule s’exécute directement sur la machine, sans VM.

## Lancer depuis les sources

Prérequis : Bun, OCaml ≥ 5, dune ≥ 3.10, menhir et menhirLib.
Sur macOS avec Homebrew : `brew install bun ocaml dune menhir`.
Avec opam : `opam install dune menhir` puis `eval $(opam env)`.

```sh
bun install
bun run poule:build
bun run build
bun start
```

Ouvrir http://127.0.0.1:4317. Arrêter avec Ctrl+C. `PORT` permet de changer le port ; `POULE_BIN` permet d’utiliser un autre exécutable Poule compatible avec `--trace`.

## Paquet autonome

```sh
bun run package
```

Le dossier `release/preuve-<plateforme>-<architecture>/` contient Bun, Poule et l’interface compilée. Il peut être déplacé et utilisé sans installer Bun ni OCaml sur une machine compatible. Sur macOS, double-cliquer sur `Preuve.command`. Sous Linux, exécuter `./Preuve.command`. Le terminal reste ouvert pendant l’utilisation. Le paquet est local et non signé/notarié ; ce n’est pas un installateur macOS `.app`. Un build doit être réalisé sur chaque plateforme cible.

## Fichiers et données

Le brouillon est sauvegardé dans le stockage local du navigateur. **Sauver** télécharge un fichier `.poule`, **Ouvrir** recharge un fichier. Les preuves sont envoyées uniquement au serveur local, écrites dans un dossier temporaire puis effacées. Le serveur écoute sur 127.0.0.1 et limite les vérifications à 20 secondes.

## Vérification

```sh
bun run typecheck
bun run poule:build
bun test
bun scripts/smoke-package.ts # après bun run package
```

## Origine

Interface et logique extraites de `TheSamLePirate/unkernelos` (modules Preuves, novembre 2026). Le sous-ensemble OCaml dans `vendor/microml` provient de [coucou747/microML](https://github.com/coucou747/microML), commit `25d39a3de26a52afb7c92d5f6a7f9b945dcb76de` : bibliothèques `lib`, `poulelib` et entrée `bin/poule.ml`. Les fichiers OCaml sont conservés avec leur contenu d’origine, sauf le fichier dune de l’exécutable qui ne construit que Poule.

Documentation d’exécution consultée : [Bun.serve](https://bun.sh/docs/runtime/http/server), [Bun.spawn](https://bun.sh/docs/runtime/child-process).
