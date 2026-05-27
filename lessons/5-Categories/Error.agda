Type = Set

private
    variable
        A B Err : Type

data Error (Err A : Type) : Type where
    ok  : A -> Error Err A
    err : Err -> Error Err A

return : A -> Error Err A
return a = {!  !} 


_>>=_ : Error Err A -> (A -> Error Err B) -> Error Err B
ma >>= fmb = {!  !} 


_>>_ : Error Err A -> Error Err B -> Error Err B
ma >> mb = {!  !} 


-- allows to write (| x |) instead of return x
pure = return


open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next)

_+M_ : Error Err Nat -> Error Err Nat -> Error Err Nat
mx +M my = {!  !} 


open import Data.String

_-_ : Nat -> Nat -> Error String Nat
x - y = {!  !} 


_-M_ : Error String Nat -> Error String Nat -> Error String Nat
mx -M my = {!  !} 
