<img src="assets/icon.svg" width="64" height="64" alt="">

# Preuve

L’atelier de preuves d’unkernelOS, extrait en application autonome. Même éditeur, arbres de déduction, récits français, vocabulaire modifiable et exemples. Le vrai vérificateur Poule s’exécute directement sur la machine, sans VM.

## Lancer depuis les sources

Prérequis : Bun, OCaml ≥ 5, dune ≥ 3.10, menhir et menhirLib.
Sur macOS avec Homebrew : `brew install bun ocaml dune menhir`.
Sous Linux (Debian/Ubuntu), installer les outils système : `sudo apt install build-essential opam unzip xdg-utils`. Installer [Bun](https://bun.sh/docs/installation), puis créer un environnement OCaml :

```sh
opam init
opam switch create preuve 5.3.0
opam install dune menhir
eval $(opam env --switch=preuve)
```

Sous Windows natif, installer Bun et [opam ≥ 2.2](https://ocaml.org/docs/ocaml-on-windows), puis dans PowerShell :

```powershell
opam init
opam switch create preuve 5.3.0
opam install --switch=preuve dune menhir
bun install
opam exec --switch=preuve -- bun run poule:build
bun run build
bun start
```

`opam exec` configure les chemins du compilateur et de ses bibliothèques sans syntaxe shell Unix. WSL2 peut aussi utiliser directement les instructions Linux.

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

Le dossier `release/preuve-<plateforme>-<architecture>/` et son archive `.tar.gz` contiennent Bun, Poule et l’interface compilée. Chaque paquet est construit sur son OS cible ; le packaging ne fait pas de compilation croisée.

| Système | Lancement du paquet extrait |
| --- | --- |
| macOS | Double-cliquer sur `Preuve.command` |
| Linux | `./preuve.sh` (ou `sh preuve.sh` si les permissions ont été perdues) |
| Windows | Double-cliquer sur `Preuve.cmd` |

Le navigateur s’ouvre après le démarrage du serveur, en respectant `PORT`. Sous Linux, `xdg-open` (paquet `xdg-utils`) ouvre le navigateur ; si indisponible, l’URL reste affichée dans le terminal. Sous Windows, le paquet contient `bun.exe` et `bin/poule.exe`, et son lanceur prend en charge les chemins avec espaces et les changements de lecteur. `tar` doit être disponible pour créer l’archive (inclus dans les Windows 10/11 récents).

Pour construire un paquet Windows depuis PowerShell :

```powershell
opam exec --switch=preuve -- bun run package
opam exec --switch=preuve -- bun test
bun scripts/smoke-package.ts
```

Le terminal reste ouvert pendant l’utilisation. Les paquets macOS ne sont pas signés/notariés. Les binaires Linux nécessitent une distribution compatible avec les bibliothèques système de la machine de compilation ; ce ne sont pas des binaires universels glibc/musl. Le support Windows natif est préparé et testé au niveau des noms, chemins et lanceurs, mais n’a pas été exécuté sur Windows ici. Une chaîne OCaml MinGW peut nécessiter ses DLL runtime à côté de `bin/poule.exe` ; valider le paquet sur une machine Windows sans outils de compilation avant diffusion.

### Construire et tester Linux depuis Docker

```sh
docker build -f Dockerfile.linux --output type=local,dest=release .
# Pour un paquet x64 depuis une machine ARM :
docker build --platform linux/amd64 -f Dockerfile.linux --output type=local,dest=release .
```

Cette recette compile sur Debian 13, vérifie TypeScript, exécute les tests et démarre le serveur du paquet pour vérifier l’interface et une vraie preuve via HTTP. Les paquets produits ciblent Debian 13 ou un environnement glibc compatible. L’ouverture graphique du navigateur nécessite une session desktop et n’est pas testée dans le conteneur.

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
