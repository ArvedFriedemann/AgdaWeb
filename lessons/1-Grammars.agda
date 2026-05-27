Type = Set

data Noun : Type where
    bird : Noun
    person : Noun

data Verb : Type where
    walks : Verb
    flies : Verb

data Denominator : Type where
    the : Denominator

data Sentence : Type where
    _,_,_ : (d : Denominator) -> (n : Noun) -> (v : Verb) -> Sentence


makeSentence : Sentence
makeSentence = {!  !} 



data Nomen : Type where
    Vogel : Nomen
    Person : Nomen

data DVerb : Type where
    läuft : DVerb
    fliegt : DVerb

data Begleiter : Type where
    der : Begleiter
    die : Begleiter
    das : Begleiter

data Satz : Type where
    _,_,_ : (d : Begleiter) -> (n : Nomen) -> (v : DVerb) -> Satz


translate : Sentence -> Satz
translate s = {!  !} 


übersetze : Satz -> Sentence
übersetze s = {!  !} 



infix 1 _===_
data _===_ {A : Type} (a : A) : A -> Type where
    holds : a === a


übersetze-o-translate-id : (s : Sentence) -> übersetze (translate s) === s
übersetze-o-translate-id s = {!  !} 



-- Does this even work?
translate-o-übersetze-id : (s : Satz) -> translate (übersetze s) === s
translate-o-übersetze-id s = {!  !} 




{-
Arbeitsauftrag: Löst die Löcher. Überlegt euch anschließend Aufgabenstellungen:
- Wie könnte man diese Aufgabe weiter öffnen?
- Wie könnte eine Transferaufgabe zu Curriculumsinhalten aussehen?
-}
