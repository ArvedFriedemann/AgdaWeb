Type = Set

private
    variable
        A S : Type

OP : Type -> Type
OP S = S -> S

data Bool : Type where
    false : Bool
    true  : Bool

if_then_else_ : Bool -> A -> A -> A
if false then a else b = b
if true  then a else b = a

ifS_then_else_ : (S -> Bool) -> OP S -> OP S -> OP S
(ifS f then mt else mf) s = (if f s then mt else mf) s

caseS : (S -> OP S) -> OP S
caseS f s = f s s

infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a

caseS-ite : (s : S) (f : S -> Bool) (mt mf : OP S) ->
    (ifS f then mt else mf) s === caseS (\s -> if f s then mt else mf) s
caseS-ite s f tm mf = holds


{-# TERMINATING #-}
while : (S -> OP S) -> OP S
while f s = f s (while f (f s s))

