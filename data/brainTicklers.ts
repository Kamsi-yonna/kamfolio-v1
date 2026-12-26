// type anagram: rearrange the letters. hidden: the answer is inside the sentence, across the words. riddle: work it out
export interface BrainTickler {
    type: 'anagram' | 'hidden' | 'riddle'
    puzzle: string
    question: string
    answer: string
    also?: string[]
}

export const brainTicklers: BrainTickler[] = [
    { type: 'anagram', puzzle: 'HIT NECK', question: 'Rearrange the letters of HIT NECK to name a room in the house.', answer: 'KITCHEN' },
    { type: 'hidden', puzzle: 'The camel on the beach is tired.', question: 'Find a fruit hidden in this sentence.', answer: 'MELON' },
    { type: 'anagram', puzzle: 'CRIED FIRE', question: 'Rearrange the letters of CRIED FIRE to name something to eat at a party.', answer: 'FRIED RICE' },
    { type: 'anagram', puzzle: 'BOY CLAN', question: 'Rearrange the letters of BOY CLAN to name a good place to stand in the evening.', answer: 'BALCONY' },
    { type: 'hidden', puzzle: 'I will go at noon.', question: 'Find an animal hidden in this sentence.', answer: 'GOAT' },
    { type: 'anagram', puzzle: 'MICE RACE', question: 'Rearrange the letters of MICE RACE to name something cold to eat.', answer: 'ICE CREAM' },
    { type: 'anagram', puzzle: 'CASH WIND', question: 'Rearrange the letters of CASH WIND to name a quick lunch.', answer: 'SANDWICH' },
    { type: 'hidden', puzzle: 'Is the cab ready?', question: 'Find something you can toast hidden in this sentence.', answer: 'BREAD' },
    { type: 'anagram', puzzle: 'LEAP THEN', question: 'Rearrange the letters of LEAP THEN to name an animal that rarely leaps.', answer: 'ELEPHANT' },
    { type: 'riddle', puzzle: 'It sits on every building site, and it reads the same backwards.', question: 'What word is it?', answer: 'LEVEL' },
    { type: 'anagram', puzzle: 'PIPE PLANE', question: 'Rearrange the letters of PIPE PLANE to name a fruit with a crown.', answer: 'PINEAPPLE' },
    { type: 'hidden', puzzle: 'Please stop each car at the gate.', question: 'Find a fruit hidden in this sentence.', answer: 'PEACH' },
    { type: 'anagram', puzzle: 'LAMB RULE', question: 'Rearrange the letters of LAMB RULE to name something you forget until it rains.', answer: 'UMBRELLA' },
    { type: 'anagram', puzzle: 'PLANT IN A', question: 'Rearrange the letters of PLANT IN A to name something you fry until it is golden.', answer: 'PLANTAIN' },
    { type: 'hidden', puzzle: 'Zero of them came.', question: 'Find a part of a house hidden in this sentence.', answer: 'ROOF' },
    { type: 'anagram', puzzle: 'LOVE RATE', question: 'Rearrange the letters of LOVE RATE to name something that takes you up without any stairs.', answer: 'ELEVATOR' },
    { type: 'riddle', puzzle: 'I take you up, but I never move. Remove my first two letters and you can breathe what is left.', question: 'What am I?', answer: 'STAIR', also: ['STAIRS'] },
    { type: 'anagram', puzzle: 'COOL TEACH', question: 'Rearrange the letters of COOL TEACH to name a sweet thing to give someone.', answer: 'CHOCOLATE' },
    { type: 'hidden', puzzle: 'The door angered him.', question: 'Find a fruit hidden in this sentence.', answer: 'ORANGE' },
    { type: 'anagram', puzzle: 'COOL CRIED', question: 'Rearrange the letters of COOL CRIED to name an animal known for its tears.', answer: 'CROCODILE' },
    { type: 'anagram', puzzle: 'LATER WOMEN', question: 'Rearrange the letters of LATER WOMEN to name a fruit that is mostly water.', answer: 'WATERMELON' },
    { type: 'hidden', puzzle: 'That is a sad rumour.', question: 'Find an instrument hidden in this sentence.', answer: 'DRUM' },
    { type: 'anagram', puzzle: 'EAGLE POKER', question: 'Rearrange the letters of EAGLE POKER to name someone on a football pitch.', answer: 'GOALKEEPER' },
    { type: 'hidden', puzzle: 'The flag oscillated in the wind.', question: 'Find a city hidden in this sentence.', answer: 'LAGOS' },
    { type: 'anagram', puzzle: 'LIES THOUGH', question: 'Rearrange the letters of LIES THOUGH to name a tall building by the sea.', answer: 'LIGHTHOUSE' },
    { type: 'hidden', puzzle: 'I know who used the last match.', question: 'Find a building hidden in this sentence.', answer: 'HOUSE' },
    { type: 'anagram', puzzle: 'CATCH TIRE', question: 'Rearrange the letters of CATCH TIRE to name someone who draws houses.', answer: 'ARCHITECT' },
    { type: 'anagram', puzzle: 'BOOTH HURTS', question: 'Rearrange the letters of BOOTH HURTS to name something you use twice a day.', answer: 'TOOTHBRUSH' },
    { type: 'hidden', puzzle: 'We have had enough anatomy for today.', question: 'Find a country hidden in this sentence.', answer: 'GHANA' },
    { type: 'anagram', puzzle: 'MOTION QUEST', question: 'Rearrange the letters of MOTION QUEST to name something you sleep under.', answer: 'MOSQUITO NET' },
    { type: 'riddle', puzzle: 'Add one letter to PLAN and you get something that flies. Add a different one and you get something that grows.', question: 'What is the second word?', answer: 'PLANT' },
    { type: 'anagram', puzzle: 'BAD GRAIN WORD', question: 'Rearrange the letters of BAD GRAIN WORD to name something on an architect’s desk.', answer: 'DRAWING BOARD' },
    { type: 'riddle', puzzle: 'It is in every wall twice, in every ladder once, and never in a brick.', question: 'Which letter is it?', answer: 'L' }
]
