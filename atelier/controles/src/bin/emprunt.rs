use coffre::solde;
use controles::*;

fn main() {
    let liste = vec![depot(1, 10_000), retrait(2, 2_500), depot(3, 500)];
    controle("solde emprunte la liste, et compte juste", || egal(solde(&liste[..]).francs(), Some(8_000)));
    controle("La liste sert encore après", || egal((solde(&liste[..1]).francs(), liste.len()), (Some(10_000), 3)));
    controle("Un coffre vide vaut 0", || egal(solde(&[]).francs(), Some(0)));
}
