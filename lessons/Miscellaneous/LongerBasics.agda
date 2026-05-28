private
    Type = Set


-----------------------------------
-- Booleans
-----------------------------------

private
    variable
        A B C : Type

data Bool : Type where
    false : Bool
    true  : Bool

notB : Bool -> Bool
notB b = {!  !} 


infix -1 _===_
data _===_ (a : A) : A -> Type where
    refl : a === a

notB-notB-id : (x : Bool) -> notB (notB x) === x
notB-notB-id x = {!  !} 


notB-notB-id' : forall x -> notB (notB x) === x
notB-notB-id' x = {!  !} 




infixr 10 _andB_
_andB_ : Bool -> Bool -> Bool
a andB b = {!  !} 


andB-left-id : (x : Bool) -> true andB x === x
andB-left-id x = {!  !} 


andB-right-id : (x : Bool) -> x andB true === x
andB-right-id x = {!  !} 


andB-left-elim : (x : Bool) -> false andB x === false
andB-left-elim x = {!  !} 


andB-right-elim : (x : Bool) -> x andB false === false
andB-right-elim x = {!  !} 


andB-idempotent : (x : Bool) -> x andB x === x
andB-idempotent x = {!  !} 


andB-sym : (x y : Bool) -> x andB y === y andB x
andB-sym x y = {!  !} 


andB-assoc : (x y z : Bool) -> (x andB y) andB z === x andB (y andB z)
andB-assoc x y z = {!  !} 




infixr 10 _orB_
_orB_ : Bool -> Bool -> Bool
a orB b = {!  !} 


orB-left-id : (x : Bool) -> false orB x === x
orB-left-id x = {!  !} 


orB-right-id : (x : Bool) -> x orB false === x
orB-right-id x = {!  !} 


orB-left-elim : (x : Bool) -> true orB x === true
orB-left-elim x = {!  !} 


orB-right-elim : (x : Bool) -> x orB true === true
orB-right-elim x = {!  !} 


orB-idempotent : (x : Bool) -> x orB x === x
orB-idempotent x = {!  !} 


orB-sym : (x y : Bool) -> x orB y === y orB x
orB-sym x y = {!  !} 


orB-assoc : (x y z : Bool) -> (x orB y) orB z === x orB (y orB z)
orB-assoc x y z = {!  !} 




_=>_ : Bool -> Bool -> Bool
x => y = {!  !} 


=>-corr : forall x y -> x => y === (notB x) orB y
=>-corr x y = {!  !} 


_<=>_ : Bool -> Bool -> Bool
x <=> y = {!  !} 


toEquality : forall x y -> (x <=> y === true) -> x === y
toEquality x y eq = {!  !} 


fromEquality : forall x y -> x === y -> x <=> y === true
fromEquality x y eq = {!  !} 


-----------------------------------
-- Equality
-----------------------------------


private
    variable
        a b c w x y z : A


notB-notB-id-rev : (x : Bool) -> x === notB (notB x)
notB-notB-id-rev x = {!  !} 



sym : forall {a b : A} -> a === b -> b === a
sym x = {!  !} 


notB-notB-id-rev' : (x : Bool) -> x === notB (notB x)
notB-notB-id-rev' x = sym {!  !} 



andB-bi-idempotent : forall (x : Bool) -> (x andB x) andB (x andB x) === x
andB-bi-idempotent x = {!  !} 


_trans_ : {a b c : A} -> a === b -> b === c -> a === c
ab trans bc = {!  !} 


andB-bi-idempotent1 : forall (x : Bool) -> (x andB x) andB (x andB x) === x
andB-bi-idempotent1 x = {!  !}  trans {!  !} 



{-
Now some technical infrastructure to deal with equations more easily
-}

infixr 1 trans'
trans' : (a : A) -> b === c -> a === b ->  a === c
trans' a b=c a=b = a=b trans b=c

syntax trans' a b=c a=b  = a =< a=b > b=c

infixr 1 _=<>_
_=<>_ : (a : A) -> a === b -> a === b
a =<> a=b = a=b

infix 2 _qed
_qed : (a : A) -> a === a
_ qed = refl

