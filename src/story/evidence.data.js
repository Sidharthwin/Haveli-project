// ═══════════════════════════════════════════════════════════
// EVIDENCE — eight pieces of the truth, one per character.
// When a séance exchange (question + answer) contains any of the
// keywords, the character's evidence item is unearthed.
// ═══════════════════════════════════════════════════════════
export const EVIDENCE = {
  ratan: {
    keywords: ['1857', 'uprising', 'british', 'betray', 'names', 'hari', 'fighter', 'collaboration'],
    ev: { id: 'letter', icon: '📜', name: 'Ratan Singh\'s Letter to Col. Ashton', desc: '1857. Names listed in ink that still bleeds.', detail: 'A letter dated October 14, 1857, addressed to Colonel R.H. Ashton of the East India Company. In a careful hand, Thakur Ratan Singh lists six names — freedom fighters sheltering in the district. The last name on the list is "Hari Das, weaver, Neem Ka Thana." Each name is followed by a location. Each location was raided within three days.' }
  },
  savitri: {
    keywords: ['kamla', 'woman', 'cellar', 'hide', 'shelter', 'hari', 'widow', 'secret'],
    ev: { id: 'bindi', icon: '🔴', name: 'Kamla\'s Bindi Box', desc: 'Red clay. Found behind a stone in the zenana wall.', detail: 'A small clay container, the size of a thumb. Inside, dried red powder — sindoor — and a folded note in Braj Bhasha that translates: "She fed me from her own plate. She called me sister. I do not know why the wife of the man who killed my husband chose to save me. I have stopped asking God to explain." No name is signed.' }
  },
  vikram: {
    keywords: ['letters', 'found', 'study', 'father', 'betray', 'congress', 'ashamed', 'confronted'],
    ev: { id: 'diary', icon: '📔', name: 'Vikram\'s Congress Diary', desc: '1905–1919. The first entry mentions "the sin of my blood."', detail: 'A leather-bound diary. The first entry, January 1, 1905, reads: "I joined the Congress today not to serve India alone but to repay a debt I did not incur but must honour. My father named a man to his death. I will spend my life trying to build what men like that destroyed. It may not be enough. It will have to be." The rest of the diary is filled with meeting notes, speeches, names of other nationalists. His handwriting gets smaller toward the end.' }
  },
  meera: {
    keywords: ['laxmi', 'ajmer', 'found', 'granddaughter', 'hari', 'descendants', 'met', '1936'],
    ev: { id: 'photograph', icon: '🖼️', name: 'Photograph — Two Women, 1936', desc: 'Ajmer railway station. One is Meera. Who is the other?', detail: 'A sepia photograph. Two women stand on a railway platform — the sign reads AJMER JN. One is identifiable as Meera Devi from other family photographs. The other woman is younger, perhaps 30, with dark eyes and a plain cotton sari. On the back, in Meera\'s handwriting: "Laxmi. Hari Das ki poti. I looked at her and could not speak. I smiled instead. She did not know who I was. I could not tell her. Forgive me." The photograph has been folded and unfolded many times.' }
  },
  arjun: {
    keywords: ['letter', 'newspaper', 'truth', 'expose', 'burned', 'drunk', 'wrote', 'confess'],
    ev: { id: 'charred', icon: '🖤', name: 'Charred Newspaper Draft', desc: 'Half-burned. "The Betrayal at Neem Ka Thana —" and then ash.', detail: 'A sheet of paper, burned at the edges, with a headline in English: "The Betrayal at Neem Ka Thana: A Confession." The article begins: "I am the son of Thakur Ratan Singh Chaudhary. My father was not an honourable man. In 1857 he—" The rest is ash. The date at the top reads September 1924. Arjun was 59 years old when he wrote this and could not finish it.' }
  },
  kamla: {
    keywords: ['dark', 'smell', 'sound', 'bhajan', 'stone', 'light', 'hidden', 'stay', 'cellar'],
    ev: { id: 'anklet', icon: '💛', name: 'Child\'s Anklet — Brass', desc: 'Too small for an adult. Found in the sealed cellar in 1952.', detail: 'A small brass anklet — payal — with five tiny bells that no longer ring, their clappers seized with age. It is sized for a child of perhaps three or four years. Kamla\'s records, pieced together from census fragments, show she had a daughter, Sundar, born 1853. Sundar\'s name disappears from all records after 1857. The anklet still has traces of red lac on the inner band — the colour mothers paint their daughters\' feet for festivals.' }
  },
  devraj: {
    keywords: ['cellar', 'sealed', 'concrete', 'found', '1952', 'diya', 'letter', 'anklet', 'repair'],
    ev: { id: 'blueprint', icon: '📐', name: 'Haveli Blueprint — 1952 Revision', desc: 'The cellar room is whited out. The revised plan shows only "storage."', detail: 'An architectural survey of the haveli, filed with the municipal office in 1952, signed by Devraj Singh Chaudhary. Compared to the 1891 original plan, one room has been removed from the basement level — a small chamber behind the grain storage, accessible only through a secondary stone passage. In the 1952 plan, this space is simply missing. In the margin, in Devraj\'s hand: "structural infill — not habitable." The 1891 plan shows the room clearly, with ventilation, a water point, and a bedding alcove.' }
  },
  priya: {
    keywords: ['note', 'debt', 'locked', 'room', 'told', 'knew', 'why', 'leave', 'haveli'],
    ev: { id: 'note', icon: '✉️', name: 'Priya\'s Final Note to You', desc: '"The haveli holds a debt. Find it. Pay it."', detail: 'Written the night before she died, on the back of a electricity bill. In full it reads: "Beta — I have kept this house because I was told to and because some part of me knew it wanted to be kept. There is a room beneath this haveli that has been sealed since before I was born. I was told it was structural. I knew it was a lie. I was not brave enough to open it. You are. The debt is not ours but it belongs to us. Find the family of Hari Das. They are in Ajmer still, I believe. Tell them what happened here. Then this house will be free. Then we will be free. — Dadi."' }
  }
};
