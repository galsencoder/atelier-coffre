// Les étapes de la mission. `verifier` reçoit l'outil `o` : o.controle(titre, fonction).
import { compilerCoffre, controler, programme, testerVersions } from "./cargo.js";
import { lire } from "./depot.js";
import { enregistre, exiger, livrer, prendreTicket } from "./outils.js";

const YACINE = { nom: "Yacine", role: "Responsable de Book Jom" };
const SERIGNE = { nom: "Serigne", role: "Développeur Rust" };

/** L'étape suivante casse souvent la compilation un moment. Si elle est commencée, c'est elle qui la contrôle, pour ne pas revenir en arrière. */
const compile = (o, chemin, suivante) => (chemin && suivante.test(lire(chemin)) ? true : o.controle("Le programme entier compile", compilerCoffre));
const LIB = "coffre/src/lib.rs";
const MAIN = "coffre/src/main.rs";
const FRAIS = "if montant <= 5_000 { 0 } else if montant <= 50_000 { 100 } else { montant / 100 }";
/** Des versions fausses : les tests de l'élève doivent toutes les attraper. */
const FAUSSES = [
  ["Une version qui fait payer dès 5 000 F", FRAIS.replace("<= 5_000", "< 5_000")],
  ["Une version qui prend 1 % dès 50 000 F", FRAIS.replace("<= 50_000", "< 50_000")],
  ["Une version qui prend toujours 100 F au-dessus", FRAIS.replace("montant / 100", "100")],
  ["Une version qui prend 1 % entre 5 000 et 50 000 F", FRAIS.replace("{ 100 }", "{ montant / 100 }")],
];

/** Lance le programme de l'élève. */
function utiliser(args, cas) {
  const r = programme("coffre", args);
  exiger(!/panicked at/.test(r.erreur), `${cas} : le programme s'arrête encore brutalement (panic).`);
  return r;
}