usage : (a b c : A) -> a === b -> b === c -> a === c
usage a b c a=b b=c =
    a =< a=b >
    b =<>
    b =< b=c >
    c qed

{-
infrastructure end
-}


andB-bi-idempotent2 : forall (x : Bool) -> (x andB x) andB (x andB x) === x
andB-bi-idempotent2 x = 
    (x andB x) andB (x andB x) =< {!  !}  >
    (x andB x)                 =< {!  !}  >
    x                          qed


cong : (f : A -> B) -> a === b -> f a === f b
cong f refl = {!  !} 


infixl 1 _//_
_//_ : a === b -> (f : A -> B) -> f a === f b
a=b // f = cong f a=b

notB-injective : forall a b -> a === b -> notB a === notB b
notB-injective a b a=b = {!  !} 



chain-of-equations : (x y z : A) (f : A -> A) -> x === f x -> x === y -> x === f y
chain-of-equations x y z f x=fx x=y = {!  !} 



-----------------------------------
-- Naturals
-----------------------------------



infix 9 1+_
data Nat : Type where
    zero : Nat
    1+_  : Nat -> Nat

one : Nat 
one = {!  !} 


two : Nat 
two = {!  !} 



{-
Infrastructure that is not used in this course, but important to know exists
-} 

{-# BUILTIN NATURAL Nat #-}
-- this allows us to write for example 

three : Nat
three = 3

--which is automatically translated to

3=1+1+1+zer : 3 === 1+ 1+ 1+ zero
3=1+1+1+zer = refl

{-
Infrastructure end
-}

one-=-1 : one === 1
one-=-1 = {!  !} 


two-=-2 : two === 2
two-=-2 = {!  !} 




infixr 9 _+_
_+_ : Nat -> Nat -> Nat
x + y = {!  !} 


infixr 10 _*_
_*_ : Nat -> Nat -> Nat
x * y = {!  !} 


_^_ : Nat -> Nat -> Nat
x ^ y = {!  !} 




+-left-id : forall x -> zero + x === x
+-left-id x = {!  !} 


+-right-id : forall x -> x + zero === x
+-right-id x = {!  !} 


+-assoc : forall x y z -> (x + y) + z === x + (y + z)
+-assoc zero   z y = {!   !}
+-assoc (1+ x) z y = {!   !}

add-right : forall x y -> 1+ (x + y) === x + (1+ y)
add-right x y = {!  !} 


+-sym : forall x y -> x + y === y + x
+-sym x y = {!  !} 


+-sym-head : forall x y z -> x + y + z === y + x + z
+-sym-head x y z = {!  !} 



*-left-absorb : forall x -> 0 * x === 0
*-left-absorb x = {!  !} 


*-right-absorb : forall x -> x * 0 === 0
*-right-absorb x = {!  !} 


*-left-id : forall x -> 1 * x === x
*-left-id x = {!  !} 


*-right-id : forall x -> x * 1 === x
*-right-id x = {!  !} 


distr-right : forall x y z -> (x + y) * z === (x * z) + (y * z)
distr-right x y z = {!  !} 


*-assoc : forall x y z -> (x * y) * z === x * (y * z)
*-assoc x y z = {!  !} 


mul-right : forall x y -> x + (x * y) === x * (1+ y)
mul-right x y = {!   !}

*-sym : forall x y -> x * y === y * x
*-sym x y = {!  !} 


*-sym-head : forall x y z -> x * y * z === y * x * z
*-sym-head x y z = {!  !} 


distr-left : forall x y z -> x * (y + z) === (x * y) + (x * z)
distr-left x y z = {!  !} 



^-1-rule : forall n -> 1 ^ n === 1
^-1-rule n = {!  !} 


^-product-rule : forall a n m -> (a ^ n) * (a ^ m) === a ^ (n + m)
^-product-rule a n m = {!  !} 


^-power-of-product-rule : forall a b n -> (a * b) ^ n === (a ^ n) * (b ^ n)
^-power-of-product-rule a b n = {!  !} 


^-power-of-power-rule : forall a n m -> (a ^ n) ^ m === a ^ (n * m)
^-power-of-power-rule a n m = {!  !} 
