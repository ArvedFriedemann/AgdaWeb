Type = Set

data Bool : Type where
    false : Bool
    true  : Bool

not : Bool -> Bool
not b = {!  !} 


infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a


not-not-id : (b : Bool) -> not (not b) === b
not-not-id b = {!  !} 



if_then_else_ : {A : Type} -> Bool -> A -> A -> A
if x then a else b = {!  !} 


ite-eq : (b : Bool) -> if b then false else true === not b
ite-eq b = {!  !} 


{-
Arbeitsauftrag: Löst die Löcher und reflektiert:
- Was hat Agda an features, die im Unterricht hilfreich sein können?
-}
