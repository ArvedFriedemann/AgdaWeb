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


-- add the given number to the state
add : Nat -> OP Nat
add n = {!  !} 


-- add the square of the given number to the state
addSquare : Nat -> OP Nat
addSquare n = {!  !} 


-- multiply the state by the given number. What is missing to make this look nicer?
mul : Nat -> OP Nat
mul n s = {!  !} 
