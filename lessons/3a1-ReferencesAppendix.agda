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
read (read: f write: w) = f

write : Ref S X -> (X -> OP S)
write (read: f write: w) = w



SignatureOver : Type -> Set1
SignatureOver A = A -> Type

SigToType : SignatureOver A -> Type
SigToType {A = A} Sig = (a : A) -> Sig a

get : (a : A) -> SigToType Sig -> Sig a
get a Content = Content a

data ZERO : Type where

¬_ : Type -> Type
¬ A = A -> ZERO

data Dec (A : Type) : Type where
    yes : A -> Dec A
    no  : ¬ A -> Dec A

infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a

module Writing (A : Type) (eq? : (a b : A) -> Dec (a === b)) where
    writeTo : (a : A) -> (new : Sig a) -> SigToType Sig -> SigToType Sig
    writeTo a new Content a' with eq? a a'
    ... | yes holds = new
    ... | no  ¬=    = Content a'

    [_] : {Sig : SignatureOver A} -> (a : A) -> Ref (SigToType Sig) (Sig a) 
    [_] a = read: get a write: writeTo a


data PersonField : Type where
    pname : PersonField
    pid   : PersonField
    phob  : PersonField

data Name  : Type where
data ID    : Type where
data Hobby : Type where

PersonSignature : PersonField -> Type
PersonSignature pname = Name
PersonSignature pid   = ID
PersonSignature phob  = Hobby

Person = SigToType PersonSignature

eqPersonField : (p1 p2 : PersonField) -> Dec (p1 === p2)
eqPersonField pname pname = yes holds
eqPersonField pname pid   = no \()
eqPersonField pname phob  = no \()
eqPersonField pid  pname  = no \()
eqPersonField pid  pid    = yes holds
eqPersonField pid  phob   = no \()
eqPersonField phob pname  = no \()
eqPersonField phob pid    = no \()
eqPersonField phob phob   = yes holds

open Writing PersonField eqPersonField

getName : Person -> Name
getName = read [ pname ]

setName : (name : Name) -> Person -> Person
setName name = write [ pname ] name




