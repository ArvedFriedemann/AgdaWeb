Type = Set
open import Data.Nat using (zero; _+_) renaming (ℕ to Nat; suc to next)

private
    variable
        A B Log : Type

data Writer (Log A : Type) : Type where
    _,_ : Log -> A -> Writer Log A

getLog : Writer Log A -> Log
getLog w = {!  !} 


getResult : Writer Log A -> A
getResult w = {!  !} 


module Monad (empty : Log) (_++_ : Log -> Log -> Log) where
    return : A -> Writer Log A
    return a = {!  !} 


    _>>=_ : Writer Log A -> (A -> Writer Log B) -> Writer Log B
    ma >>= fmb = {!  !} 


    _>>_ : Writer Log A -> Writer Log B -> Writer Log B
    ma >> mb = {!  !} 


    -- allows to write (| x |) instead of return x
    pure = return


    _+M_ : Writer Log Nat -> Writer Log Nat -> Writer Log Nat
    mx +M my = {!  !} 


    data Unit : Type where
        unit : Unit

    print : Log -> Writer Log Unit
    print log = {!  !} 



open import Data.String
open Monad "" _++_

-- print the number counting like the orcs!
-- 1 , 2 , 3 , many , many 1 , many 2 , many 3 , many many , ...
countOrc : Nat -> Writer String Unit 
countOrc n = {!  !} 


infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a

test : getLog (countOrc 10) === "many many 2"
test = {!  !} 
