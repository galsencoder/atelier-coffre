//! Les règles du coffre. Les montants sont en francs, sans centimes.

pub mod frais;

#[derive(Debug, Clone, PartialEq)]
pub enum Genre {
    Depot,
    Retrait,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Mouvement {
    pub numero: u32,
    pub genre: Genre,
    pub membre: String,
    pub montant: u64,
}

/// Ce qui reste dans le coffre après tous les mouvements, dans l'ordre.
pub fn solde(mouvements: Vec<Mouvement>) -> u64 {
    let mut total = 0;
    for mouvement in mouvements {
        match mouvement.genre {
            Genre::Depot => total += mouvement.montant,
            Genre::Retrait => total -= mouvement.montant,
        }
    }
    total
}

/// Lit une ligne du registre : « 12;depot;Awa;5000 ».
pub fn lire_ligne(ligne: &str) -> Mouvement {
    let morceaux: Vec<&str> = ligne.split(';').collect();
    Mouvement {
        numero: morceaux[0].trim().parse().unwrap(),
        genre: if morceaux[1].trim() == "depot" { Genre::Depot } else { Genre::Retrait },
        membre: morceaux[2].trim().to_string(),
        montant: morceaux[3].trim().parse().unwrap(),
    }
}

/// Les numéros enregistrés plusieurs fois. Chacun une seule fois, dans l'ordre où la première copie arrive.
pub fn doublons(mouvements: &[Mouvement]) -> Vec<u32> {
    let mut trouves = Vec::new();
    for (i, mouvement) in mouvements.iter().enumerate() {
        let deja_vu = mouvements[..i].iter().any(|avant| avant.numero == mouvement.numero);
        if deja_vu && !trouves.contains(&mouvement.numero) {
            trouves.push(mouvement.numero);
        }
    }
    trouves
}
