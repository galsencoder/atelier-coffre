import { compilerCoffre, programme } from "./cargo.js";

export function direct() {
  try {
    compilerCoffre();
  } catch (erreur) {
    return [{ titre: "Le programme ne compile pas", texte: erreur.message, note: "Le message complet est dans le terminal : cd coffre, puis cargo build." }];
  }
  return ["coffre/registre.txt", "coffre/abime.txt", "coffre/absent.txt"].map((chemin) => {
    const { code, sortie, erreur } = programme("coffre", [chemin]);
    return { titre: `Avec ${chemin}`, texte: `${(sortie + erreur).trim()}\n\ncode de fin : ${code}` };
  });
}
