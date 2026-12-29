//! Vos tests. Pour les lancer, dans le dossier coffre : cargo test --test frais

use coffre::frais::frais;

#[test]
fn petit_retrait() {
    assert_eq!(frais(2_000), 0);
}
