// Compile et lance le code Rust de l'élève.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "./depot.js";
import { exiger, lancer } from "./outils.js";

const CIBLE = join(RACINE, "target");
const env = { ...process.env, CARGO_TARGET_DIR: CIBLE, CARGO_TERM_COLOR: "never" };
const cargo = (args, options) => lancer("cargo", args, { env, delai: 170000, ...options });
export const programme = (nom, args = [], options) => lancer(join(CIBLE, "debug", process.platform === "win32" ? `${nom}.exe` : nom), args, options);

/** La première erreur du compilateur, avec l'endroit. */
export function premiereErreur(texte) {
  const debut = texte.search(/^error/m);
  return debut === -1 ? texte.trim().split("\n").at(-1) : texte.slice(debut).split(/\n\s*\n/)[0];
}
function compiler(args) {
  const { code, erreur } = cargo(["build", "--quiet", "--offline", ...args]);
  if (!code) return;
  const [titre, lieu] = premiereErreur(erreur).split("\n");
  const endroit = (lieu ?? "").trim().replace(/^-->\s*/, "");
  // L'erreur est dans notre contrôle : il appelle une fonction de l'élève qui n'a pas encore la forme demandée.
  if (/^src[\\/]bin[\\/]/.test(endroit)) throw new Error(`Votre fonction n'a pas encore la forme demandée : relisez son nom, ses paramètres et ce qu'elle rend. ${titre}`);
  throw new Error(`Le compilateur refuse. ${titre}${endroit && ` Dans ${endroit}`}`);
}
export const compilerCoffre = () => compiler(["--manifest-path", "coffre/Cargo.toml"]);

/** Reprend dans `o` les contrôles écrits en Rust pour cette étape. */
export function controler(o, nom, args = [], delai = 8000) {
  compiler(["--manifest-path", "atelier/controles/Cargo.toml", "--bin", nom]);
  const { sortie } = programme(nom, args, { delai });
  const lignes = sortie.trim().split("\n").filter((l) => /^(OK|KO)\t/.test(l)).map((l) => l.split("\t"));
  exiger(lignes.length, "Votre code a arrêté le programme de contrôle.");
  for (const [etat, titre, message] of lignes) o.controle(titre, () => exiger(etat === "OK", message));
}

/** Lance les tests de l'élève contre plusieurs versions de frais.rs, choisies par une variable. */
export function testerVersions(versions) {
  const la = join(CIBLE, "versions");
  mkdirSync(join(la, "src"), { recursive: true });
  writeFileSync(join(la, "Cargo.toml"), '[package]\nname = "coffre"\nversion = "0.1.0"\nedition = "2024"\n[workspace]\n');
  const bras = versions.map((corps, i) => `Ok("${i}") => { ${corps} }`).join("\n");
  writeFileSync(join(la, "src/lib.rs"), `pub mod frais {\n#[allow(unused_variables)]\npub fn frais(montant: u64) -> u64 { match std::env::var("VERSION").as_deref() { ${bras} _ => unreachable!() } } }\n`);
  cpSync(join(RACINE, "coffre/tests"), join(la, "tests"), { recursive: true });
  const tester = (args, options = {}) => lancer("cargo", ["test", "--quiet", "--offline", "--manifest-path", join(la, "Cargo.toml"), "--test", "frais", ...args], { delai: 120000, ...options, env: { ...env, CARGO_TARGET_DIR: join(CIBLE, "essais"), ...options.env } });
  const essai = tester(["--no-run"]);
  if (essai.code) throw new Error(`Vos tests ne compilent pas. ${premiereErreur(essai.erreur).split("\n").slice(0, 2).join(" ")}`);
  return versions.map((_, i) => {
    const { code, sortie } = tester([], { env: { VERSION: String(i) }, delai: 20000 });
    return { tests: Number(sortie.match(/running (\d+) test/)?.[1] ?? 0), passe: code === 0, rate: sortie.match(/---- (\S+) stdout/)?.[1] };
  });
}
