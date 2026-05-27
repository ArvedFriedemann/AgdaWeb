Type = Set

private
    variable
        A B : Type

data Maybe (A : Type) : Type where
    just : A -> Maybe A
    nothing : Maybe A

return : A -> Maybe A
return a = {!  !} 


_>>=_ : Maybe A -> (A -> Maybe B) -> Maybe B
ma >>= fmb = {!  !} 


_>>_ : Maybe A -> Maybe B -> Maybe B
ma >> mb = {!  !} 


-- allows to write (| x |) instead of return x
pure = return


open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next)

_+M_ : Maybe Nat -> Maybe Nat -> Maybe Nat
mx +M my = {!  !} 


_-_ : Nat -> Nat -> Maybe Nat
x - y = {!  !} 


_-M_ : Maybe Nat -> Maybe Nat -> Maybe Nat
mx -M my = {!  !} 
