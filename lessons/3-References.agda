Type = Set

private
    variable
        A B C X S S1 S2 : Type
        Tp : Set _
        Sig : Tp

OP : Type -> Type
OP S = S -> S

data Ref S X : Type where
    read:_write:_ : (f : S -> X) -> (w : X -> OP S) -> Ref S X

read : Ref S X -> (S -> X)
read r = {!  !} 


write : Ref S X -> (X -> OP S)
write r = {!  !} 


infixr 10 _-x-_
data _-x-_ (A B : Type) : Type where
    _,_ : (a : A) -> (b : B) -> A -x- B

fst : A -x- B -> A
fst ab = {!  !} 


snd : A -x- B -> B
snd ab = {!  !} 


setFst : C -> A -x- B -> C -x- B
setFst c ab = {!  !} 


setSnd : C -> A -x- B -> A -x- C
setSnd c ab = {!  !} 


fstRef : Ref (X -x- S) X 
fstRef = {!  !} 


sndRef : Ref (S -x- X) X
sndRef = {!  !} 


_o_ : (B -> C) -> (A -> B) -> (A -> C)
(f o g) a = {!  !} 


_the_ : Ref A B -> Ref B C -> Ref A C
ab the bc = {!  !} 


data Name  : Type where
data ID    : Type where
data Hobby : Type where

Person = Name -x- ID -x- Hobby

name : Ref Person Name
name = {!  !} 


id : Ref Person ID
id = {!  !} 


hobby : Ref Person Hobby
hobby = {!  !} 



{-
Arbeitsauftrag: Löst die Löcher und reflektiert:
- Welche logischen Bausteine sind notwendig im Umgang mit Referenzen?
- Wie erklären sich durch diese Bausteine die Lernhürden für Schüler*innen im Umgang mit Referenzen?
-}
