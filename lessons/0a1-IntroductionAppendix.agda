Type = Set

data Bool : Type where
    false : Bool
    true  : Bool

not : Bool -> Bool
not false = true
not true  = false

infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a


infixr 1 _==_
_==_ : {A : Type} -> (a : A) -> {b : A} -> a === b -> a === b
a == eq = eq

infix 2 _qed
_qed : {A : Type} -> (a : A) -> a === a
a qed = holds


not-not-id : (b : Bool) -> not (not b) === b
not-not-id false = 
    not (not false) == 
    not true        == 
    false           qed
not-not-id true =
    not (not true) == 
    not false      == 
    true           qed

