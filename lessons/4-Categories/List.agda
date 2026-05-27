Type = Set

private
    variable
        A B : Type

infixr 10 _::_
data List (A : Type) : Type where
    [] : List A
    _::_ : A -> List A -> List A

map : (A -> B) -> List A -> List B
map f lst = {!  !} 


-- connect two lists
_++_ : List A -> List A -> List A
xs ++ ys = {!  !} 


concat : List (List A) -> List A
concat xs = {!  !} 


return : A -> List A
return a = {!  !} 


_>>=_ : List A -> (A -> List B) -> List B
ma >>= fmb = {!  !} 


_>>_ : List A -> List B -> List B
ma >> mb = {!  !} 


-- allows to write (| x |) instead of return x
pure = return


open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next; _≡ᵇ_ to _==_)
open import Data.Bool

_+M_ : List Nat -> List Nat -> List Nat
mx +M my = {!  !} 


data Unit : Type where
    unit : Unit

-- give [] (no solution) on false and return unit (some solution) on true
guard : Bool -> List Unit
guard b = {!  !} 


upTo : Nat -> List Nat
upTo n = {!  !} 


data _-x-_ (A B : Type) : Type where
    _,_ : A -> B -> A -x- B

-- find all pairs of numbers whose sum is the given number
-- you can check if two numbers are equal using _==_
findSumPairs : Nat -> List (Nat -x- Nat)
findSumPairs n = {!  !} 
