use coffre::lire_ligne;
use controles::*;

fn main() {
    controle("Une ligne correcte est lue", || accepte(lire_ligne("12;depot;Awa;5000"), depot(12, 5_000)));
    controle("Les espaces en trop ne gênent pas", || accepte(lire_ligne(" 7 ; retrait ; Awa ; 300 "), retrait(7, 300)));
    for (titre, ligne) in [
        ("Un montant en lettres est refusé", "1;depot;Awa;dix mille"),
        ("Un montant négatif est refusé", "1;depot;Awa;-500"),
        ("Un numéro illisible est refusé", "x;depot;Awa;500"),
        ("Une ligne trop courte est refusée", "1;depot;Awa"),
        ("Une ligne trop longue est refusée", "1;depot;Awa;500;600"),
        ("Un genre inconnu est refusé", "1;transfert;Awa;500"),
        ("Une ligne vide est refusée", ""),
    ] {
        controle(titre, || refuse(lire_ligne(ligne)));
    }
}
