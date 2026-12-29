/// Les frais d'un retrait : rien jusqu'à 5 000 F, 100 F jusqu'à 50 000 F, et 1 % au-dessus.
pub fn frais(montant: u64) -> u64 {
    if montant <= 5_000 {
        0
    } else if montant <= 50_000 {
        100
    } else {
        montant / 100
    }
}
