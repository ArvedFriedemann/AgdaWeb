Type = Set
Type1 = Set1
private
    variable
        A B : Type
open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next)

record Monad (M : Type -> Type) : Type1 where
    field
        return : A -> M A
        _>>=_ : M A -> (A -> M B) -> M B

module _ {M : Type -> Type} (mon : Monad M) where
    open Monad mon
    
    _+M_ : M Nat -> M Nat -> M Nat
    mx +M my = do
        x <- mx
        y <- my
        return (x + y)

    _<*>_ : M (A -> B) -> M A -> M B
    mf <*> ma = do
        f <- mf
        a <- ma
        return (f a)

    pure = return
    
    _+M'_ : M Nat -> M Nat -> M Nat
    mx +M' my = (| mx + my |)


{-
Arbeitsauftrag: Wählt einen zufälligen Datentyp aus dem Categories-Ordner aus. Löst die Löcher und Reflektiert:
- Welchen Programmiersprachenaspekt isoliert der Datentyp
- Wie könnten Aufgaben mit Lebensweltbezug zu dem isolierten Programmiersprachenaspekt aussehen?
-}
