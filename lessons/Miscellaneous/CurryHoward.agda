{-# OPTIONS --type-in-type #-}
Type = Set

private
    variable
        Tp : Set _
        A B C : Tp

data Falsity : Type where

absurd : Falsity -> A
absurd ()

data Truth : Type where

_implies_ : (A : Type) -> (B : Type) -> Type
A implies B = A -> B

infixr 10 _and_
data _and_ (A B : Type) : Type where
    _,_ : A -> B -> A and B

curry : (A -> B -> C) -> A and B -> C
curry f (a , b) = f a b

infixr 9 _or_
data _or_ (A B : Type) : Type where
    left  : A -> A or B
    right : B -> A or B

case : (A -> C) -> (B -> C) -> A or B -> C
case ac bc (left  a) = ac a
case ac bc (right b) = bc b

for-all_it-holds-that_ : (A : Type) -> (B : A -> Type) -> Type
for-all A it-holds-that B = (a : A) -> B a

data Exists (A : Type) (B : A -> Type) : Type where
    _,_ : (a : A) -> B a -> Exists A B

curry' : ((a : A) -> B a -> C) -> Exists A B -> C
curry' f (a , b) = f a b

-- Shape of a strictly positive functor
record Container : Type where
    field
        S : Type
        P : S -> Type
    [[_]] : Type -> Type
    [[_]] A = Exists S (\s -> P s -> A)
open Container 

data W (C : Container) : Type where
    In : [[ C ]] (W C) -> W C
    
fold : ([[ C ]] A -> A) -> W C -> A
fold alg (In (s , p)) = alg (s , \x -> fold alg (p x))

infix -1 _===_
data _===_ (a : A) : A -> Type where
    refl : a === a