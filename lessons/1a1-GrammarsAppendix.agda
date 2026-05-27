Type = Set

module BaseSyntax where
    data BaseNoun : Type where
        person : BaseNoun
        bird   : BaseNoun

    infix 100 the_
    data Noun : Type where
        the_ : BaseNoun -> Noun

    data Sentence : Type where
        _walks : Noun -> Sentence 
        _flies : Noun -> Sentence

    makeSentence : Sentence
    makeSentence = the person flies


module ContextSyntax where
    data BaseNoun : Type where
        person : BaseNoun
        bird   : BaseNoun

    infix 100 the_
    data Noun : BaseNoun -> Type where
        the_ : (n : BaseNoun) -> Noun n

    data Sentence : Type where
        _walks : Noun person -> Sentence 
        _flies : Noun bird   -> Sentence

    makeSentence : Sentence
    makeSentence = the person walks