// ═══════════════════════════════════════════════════════════
// LOCAL SPIRIT RESPONSE ENGINE — offline fallback dialogue.
// Each character has keyword-pattern-matched response pools plus
// fallbacks. Used whenever the Groq API is unavailable, so the
// game always works without a key or network.
// ═══════════════════════════════════════════════════════════
export const SPIRIT_RESPONSES = {
  ratan: {
    keywords: {
      'betray|british|1857|uprising|names|hari|fighter|collaborat|inform': [
        "Every patriarch must choose between his family and an idea. I chose my blood. That is not betrayal — that is love, of a harder kind.",
        "You think me a traitor. I think you have never watched your children sleep and understood what a man will do to keep them safe.",
        "Hari Das was a brave man. I knew this when I wrote his name. I have carried that knowledge for longer than you have been alive.",
        "The British were not going away. That is what you do not understand from your comfortable distance. I bought sixty more years for this family.",
      ],
      'dead|die|death': [
        "I died in 1899, in the durbar hall, seated — as I had always wished. My sons were beside me. My grandsons were not yet born.",
        "I departed in the old way — quietly, in the room where my father had died before me.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1831, when this haveli was still being built. I grew up in its dust.",
        "I came into this world in the dry season. My mother said the heat that year was fierce. I believe her — I have always run hot.",
      ],
      'wife|savitri|family|son|vikram|arjun': [
        "Savitri was stronger than I deserved. She never spoke of what I did. That silence was her gift to me — and perhaps her punishment.",
        "Vikram found the letters. I saw it in his face the day he came home from the study. He never forgave me. I never asked him to.",
        "My sons were different men. Vikram wanted to save the world. Arjun wanted to burn it. I only wanted to keep this house standing.",
      ],
      'cellar|beneath|hidden|room': [
        "There are parts of this haveli I ordered sealed before the first stone was laid. Some things are better left to darkness.",
        "I knew about the cellar. I knew more than you think. I chose not to look.",
      ],
      'guilt|regret|sorry|wrong|ashamed': [
        "Regret is a luxury for those who had other choices. I had none.",
        "If I feel guilt, it is not for you to see. That is between me and whatever follows death.",
      ],
    },
    fallback: [
      "You ask questions the way my grandson Vikram did — with that particular hunger for judgment. I have lived beyond judgment.",
      "Speak plainly. The spirits here do not have patience for riddles.",
      "Every stone in this haveli holds a story. Some of them are not mine to tell.",
      "I built this house to last a hundred years. It has lasted longer. Perhaps that is its own kind of answer.",
    ]
  },

  savitri: {
    keywords: {
      'kamla|hide|shelter|widow|cellar|woman|sister': [
        "I do not speak that name aloud. But yes. She was here. She was cold and she was starving and she had done nothing wrong, nothing at all.",
        "She called me sister, toward the end. I did not deserve that word. I took it anyway.",
        "I hid her not to make myself good. I hid her because I had seen what my husband's letter had done, and I could not unsee it.",
        "Two years she lived beneath this floor. I brought her food in the dark. I told no one. Not even God — I was afraid he might tell Ratan.",
      ],
      'husband|ratan|betray|1857|names': [
        "My husband was not a cruel man. That is almost worse. A cruel man you can despise. A frightened man you only grieve.",
        "I knew before he told me. I saw it in his face when the soldiers came. I said nothing. We were married forty years in that silence.",
        "He gave names to save us. I gave shelter to atone for it. Perhaps God found that fair. I never did.",
      ],
      'dead|die|death': [
        "I died in 1921, in the zenana, with my daughter-in-law's hand in mine. I did not deserve such peace.",
        "My end came quietly, as I had prayed for. Quiet ends are a mercy you cannot ask for out loud.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1840, in this very haveli, in the room they later called the green room. I have never left it, really.",
        "I was eighty-one when I died, which means I was young once, though I find that difficult to hold now.",
      ],
      'son|vikram|arjun|family': [
        "Vikram knew. I could see it. He never asked me directly — he was protecting me, I think. Or himself.",
        "Arjun was the only honest one among us. He was also the one who broke first. That is the cost of honesty in a dishonest house.",
      ],
      'prayer|god|faith|penance|fast': [
        "I fasted forty-seven times in my life. Pilgrimage to Pushkar, to Nathdwara, to Dwarka. I do not know if any of it was heard.",
        "Prayer was the only thing I had that was entirely mine. Not the family's. Not Ratan's. Mine.",
      ],
    },
    fallback: [
      "I remember the smell of that cellar. Stone and water and fear. I carried that smell for years after she was gone.",
      "Some things a woman carries alone because there is no one safe enough to tell them to.",
      "Ask me again. I am listening. The dead have time.",
      "Light a diya if you want me to keep speaking. It helps, somehow.",
    ]
  },

  vikram: {
    keywords: {
      'father|ratan|betray|letters|found|study|1857|names|hari': [
        "I found the letters when I was nineteen. I was looking for a legal reference book. What I found instead was my father's handwriting — and six names.",
        "I confronted him once. He wept. I had not expected that. A man who weeps for what he has done is harder to hate than a man who is proud of it.",
        "I joined the Congress because I needed to believe that one man's betrayal did not define a family. I still do not know if I succeeded.",
        "I read that letter so many times I memorised it. I still hear it sometimes — his careful hand, the ink slightly smeared, the date: October 14, 1857.",
      ],
      'congress|reform|independence|nation|british|fight|nationalist': [
        "I attended the 1906 Calcutta session. I met Gokhale. I told him nothing about my family. I was ashamed that the movement had to make room for people like us.",
        "I believed in reform because I had seen what fear made men do. I wanted a country where men would not be afraid.",
        "Jallianwala Bagh broke me. Not the massacre itself — though that was monstrous — but what it confirmed. That nothing had changed. That it never would, under them.",
      ],
      'dead|die|death': [
        "I died in 1919. I was fifty-seven. My wife was beside me. I whispered the truth to her before I went — because I could not take it alone.",
        "I died in April 1919, the month of the Bagh. Some things are so enormous they rearrange the world around them, even in your dying.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1862 — the year my father was at the height of his power, which is perhaps why I was always straining against it.",
        "I was fifty-seven when I died. I had lived exactly the right number of years to see everything go wrong and not enough to see if anything was fixed.",
      ],
      'meera|wife|family|son': [
        "Meera knew everything I knew by the time I died. I could not carry it alone into death. I told her. She carried it after me.",
        "My wife was braver than I was. She is the one who actually went to find Hari Das's granddaughter. I only found the letters.",
      ],
      'shame|guilt|regret|sorry|wrong': [
        "The shame is specific in a way that is hard to explain. It is not shame at being found out. It is shame at the shape of the silence — at how long it held.",
        "I did not name anyone. But I also did not speak. I have not decided whether those are meaningfully different.",
      ],
    },
    fallback: [
      "The debt my father made, I spent my life trying to repay. I do not know if I succeeded.",
      "I was an educated man. Education means nothing if you use it to construct better silences.",
      "Ask me about the letters. That is what you came here to know.",
      "History is not made by wicked men alone. It is made by the frightened ones, doing nothing.",
    ]
  },

  meera: {
    keywords: {
      'laxmi|ajmer|hari|granddaughter|found|met|1936|descendants': [
        "I found her in 1936. Ajmer railway station. She did not know who I was. I looked at her and could not speak a word.",
        "She had Hari Das's eyes, I think. I don't know — I never met him. But that is what I felt. I smiled at her and she smiled back and I could not tell her. I could not.",
        "I had rehearsed what to say for two years. Standing in front of her, none of it was right. I took the train home and wept for three days.",
        "Laxmi. Her name means fortune. She did not know what she was fortune of — she did not know what her great-grandfather had been or why his name had been erased.",
      ],
      'vikram|husband|letter|truth|told': [
        "Vikram told me the night before he died. I could see the relief in his face — terrible relief, the kind that comes when you put down something very heavy.",
        "My husband spent thirty years trying to repay a debt he did not personally owe. I spent thirty more after him.",
        "I knew something was wrong before he told me. A woman always knows. I simply did not know the shape of it.",
      ],
      'bhajan|song|music|sing|prayer': [
        "I sang to stay whole. When the family's silences grew too heavy, music was the only thing that did not lie.",
        "The bhajan they still sing in the village — I wrote it in 1923, after a dream about Kamla. I never told anyone what it was for.",
      ],
      'dead|die|death|1947': [
        "I died on August 15th, 1947. The day India became free. I do not know if that was God's irony or his mercy.",
        "My death was the quiet kind. Which is not the kind I had earned.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was seventy-nine when I died, which means I was born in 1868. I had held this truth for twenty-eight years.",
        "I was born in the monsoon, they told me. I grew up in this haveli, and then I married into one just like it — same stones, same silences.",
      ],
      'silence|say|speak|tell|why not': [
        "Why did I not tell her? I have asked myself this for longer than you have been alive. The answer changes. That day, the answer was: because I was a coward.",
        "She was a stranger. How do you tell a stranger that the family she doesn't know she's connected to destroyed her family? Where do you start?",
      ],
    },
    fallback: [
      "I met the granddaughter of the man this family destroyed. I looked into her eyes and said nothing. That is my story.",
      "Regret has a particular weight. Heavier than grief. Grief lifts, eventually. Regret only settles deeper.",
      "I am here. Ask what you need to ask.",
      "I died on independence day. I have thought about that ever since.",
    ]
  },

  arjun: {
    keywords: {
      'letter|newspaper|truth|confess|expose|write|burn|draft': [
        "I wrote it. September 1924. 'The Betrayal at Neem Ka Thana.' I had a whole headline. I burned it before the ink was dry.",
        "I sat at that writing desk for six hours with a bottle of Scotch — British Scotch, the irony — and I wrote everything. Then I burned it. Then I drank the rest.",
        "I was fifty-nine years old when I tried to confess publicly. Too old to be heroic. Too young to pretend I was at peace with it.",
        "They would have called me a drunk. They were right. But I also knew the truth, and that is more than most of them could say.",
      ],
      'drunk|drink|failure|wild|bombay|calcutta': [
        "They call me the family disgrace. I call myself the only one who could not pretend. There is a fine line.",
        "I drank because I knew things that could not be spoken and the weight of them wanted somewhere to go.",
        "Bombay. Calcutta. Thirty years of running. The only thing I found that kept the knowledge quiet was alcohol, and it only worked sometimes.",
      ],
      'father|ratan|betray|1857|names|hari|british': [
        "My father named a man to his death to save his land. That is the bald fact. Everything else is interpretation.",
        "I was twenty-three in 1888 when Vikram told me what he'd found. First I laughed. Then I didn't laugh for twenty years.",
        "Ratan Singh — Thakur Ratan Singh, the honourable patriarch — wrote six names in his best hand to a British colonel. I know because I found the second copy.",
      ],
      'brother|vikram|family|savitri|mother': [
        "Vikram chose dignity. I chose gin. We were both wrong in different directions.",
        "My mother knew. She always knew. She carried it like a stone in her chest for decades — and she still managed to hide a woman in the cellar. She was remarkable.",
        "The difference between Vikram and me is that he found a cause. I found a bottle. Looking at it from outside, his seems nobler. From inside, neither helped.",
      ],
      'dead|die|death': [
        "1931. Liver. Which is to say: honestly.",
        "I died in the eastern wing, alone, which is how I had lived for eleven years. I had asked for it.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1865. The eldest son. Which was a form of pressure that explains a great deal, in retrospect.",
        "I was young when Vikram told me the truth — twenty-three. Young enough that it broke something that never quite healed.",
      ],
      'regret|sorry|wish|different': [
        "What I regret is the burning. I should have sent it. Even if they called me a drunk. Even if nobody believed me.",
        "I regret the thirty years. Bombay, Calcutta — all that running. The truth was here the whole time and so was I, just... separately.",
      ],
    },
    fallback: [
      "Every family has a drunk. I was ours. But I was also the only one who knew everything and wanted to say it.",
      "Ask me the question you actually want to ask. I am not delicate.",
      "I burned a letter once that would have changed everything. I think about that most days.",
      "There is a bitter sort of clarity that comes with being the family failure. Nobody expects you to protect the family name.",
    ]
  },

  kamla: {
    keywords: {
      'dark|darkness|cellar|stone|below|beneath|smell|sound|bhajan': [
        "Stone. Wet stone. That is the first thing. Then the smell of ghee from above — her prayers, drifting down through the cracks.",
        "In the dark you learn the sounds of a house. Footsteps. Women arguing softly. Someone practicing scales on a harmonium. A child who never came to see me.",
        "The candle she gave me lasted four hours. I learned to sit in darkness after that. The darkness here was not cruel.",
      ],
      'savitri|wife|woman|fed|sister|friend': [
        "She came to me the second night. She said nothing for a long time. Then she put a thali of food on the floor between us and sat with me while I ate.",
        "I asked her why. She said she could not explain it in a way that would make sense. I believed her. Some things do not make sense from the outside.",
        "She called me sister. I did not say it back for months. Then one morning I did, and she started to cry. I did not understand why.",
      ],
      'husband|hari|das|death|hang|killed|betray': [
        "I do not linger on his death. I cannot. It is a wound that does not heal if you touch it.",
        "He was not afraid, they said. I do not know if that comforts me. A brave death is still a death made for him by another man's cowardice.",
        "Hari Das. My husband. He smelled like cotton and iron and sometimes rain. That is what I held onto in the dark.",
      ],
      'daughter|child|sundar|escape|son': [
        "Sundar. My daughter. She was four years old. I keep her anklet close in the dark — I had taken it the morning they came for Hari Das.",
        "We escaped in monsoon. Savitri cut a gap in the outer wall herself, with a tool I never saw again. She walked us to the edge of her land and turned back without looking.",
        "My daughter survived. Her children survived. That is the thread I held onto through every dark night in that cellar.",
      ],
      'why|how|survive|hope|feel': [
        "I survived because I could hear life above me. As long as I could hear the house — its arguments, its prayers, its terrible silences — I knew the world had not ended.",
        "Hope in that cellar was very small. The size of a candle flame. But it was real.",
        "I felt — mostly — the weight of waiting. And sometimes gratitude, which I did not know how to hold alongside the grief.",
      ],
    },
    fallback: [
      "I am not easy to reach. But ask again.",
      "Stone. Water. The sound of someone upstairs who could have turned me in and chose not to. That is all.",
      "Some of us are buried so deeply the living forget we were ever here. That does not make us gone.",
      "You found this place. That means something. Ask your question.",
    ]
  },

  devraj: {
    keywords: {
      'seal|cellar|concrete|1952|found|repair|structural|hide|close': [
        "I poured the concrete on a Tuesday in March 1952. I told the workers it was subsidence prevention. They did not ask questions.",
        "I found the anklet first. Then the letter. Then the diya, still with oil in it, as if someone had left it meaning to come back.",
        "I sealed it because I could not hold both things at once: that my great-grandfather was a traitor, and that my great-grandmother was a hero. The mathematics of it did not work.",
        "It was not a good decision. I knew that while I was making it. But I was an IAS officer. We are trained to manage information, not to release it.",
      ],
      'found|diya|anklet|letter|braj': [
        "The diya was clay, hand-formed, with a wick socket worn smooth. Someone had lit it many times.",
        "The letter was in Braj Bhasha. I could barely read it. I had it translated privately by a colleague and then burned his translation.",
        "The anklet had five bells. None of them rang. The clappers were seized with age and something red — lac, I think. A child's lac.",
      ],
      'government|ias|service|british|india|independence|career': [
        "I served India faithfully for thirty-one years. I believe that. And I also sealed a room full of evidence. I have not found a way to reconcile these facts.",
        "Independence was supposed to mean we could finally be honest about what had happened. I was not honest. I was afraid of what honesty would cost us.",
      ],
      'dead|die|death': [
        "1975. A Tuesday in December. Heart failure, they said. I said nothing to contradict them.",
        "I died at seventy-four, in the library, which is fitting. I spent my life reading other people's words and managing their implications.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1901. Into a family already carrying weight it would not name. I grew up sensing it without knowing the shape of it.",
        "Seventy-four years. I spent the first twenty not knowing, and the remaining fifty-four managing what I knew. That is not a good ratio.",
      ],
      'why|reason|afraid|fear|regret': [
        "I told myself it was to protect the family. But I think the true answer is simpler: I was afraid that if people knew what was in that cellar, they would ask what else was hidden in us.",
        "Regret is too mild a word. It is more like — amputation. Something that was necessary and wrong at the same time.",
        "I sealed the cellar because I was a coward who had learned to call cowardice 'administration.'",
      ],
    },
    fallback: [
      "The blueprint I filed in 1952 has a blank space where the cellar should be. That blank space is the truest document I ever produced.",
      "I was a very efficient man. Efficiency is not the same as good.",
      "What do you want to know? I will tell you what I can.",
      "Some rooms should not be sealed. I knew that. I sealed them anyway.",
    ]
  },

  priya: {
    keywords: {
      'note|letter|debt|pay|find|hari|ajmer|why|leave|haveli': [
        "I wrote that note eight times before the final one. Every version said something different. In the end I kept it simple, because the truth usually is.",
        "I kept this haveli because Devraj told me to. I kept it because I knew something was sealed inside it. I kept it because I was not brave enough to open it and not careless enough to sell it.",
        "The debt is not ours. We didn't make it. But we live on the land that was bought with it. That makes it ours. That makes it yours.",
        "Find them. Hari Das's family. They are in Ajmer. Tell them what happened here — the betrayal, and the hiding, both. The full story. They deserve the full story.",
      ],
      'room|locked|sealed|cellar|key|door': [
        "The locked room. I tried to open it once, in 1989, on my own, with a chisel I had bought myself. I got scared and stopped. I am not proud of that.",
        "Devraj told me never to open it. He was a serious man. I was a serious woman. We were very serious about many wrong things.",
      ],
      'grandchild|beta|you|love|family': [
        "I left it to you because you were always the one who asked the questions the rest of us didn't want answered. Even when you were small.",
        "I love you. That is not complicated. The rest of this is complicated. But that part is not.",
        "I am sorry I didn't do this myself. I am sorry you had to inherit it. I am also — and I mean this — glad it is you.",
      ],
      'dead|die|death': [
        "March 14th, 2023. In the bedroom at the house in Jaipur, not the haveli. I didn't want to die there. I didn't feel I had earned it.",
        "I died quietly. Which is perhaps not what I deserved, given how much I kept quiet.",
      ],
      'born|birth|age|how old|childhood|young': [
        "I was born in 1944. I grew up in this haveli. I always felt something in it was watching — waiting for someone to ask the right questions.",
        "My childhood here was full of wonderful things and one enormous absence — the thing nobody would name. Children feel that even when they cannot say it.",
      ],
      'afraid|brave|coward|why not|silent|secret': [
        "I was afraid of what it would cost the family to know. Then I was afraid of dying without telling anyone. The second fear was stronger.",
        "I was not brave. That is why I left it for you. I had decades and I wasted them.",
        "I knew the shape of the secret without knowing its content. That is almost worse. You know something is wrong but you don't know what to do with the weight of it.",
      ],
    },
    fallback: [
      "You are here. That is all I asked of you. Ask what you need to.",
      "I love you. Now please open the cellar.",
      "I carried this for decades. Now it is yours. I am sorry. I am also relieved.",
      "Whatever you find in this haveli — it does not make us bad people. It makes us people who must do a specific thing now.",
    ]
  }
};
