---
slug: agent-sandbox
title: "agent-sandbox"
year: 2026
discipline: "Open source"
category: "Open source · Docker"
summary: "Un kit Docker pour faire travailler un agent de code comme Claude Code sans accès à ma machine, à mon réseau ni à mes secrets : il ne joint que les noms d'hôte autorisés, et son travail revient sous forme de patchs que je relis."
role: "Conception & développement"
timeline: "nov. — déc. 2026"
team: "Projet open source personnel"
platforms: "Docker, Docker Compose, Squid, Bash, PowerShell, Claude Code"
order: 12
featured: false
accent:
  from: "#0c1016"
  to: "#3b4a5c"
cover:
  src: /projects/agent-sandbox/cover.avif
  width: 1600
  height: 1200
  alt: "Deux terminaux : la vérification du bac à sable qui passe tous ses tests, et le journal du proxy qui refuse les hôtes non autorisés tout en laissant passer l'API de l'agent."
stats:
  - value: "3 s"
    label: "Durée de vie DNS qui a cassé le pare-feu par IP"
  - value: "1"
    label: "Seule sortie du conteneur de l'agent : le proxy"
  - value: "2"
    label: "De mes projets dont l'agent travaille dedans"
sections:
  - image:
      src: /projects/agent-sandbox/section-1.avif
      width: 1600
      height: 1000
      alt: "La même vérification lancée dans un conteneur avec un accès normal à Internet, en échec sur la route par défaut et les connexions directes."
    lead: "Une vérification qui sait échouer."
    caption: "Le même script, lancé là où l'agent n'est pas isolé, échoue et sort en erreur. Il tourne à chaque démarrage."
architecture:
  - label: "Réseau"
    description: "L'agent est sur un réseau Docker interne sans route vers l'extérieur, sans capacités et sans root"
  - label: "Proxy"
    description: "Squid n'autorise CONNECT que sur le port 443, vers les noms autorisés, et journalise chaque requête"
  - label: "Code entrant"
    description: "La copie de travail est remplie par git archive : l'agent ne voit jamais .git, les hooks ni les identifiants"
  - label: "Travail sortant"
    description: "L'agent exporte des patchs ; mon contrôle refuse toute modification du bac à sable, de la CI ou des métadonnées Git tant que je ne les ai pas lues"
keyDecision: "Autoriser par nom d'hôte et non par adresse IP. Les CDN changent les adresses derrière un nom en quelques secondes : une liste d'IP est toujours sur le point d'être fausse, alors qu'un nom est exactement ce que je veux autoriser."
links:
  - label: "github.com/kiri1101/agent-sandbox"
    url: "https://github.com/kiri1101/agent-sandbox"
---
## Le problème

Je confie un vrai travail à des agents de code sur mes projets, et un agent lit des contenus que quelqu'un d'autre a pu écrire pour l'orienter. Le lancer sous mon propre compte lui donnait accès à mes dossiers clients, à mes identifiants Git et à tout Internet.

Ma première tentative était un pare-feu dans le conteneur de l'agent, qui autorisait les adresses IP de quelques domaines, comme le conteneur de développement de référence d'Anthropic. Il cassait sans cesse. Un registre de paquets répondait avec une durée de vie DNS de 3 secondes et une nouvelle adresse une minute après la vérification du pare-feu, et les installations échouaient. Rafraîchir la liste pendant que l'agent était connecté l'a même coupé un jour de sa propre API.

## La solution

L'agent n'a plus aucune route vers l'extérieur. Sa seule sortie est un proxy Squid qui accepte les connexions chiffrées vers les noms d'hôte que je liste et refuse tout le reste, y compris les adresses IP et le HTTP en clair. Une vérification tourne à chaque démarrage et échoue si l'agent peut joindre Internet directement, joindre ma machine, ou passer le proxy vers un hôte que je n'ai pas autorisé.

L'agent ne reçoit pas non plus mon dépôt. Sa copie du code vient de `git archive`, et son travail revient sous forme de patchs. Un script ne les applique qu'après ma confirmation que je les ai lus, et refuse toute modification du bac à sable, de la CI ou des fichiers propres à Git, sauf si je l'autorise explicitement.

## Le résultat

Je l'utilise sur deux de mes propres projets. Sur Kurla, la série actuelle de correctifs de sécurité y est écrite, et toute la suite de tests y tourne. La vérification passe tous ses tests dans le bac à sable et échoue, comme prévu, dans un conteneur qui n'est pas isolé. Le kit est public sous licence MIT, avec ses limites connues écrites noir sur blanc : il n'empêche pas le domain fronting à travers un CDN partagé, et c'est une frontière de conteneur, pas une machine virtuelle.
