use coffre::solde;
use controles::*;

fn main() {
    let calculer = |liste: &[coffre::Mouvement]| -> Option<u64> { solde(liste) };
    controle("Un solde normal", || egal(calculer(&[depot(1, 10_000), retrait(2, 10_000), depot(3, 700)]), Some(700)));
    controle("Un retrait trop grand donne None", || egal(calculer(&[depot(1, 5_000), retrait(2, 5_001)]), None));
    controle("Un dépôt fait après ne répare pas un retrait impossible", || {
        egal(calculer(&[retrait(1, 1_000), depot(2, 9_000)]), None)
    });
    controle("Un total qui dépasse u64 donne None", || egal(calculer(&[depot(1, u64::MAX), depot(2, 1)]), None));
}
