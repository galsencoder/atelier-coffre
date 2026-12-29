//! Les outils des contrôles. Chaque programme de `bin` correspond à une étape.
use coffre::{Genre, Mouvement};
use std::fmt::{Debug, Display};
use std::panic::{AssertUnwindSafe, catch_unwind};

pub type Bilan = Result<(), String>;

/// Lance un contrôle et écrit son résultat. Un arrêt brutal est un échec, pas la fin des contrôles.
pub fn controle(titre: &str, faire: impl FnOnce() -> Bilan) {
    std::panic::set_hook(Box::new(|_| {}));
    let bilan = catch_unwind(AssertUnwindSafe(faire)).unwrap_or_else(|cause| {
        let texte = cause.downcast_ref::<String>().cloned().or_else(|| cause.downcast_ref::<&str>().map(|t| t.to_string()));
        Err(format!("le programme s'est arrêté brutalement (panic) : {}", texte.unwrap_or_default()))
    });
    match bilan {
        Ok(()) => println!("OK\t{titre}"),
        Err(message) => println!("KO\t{titre}\t{}", message.replace(['\n', '\t'], " ")),
    }
}

pub fn egal<T: PartialEq + Debug>(recu: T, attendu: T) -> Bilan {
    if recu == attendu { Ok(()) } else { Err(format!("attendu {attendu:?}, reçu {recu:?}")) }
}

fn mouvement(numero: u32, genre: Genre, montant: u64) -> Mouvement {
    Mouvement { numero, genre, membre: "Awa".into(), montant }
}
pub fn depot(numero: u32, montant: u64) -> Mouvement {
    mouvement(numero, Genre::Depot, montant)
}
pub fn retrait(numero: u32, montant: u64) -> Mouvement {
    mouvement(numero, Genre::Retrait, montant)
}

/// Un solde, qu'il soit rendu seul, dans une Option ou dans un Result.
pub trait Francs {
    fn francs(self) -> Option<u64>;
}
impl Francs for u64 {
    fn francs(self) -> Option<u64> {
        Some(self)
    }
}
impl Francs for Option<u64> {
    fn francs(self) -> Option<u64> {
        self
    }
}

pub fn refuse<E: Display>(lu: Result<Mouvement, E>) -> Bilan {
    match lu {
        Ok(m) => Err(format!("la ligne est acceptée : {m:?}")),
        Err(erreur) if erreur.to_string().trim().len() < 5 => Err("le message d'erreur est vide ou trop court".into()),
        Err(_) => Ok(()),
    }
}
pub fn accepte<E: Display>(lu: Result<Mouvement, E>, attendu: Mouvement) -> Bilan {
    match lu {
        Ok(m) => egal(m, attendu),
        Err(erreur) => Err(format!("la ligne est refusée : {erreur}")),
    }
}