export const ETAPES = [
  prendreTicket(SERIGNE, ["Bienvenue chez Book Jom ! Le programme du coffre ne compile plus, et personne n'ose y toucher. En Rust, le compilateur est votre meilleur collègue : lisez-le, il a presque toujours raison."]),
  {
    id: "emprunt",
    titre: "Prêter, ne pas donner",
    competence: "Emprunter au lieu de déplacer",
    qui: SERIGNE,
    message: ["Lancez la commande. Le compilateur dit `borrow of moved value` : `main` donne la liste à `solde`, puis veut encore s'en servir. Or elle n'est plus à lui.", "On pourrait copier toute la liste avec `clone`. Avec un million de mouvements, ce serait du gâchis. Il suffit de la prêter."],
    taches: ["Changez `solde` : elle emprunte une tranche, `&[Mouvement]`.", "Adaptez l'appel dans `main.rs`."],
    fichier: "coffre/src/lib.rs",
    commande: "cd coffre\ncargo run -- registre.txt",
    aide: ["`pub fn solde(mouvements: &[Mouvement]) -> u64`", "Dans `main.rs`, `solde(&mouvements)` prête la liste.", "`cargo` se lance dans le dossier `coffre`. Pour revenir en arrière : `cd ..`"],
    verifier(o) {
      controler(o, "emprunt");
      compile(o, LIB, /fn solde\([^)]*\)\s*->\s*Option/);
      o.controle("La liste est prêtée, pas copiée", () => exiger(!/\.(clone|to_vec|to_owned)\(\)/.test(lire(MAIN)), "main.rs copie la liste. Prêtez-la avec &."));
    },
  },
  {
    id: "calcul",
    titre: "18 milliards de milliards",
    competence: "Calculer sans dépassement",
    qui: YACINE,
    message: ["Un membre a retiré 1 F de trop, par erreur. Dans la version installée chez nous, le solde est devenu 18 446 744 073 709 551 615 F. Nous étions riches, mais seulement à l'écran."],
    taches: ["`solde` rend maintenant `Option<u64>` : `None` quand un calcul est impossible.", "Utilisez `checked_add` et `checked_sub`.", "Dans `main.rs`, traitez les deux cas avec `match`.", "Faites un commit."],
    fichier: "coffre/src/lib.rs",
    commande: 'git add coffre\ngit commit -m "Refuse les soldes impossibles au lieu de déborder"',
    aide: [
      "Un `u64` ne descend pas sous zéro. En test, Rust s'arrête ; dans une version `--release`, il repart du plus grand nombre.",
      "Le point d'interrogation marche aussi avec Option : `total = total.checked_sub(mouvement.montant)?;`",
      "N'oubliez pas `Some(total)` à la fin.",
      "Si git ne trouve pas le dossier `coffre`, vous êtes encore dedans : tapez `cd ..`",
    ],
    verifier(o) {
      controler(o, "calcul");
      compile(o, LIB, /fn lire_ligne\([^)]*\)\s*->\s*Result/);
      enregistre(o, "coffre/src/lib.rs", "Refuse les soldes impossibles au lieu de déborder");
    },
  },
  {
    id: "lecture",
    titre: "Zéro panique",
    competence: "Rendre une erreur avec Result",
    qui: SERIGNE,
    message: ["`unwrap()` veut dire : « arrête tout si ça rate ». Dans un essai, d'accord. Avec le registre d'une vraie caisse, non.", "Regardez aussi le genre : tout ce qui n'est pas « depot » devient un retrait. Une faute de frappe, et quelqu'un perd son argent."],
    taches: ["`lire_ligne` rend `Result<Mouvement, String>`, avec un message clair pour chaque erreur.", "Refusez un genre inconnu, et une ligne qui n'a pas exactement quatre morceaux.", "Adaptez `main.rs` pour que le programme compile."],
    fichier: "coffre/src/lib.rs",
    aide: [
      "`let [numero, genre, membre, montant] = morceaux[..] else { return Err(...) };` vérifie et sépare les quatre morceaux en une ligne.",
      "`montant.trim().parse().map_err(|_| format!(\"montant illisible : {montant}\"))?` change l'erreur et la renvoie.",
      "Un `match` sur le genre, avec une dernière branche `autre => return Err(...)`.",
      "Dans `main.rs`, `collect::<Result<Vec<_>, _>>()` s'arrête à la première erreur. Une boucle `for` convient aussi, et elle vous servira à l'étape 7.",
    ],
    verifier(o) {
      controler(o, "lecture");
      compile(o, MAIN, /ExitCode/);
    },
  },
  {
    id: "tests",
    titre: "Des tests qui mordent",
    competence: "Écrire des tests utiles",
    qui: SERIGNE,
    message: ["La fonction `frais` est juste. Protégez-la : je vais la remplacer par des versions fausses, et vos tests doivent **échouer** à chaque fois."],
    taches: ["Lisez la règle dans `src/frais.rs`, sans rien y changer.", "Ajoutez des tests dans `tests/frais.rs` : une fonction par idée, avec `#[test]`.", "Faites un commit."],
    fichier: "coffre/tests/frais.rs",
    commande: "cd coffre\ncargo test --test frais",
    aide: ["Les erreurs se cachent aux frontières : 5 000 et 50 000 F.", "Testez aussi un montant au milieu de chaque tranche, comme 20 000 et 200 000 F.", "`assert_eq!(frais(5_000), 0);`"],
    verifier(o) {
      const [juste, ...fausses] = testerVersions([FRAIS, ...FAUSSES.map(([, corps]) => corps)]);
      const passe = o.controle("Vos tests passent avec la bonne version", () => {
        exiger(juste.tests > 0, "Aucun test trouvé. Chaque test commence par #[test].");
        exiger(juste.passe, `Le test ${juste.rate ?? ""} échoue alors que la fonction est juste. Relisez la règle.`);
      });
      if (passe) FAUSSES.forEach(([titre], i) => o.controle(`${titre} est attrapée`, () => exiger(!fausses[i].passe, "Vos tests passent quand même. Quel montant manque ?")));
      enregistre(o, "coffre/tests/frais.rs", "Teste les frontières des frais de retrait");
    },
  },
  {
    id: "doublons",
    titre: "De la minute à l'instant",
    competence: "Choisir la bonne structure de données",
    qui: YACINE,
    message: ["Le réseau coupe souvent, et certains mouvements s'enregistrent deux fois. Votre programme les trouve. Mais avec les 150 000 mouvements de l'année, j'ai le temps de préparer l'attaya, les trois verres."],
    taches: ["`doublons` relit toute la liste pour chaque mouvement. Changez de méthode.", "Le résultat doit rester exactement le même."],
    fichier: "coffre/src/lib.rs",
    aide: [
      "Un `HashSet` répond « déjà vu ? » presque aussitôt, quelle que soit sa taille. `use std::collections::HashSet;`",
      "`vus.insert(numero)` rend `false` si le numéro était déjà là.",
      "Un deuxième `HashSet`, pour les doublons déjà signalés, évite de relire `trouves`.",
    ],
    verifier(o) {
      controler(o, "doublons");
      o.controle("150 000 mouvements en moins de 4 secondes", () => controler({ controle: (_, f) => f() }, "doublons", ["vite"], 4000));
    },
  },
  {
    id: "programme",
    titre: "Un programme qui répond toujours",
    competence: "Finir proprement avec ExitCode",
    qui: YACINE,
    message: ["Je veux un programme qui me parle, même quand ça va mal. Et jamais de solde affiché si le registre est abîmé : un chiffre faux est pire que pas de chiffre."],
    taches: [
      "Fichier absent ou oublié : un message sur la sortie d'erreur, code 2.",
      "Lignes abîmées : signalez-les **toutes**, avec leur numéro de ligne dans le fichier, puis code 1. Aucun solde.",
      "Solde impossible : un message, code 1.",
      "Faites un commit.",
    ],
    fichier: "coffre/src/main.rs",
    commande: "cd coffre\ncargo run -- abime.txt",
    aide: [
      "`fn main() -> ExitCode`, avec `use std::process::ExitCode;`. À la fin : `ExitCode::SUCCESS`, sinon `return ExitCode::from(2);`",
      "`let Some(chemin) = std::env::args().nth(1) else { ... };` traite l'argument oublié.",
      "`eprintln!` écrit sur la sortie d'erreur, `println!` sur la sortie normale.",
      "`for (i, ligne) in texte.lines().enumerate()` : `i` commence à 0, les lignes d'un fichier à 1.",
    ],
    verifier(o) {
      if (!compile(o)) return;
      const echec = (titre, args, code, mots) =>
        o.controle(titre, () => {
          const r = utiliser(args, titre);
          exiger(r.code === code, `Le code de fin doit être ${code}. Reçu : ${r.code}.`);
          exiger(r.erreur.trim(), "Aucun message sur la sortie d'erreur. Utilisez eprintln!.");
          exiger(!/solde\s*:/i.test(r.sortie), "Le programme affiche quand même un solde.");
          for (const mot of mots) exiger(new RegExp(`\\b${mot}\\b`).test(r.erreur), `La ligne ${mot} n'est pas signalée.`);
        });
      o.controle("Un bon registre donne son solde", () => {
        const { code, sortie } = utiliser(["coffre/registre.txt"], "Bon registre");
        exiger(code === 0, `Le code de fin doit être 0. Reçu : ${code}.`);
        exiger(sortie.replace(/[\s_]/g, "").includes("80000"), "Le solde attendu est 80000 F.");
      });
      echec("Aucun argument", [], 2, []);
      echec("Un fichier absent", ["coffre/absent.txt"], 2, []);
      echec("Un registre abîmé : lignes 2, 3 et 4", ["coffre/abime.txt"], 1, [2, 3, 4]);
      echec("Un retrait impossible", ["atelier/controles/decouvert.txt"], 1, []);
      enregistre(o, "coffre/src/main.rs", "Explique chaque erreur et finit avec le bon code");
    },
  },
  livrer(SERIGNE, ["Plus de panique, plus de milliards imaginaires. Envoyez votre branche : je la relis avant de l'installer à la caisse."]),
];
