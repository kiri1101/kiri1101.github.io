---
slug: kurla
title: "Kurla"
year: 2026
discipline: "Open source"
category: "Open source · Rust"
summary: "Un scanner en ligne de commande, écrit en Rust, qui trouve le contenu caché aux humains mais lu par les agents de code IA : Unicode invisible, balisage masqué, texte SVG invisible, métadonnées d'images et charges encodées. Il fonctionne hors ligne et n'exécute jamais ce qu'il lit."
role: "Conception & développement"
timeline: "nov. — déc. 2026"
team: "Projet open source, écrit par des agents IA sous ma revue"
platforms: "Rust, GitHub Actions, cargo-fuzz, cargo-mutants, SARIF"
order: 13
featured: false
accent:
  from: "#120c0b"
  to: "#5b2d22"
cover:
  src: /projects/kurla/cover.avif
  width: 1600
  height: 1200
  alt: "Un terminal lance kurla scan sur ses propres fichiers de test : des instructions cachées dans du texte SVG et dans des caractères Unicode de balise sont signalées comme critiques, et l'exécution se termine avec le code de sortie 1."
stats:
  - value: "8"
    label: "Familles de contenu caché qu'il recherche"
  - value: "961"
    label: "Tests automatisés sur la branche principale publique"
  - value: "10"
    label: "Cibles de fuzzing sur ses analyseurs"
sections:
  - image:
      src: /projects/kurla/section-1.avif
      width: 1600
      height: 1000
      alt: "Le même scanner lancé sur des fichiers inoffensifs, une famille d'emoji, le drapeau anglais, du hindi, du persan, de l'hébreu et un trait d'union conditionnel allemand : aucun signalement, code de sortie 0."
    lead: "Le vrai texte reste propre."
    caption: "Les séquences d'emoji, les liants du hindi et du persan, la marque de direction de l'hébreu et le trait d'union conditionnel allemand utilisent les mêmes caractères invisibles qu'une attaque. Des tests de Kurla exigent qu'ils restent propres."
architecture:
  - label: "Détecteurs"
    description: "Unicode, balisage, SVG, métadonnées d'images, charges encodées, texte adressé à l'IA et fichiers d'instructions d'agents"
  - label: "Lecteurs"
    description: "Des analyseurs propres à Kurla pour PNG, JPEG, GIF, WebP et AVIF ; le SVG est lu comme du XML brut, sans DTD ni entités"
  - label: "Verdict"
    description: "Sortie 0, 1 ou 2 ; un fichier trop gros, mal formé ou illisible rend l'exécution incomplète, jamais silencieuse"
  - label: "Revues"
    description: "Un signalement revu ne compte que si la même entrée existe déjà sur la branche de base"
keyDecision: "Une modification ne peut pas excuser ses propres signalements. Une revue inscrite dans le fichier de décisions ne compte que si la branche de base la contient déjà : une pull request qui ajoute du texte caché et sa propre exemption échoue quand même."
links:
  - label: "github.com/kurlahq/kurla"
    url: "https://github.com/kurlahq/kurla"
---
## Le problème

Un agent de code lit chaque caractère d'un fichier, y compris ceux qu'une personne ne voit jamais. Une instruction peut se cacher dans des caractères de largeur nulle, dans des caractères Unicode de balise, dans un commentaire HTML d'un README, dans du texte blanc sur fond blanc d'un SVG ou dans les métadonnées d'un PNG. L'agent la lit, le relecteur non.

En examinant les outils existants, j'ai trouvé beaucoup de scanners d'Unicode caché, mais presque rien pour le texte caché dans les images et les fichiers SVG. Je voulais aussi un outil auquel je puisse confier des fichiers hostiles : un outil qui n'exécute, n'affiche et ne suit jamais ce qu'il trouve.

## La solution

Kurla est un outil en ligne de commande écrit en Rust. Il analyse tout ce qui se trouve sous un chemin, hors ligne, et rapporte chaque signalement avec une règle, une gravité, la position et une empreinte. Il lit les formats d'image avec ses propres analyseurs et lit le SVG comme du XML brut, sans charger de DTD ni développer d'entité. Un fichier trop gros, mal formé ou illisible rend l'exécution incomplète au lieu de disparaître du rapport.

Le plus difficile, ce sont les fausses alertes. Les caractères invisibles qui servent à cacher du texte servent aussi à former une famille d'emoji, à composer des mots en hindi et en persan et à couper les mots en allemand. Les tests contiennent donc les deux sortes de fichiers. Les analyseurs ont 10 cibles de fuzzing, et des tests de mutation tournent dans la CI : un mutant survivant fait échouer la tâche, sauf s'il figure dans une liste avec une raison écrite expliquant pourquoi aucun test ne peut le distinguer.

La chaîne d'approvisionnement reçoit le même soin. Chaque dépendance est figée, copiée dans le dépôt et publiée depuis au moins 14 jours avant d'être adoptée, les builds tournent avec `--locked --offline`, et les GitHub Actions sont figées par commit.

## Le résultat

Kurla est public sous licence Apache-2.0, en préversion. Il compte 961 tests automatisés sur sa branche principale et produit ses rapports en texte, en JSON ou en SARIF. Son README dit clairement ce qui n'est pas encore fait : aucune version publiée, les PDF et le texte dessiné dans les images ne sont pas analysés, et ses taux de détection n'ont pas encore été mesurés. Une série de corrections de sécurité est en cours dans agent-sandbox, le kit présenté dans l'étude de cas précédente.
