{-# OPTIONS --type-in-type #-}
open import Data.Nat using (zero) renaming (ℕ to Nat; suc to next; _+_ to _+Nat_)
open import Data.Nat.Show using (show)
open import Data.List using (List; []) renaming (_∷_ to _::_)
open import Data.String using (String; _++_)
open import Data.Product using (_,_) renaming (_×_ to _-x-_; Σ to Exists; proj₁ to fst; proj₂ to snd)
open import Data.Sum renaming (_⊎_ to _or_; inj₁ to ok; inj₂ to err)
open import Level renaming (suc to lsuc; zero to lzero; _⊔_ to _~U~_)

Type = Set

private
    variable
        A B : Type

data Ref (A : Type) : Type where
    idx : Nat -> Ref A

SType : Type
SType = Nat -x- List (Exists Type (\A -> A))

M : Type -> Type
M A = SType -> (A or String) -x- SType

run : M A -> A or String
run m = fst (m (0 , []))

return : A -> M A
return a s = (ok a) , s

pure = return

_>>=_ : M A -> (A -> M B) -> M B
(ma >>= fmb) s with ma s
... | ok a  , s' = fmb a s'
... | err e , s' = err e , s

_>>_ : M A -> M B -> M B
ma >> mb = ma >>= \_ -> mb 

_<*>_ : M (A -> B) -> M A -> M B
mf <*> ma = mf >>= \f -> ma >>= \a -> return (f a)

_!!_ : List A -> Nat -> A or String
[]         !! zero   = err "trying to query nonexistent variable"
(a :: lst) !! zero   = ok a
[]         !! next n = err ("Coult not find variable " ++ show n ++ " in context")
(x :: lst) !! next n = lst !! n

open import Agda.Builtin.Equality renaming (_≡_ to _===_; refl to holds)
open import Agda.Builtin.TrustMe renaming (primTrustMe to trustMe)

-- unsafely reading a variable
read : Ref A -> M A
read {A = A} (idx x) (n , ctx) with ctx !! x
read {A = A} (idx x) (n , ctx) | ok (A' , a) with trustMe {x = A} {y = A'} 
... | holds = ok a , (n , ctx)
read {A = A} (idx x) (n , ctx) | err y = err y , (n , ctx) 

infix 100 _*
_* = read

data Unit : Type where
    unit : Unit

-- unsafely writing to a variable
write : Ref A -> A -> M Unit
write (idx x) a (n , []) = err "trying to write to a nonexistent variable" , (n , [])
write {A = A} (idx zero) a (n , (A' , a') :: ctx) with trustMe {x = A} {y = A'}
... | holds = (ok unit) , (n , (A , a) :: ctx)
write (idx (next x)) a (n , c :: ctx) with write (idx x) a (n , ctx)
... | res , (n' , ctx') = res , (n' , c :: ctx')

infix 5 _:=_
_:=_ : Ref A -> M A -> M Unit
r := m = do
    a <- m
    write r a

addLast : List A -> A -> List A
addLast [] a = a :: []
addLast (x :: lst) a = x :: (addLast lst a)

-- unsafely create a new variable
new' : A -> M (Ref A)
new' {A = A} a (n , ctx) = ok (idx n) , (next n , addLast ctx (A , a))

new : M A -> M (Ref A)
new m = do
    a <- m
    new' a


_+_ : M Nat -> M Nat -> M Nat
a + b = (| a +Nat b |)

loop' : Nat -> M A -> M Unit
loop' zero m = return unit
loop' (next n) m = m >> loop' n m

loop : M Nat -> M A -> M Unit
loop mn m = do
    n <- mn
    loop' n m

module _ where
    private
        fromNat : Nat -> M Nat
        fromNat n = return n
        {-# BUILTIN FROMNAT fromNat #-}
        
    fib : Ref Nat -> M Nat
    fib n = do
        a <- new 0
        b <- new 1
        loop (n *) do
            t <- new (b *)
            b := a * + b *
            a := t *
        a *

fib' : Nat -> Nat or String
fib' n' = run do
    n <- new' n'
    fib n

test : fib' 4 === ok 3
test = holds

