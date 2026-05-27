Type = Set

private
    variable
        A S : Type

OP : Type -> Type
OP S = {!  !} 


-- execute one operation after the other
infixr 10 _>>_
_>>_ : OP S -> OP S -> OP S
(op1 >> op2) s = {!  !} 



infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a

>>-test : (m : OP S) (s : S) -> (m >> m >> m) s === m (m (m s))
>>-test m s = {!  !} 


-- an operation that does nothing to the state
NOP : OP S
NOP s = {!  !} 


data Nat : Type where
    zero : Nat
    next : Nat -> Nat
{-# BUILTIN NATURAL Nat #-}

-- execute an operation n times
loop : Nat -> OP S -> OP S
loop n m = {!  !} 


loop-test : (m : OP S) (s : S) -> (loop 3 m) s === (m >> m >> m) s  
loop-test m s = {!  !} 



data Bool : Type where
    false : Bool
    true  : Bool

if_then_else_ : Bool -> A -> A -> A
if false then a else b = b
if true  then a else b = a

-- like if_then_else_ , but reading the boolean from the state
ifS_then_else_ : (S -> Bool) -> OP S -> OP S -> OP S
(ifS f then mt else mf) s = {!  !} 


-- a while loop
{-# TERMINATING #-}
while : (S -> Bool) -> OP S -> OP S
while f m = {!  !} 


-- add 3 to the state
add3 : OP Nat
add3 = {!  !} 


add3-test : (n : Nat) -> add3 n === next (next (next n))
add3-test n = {!  !} 


-- add the given number to the state
add : Nat -> OP Nat
add n = {!  !} 


add-test : add3 4 === 7
add-test = {!  !} 


-- add the square of the given number to the state
addSquare : Nat -> OP Nat
addSquare n = {!  !} 


addSquare-test : addSquare 4 3 === 19
addSquare-test = {!  !} 


-- multiply the state by the given number. What is missing to make this look nicer?
mul : Nat -> OP Nat
mul n s = {!  !} 


mul-test : mul 4 3 === 12
mul-test = {!  !} 




{-
Arbeitsauftrag: Löst die Löcher. Reflektiert für die didaktische Analyse:
- Was sind die kleinsten logischen Bausteine des Lerninhalts "Zustand"
- Wie erklären sich durch diese Bausteine die Lernhürden für Schüler*innen im Umgang mit imperativen Sprachen?
-}
