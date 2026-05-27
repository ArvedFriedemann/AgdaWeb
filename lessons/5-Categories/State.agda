Type = Set

private
    variable
        X Y S : Type

data _-x-_ (S X : Type) : Type where
    _,_ : S -> X -> S -x- X

State : Type -> Type -> Type
State S X = S -> S -x- X

getState : S -x- X -> S
getState w = {!  !} 


getResult : (S -x- X) -> X
getResult w = {!  !} 


run : State S X -> S -> X
run m s = {!  !} 



return : X -> State S X
return x s = {!  !} 


_>>=_ : State S X -> (X -> State S Y) -> State S Y
(ma >>= fmb) s = {!  !} 


_>>_ : State S X -> State S Y -> State S Y
ma >> mb = {!  !} 


-- allows to write (| x |) instead of return x
pure = return

open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next)

_+M_ : State S Nat -> State S Nat -> State S Nat
mx +M my = {!  !} 


read : (S -> X) -> State S X
read f s = s , f s

-- writes a new state, returning the old one
write : S -> State S S
write s s' = s , s'

data Bool : Type where
    false : Bool
    true  : Bool


if_then_else_ : {A : Type} -> Bool -> A -> A -> A
if false then a else b = b
if true  then a else b = a

ifM_then_else_ : State S Bool -> State S X -> State S X -> State S X
ifM m? then mt else mf = {!  !} 
