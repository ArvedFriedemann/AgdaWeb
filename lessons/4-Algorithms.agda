Type = Set

private
    variable
        A : Type

infixr 10 _::_
data List (A : Type) : Type where
    []   : List A
    _::_ : A -> List A -> List A

data Nat : Type where
    zero : Nat
    next : Nat -> Nat
{-# BUILTIN NATURAL Nat #-}

length : List A -> Nat
length xs = {!  !} 


_++_ : List A -> List A -> List A
xs ++ ys = {!  !} 


data Bool : Type where
    false : Bool
    true  : Bool

infix 1 if_then_else_
if_then_else_ : Bool -> A -> A -> A
if false then a else b = b
if true  then a else b = a

_<=_ : Nat -> Nat -> Bool
zero   <= y      = true
next x <= zero   = false
next x <= next y = x <= y


bubble : List Nat -> List Nat
bubble xs = {!  !} 


bubblesort' : Nat -> List Nat -> List Nat
bubblesort' n xs = {!  !} 


bubblesort : List Nat -> List Nat
bubblesort xs = {!  !} 



{-
Arbeitsauftrag: Löst die Löcher und reflektiert:
- Welche Algorithmen sind in imperativer Programmierung lernförderlicher implementierbar?
- Welche Algorithmen sind in funktionaler Programmierung lernförderlicher implementierbar?
-}
