//! Affiche le solde d'un registre : cargo run -- registre.txt

use coffre::{Mouvement, lire_ligne, solde};

fn main() {
    let chemin = std::env::args().nth(1).unwrap();
    let texte = std::fs::read_to_string(&chemin).unwrap();
    let mouvements: Vec<Mouvement> = texte.lines().map(lire_ligne).collect();
    println!("Solde : {} F", solde(mouvements));
    println!("Mouvements : {}", mouvements.len());
}
