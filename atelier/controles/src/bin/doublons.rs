use coffre::doublons;
use controles::*;

fn main() {
    let liste = |numeros: &[u32]| numeros.iter().map(|&n| depot(n, 100)).collect::<Vec<_>>();
    if std::env::args().nth(1).as_deref() == Some("vite") {
        let mut numeros: Vec<u32> = (0..150_000).collect();
        numeros.push(42);
        controle("150 000 mouvements en moins de 4 secondes", || egal(doublons(&liste(&numeros)), vec![42]));
        return;
    }
    controle("Aucun doublon", || egal(doublons(&liste(&[1, 2, 3])), vec![]));
    controle("Dans l'ordre où la première copie arrive", || egal(doublons(&liste(&[5, 9, 1, 9, 5])), vec![9, 5]));
    controle("Un numéro présent trois fois sort une seule fois", || egal(doublons(&liste(&[7, 7, 7, 2, 2])), vec![7, 2]));
}
