// Words of The Cage. Tasks and hints are interface words; doors −4 and 1 are named as the script names them.
export const TITLE = ['The Cage', 'पिंजरा'];
export const NAMES = [['Drop', 'नीचे'], ['Empty rack', 'ख़ाली रैक'], ['Old rail', 'पुरानी रेल'], ['Nothing to pull', 'हटाने को कुछ नहीं'], ['The other way', 'उल्टी तरफ़'],
    ['Three doors', 'तीन दरवाज़े'], ['Bags', 'थैलियाँ'], ['Mixed bags', 'मिली-जुली थैलियाँ'], ['Two sacks', 'दो बोरियाँ'], ['Bunches', 'गुच्छे']];
export const TASK = {
  1: [['Take the cage down to door −3.', 'पिंजरे को −3 वाले दरवाज़े तक उतारिए।']],
  2: [['Bring the cage up to door −1. There is nothing left to hang.', 'पिंजरे को −1 वाले दरवाज़े तक ऊपर लाइए। टाँगने को कुछ नहीं बचा।']],
  3: [['Reach door 2 with exactly 4 things on the rail.', '2 वाले दरवाज़े तक पहुँचिए। रेल पर ठीक 4 चीज़ें रहें।']],
  4: [['Reach door 5. The box has only tied pairs.', '5 वाले दरवाज़े तक पहुँचिए। डिब्बे में सिर्फ़ बँधी जोड़ियाँ हैं।']],
  5: [['Reach door −5. The box has only tied pairs.', '−5 वाले दरवाज़े तक पहुँचिए। डिब्बे में सिर्फ़ बँधी जोड़ियाँ हैं।']],
  6: [['Parcels for −4, 2 and −1, in any order. Shortest trip?', 'पार्सल: −4, 2 और −1, किसी भी क्रम में। सबसे छोटा रास्ता?']],
  7: [['Take the cage down to door −5.', 'पिंजरे को −5 वाले दरवाज़े तक उतारिए।'],
    ['Vahida hangs one more bag: −7. Now reach door −1.', 'वहीदा ने एक थैली और टाँग दी: −7। अब −1 वाले दरवाज़े तक पहुँचिए।'],
    ['One bag, one stone. Reach door 0.', 'एक थैली, एक पत्थर। 0 वाले दरवाज़े तक पहुँचिए।']],
  8: [['Bring the cage up to door −1.', 'पिंजरे को −1 वाले दरवाज़े तक ऊपर लाइए।']],
  9: [['Pull off the small sack and see where the cage stops.', 'छोटी बोरी हटाइए और देखिए, पिंजरा कहाँ रुकता है।'],
    ['The small sack is back on. Pull off the big one, and chalk where the cage will stop.', 'छोटी बोरी फिर टँग गई। अब बड़ी हटाइए, और चॉक से बताइए, पिंजरा कहाँ रुकेगा।']],
  10: [['Reach door −1.', '−1 वाले दरवाज़े तक पहुँचिए।']],
};
export const HINTS = {   // levels 7 and 9 have a list for each step: a hint must be true for the board as it stands
  1: [['Each stone takes the cage down one floor.', 'हर पत्थर पिंजरे को एक मंज़िल नीचे ले जाता है।'], ['From 1 down to −3: count the floors.', '1 से −3 तक कितनी मंज़िलें हैं, गिनिए।'], ['Four floors down, so hang 4 stones.', 'चार मंज़िल नीचे, इसलिए 4 पत्थर टाँगिए।']],
  2: [['Nothing to hang. But something can come off.', 'टाँगने को कुछ नहीं। पर कुछ हट तो सकता है।'], ['A stone is pulling down. What happens when it goes?', 'पत्थर नीचे खींच रहा है। वह हटे तो क्या होगा?'], ['Up 3 floors: pull off 3 stones.', '3 मंज़िल ऊपर: 3 पत्थर हटाइए।']],
  3: [['Four things, and 2 more balloons than stones.', 'चार चीज़ें, और गुब्बारे पत्थरों से 2 ज़्यादा।'], ['3 balloons and 1 stone.', '3 गुब्बारे और 1 पत्थर।'], ['Hang 1 balloon, pull off 2 stones.', '1 गुब्बारा टाँगिए, 2 पत्थर हटाइए।']],
  4: [['Hang one pair. Does the cage move?', 'एक जोड़ी टाँगिए। पिंजरा हिला?'], ['A pair adds nothing, but it brings a stone you can pull off.', 'जोड़ी से मंज़िल नहीं बदलती, पर हटाने को एक पत्थर मिल जाता है।'], ['Hang 2 pairs, then pull off 2 stones.', '2 जोड़ियाँ टाँगिए, फिर 2 पत्थर हटाइए।']],
  5: [['A pair brings a stone, and also a balloon.', 'जोड़ी में पत्थर भी है और गुब्बारा भी।'], ['Pulling off a balloon takes the cage down.', 'गुब्बारा हटे, तो पिंजरा नीचे जाता है।'], ['Hang 2 pairs, then pull off 2 balloons.', '2 जोड़ियाँ टाँगिए, फिर 2 गुब्बारे हटाइए।']],
  6: [['The box has stones only. Which trip will cost you stones?', 'डिब्बे में सिर्फ़ पत्थर हैं। किस तरफ़ जाने में पत्थर लगेंगे?'], ['Go up first, while there are stones to pull off.', 'पहले ऊपर जाइए, जब तक हटाने को पत्थर हैं।'], ['Order: 2, then −1, then −4.', 'क्रम: 2, फिर −1, फिर −4।']],
  7: [
    [['Each bag pulls down 2.', 'हर थैली 2 नीचे खींचती है।'], ['From 1 down to −5 is 6 floors. How many bags?', '1 से −5 तक 6 मंज़िल नीचे। कितनी थैलियाँ?'], ['Three bags, 2 down each: hang 3.', 'तीन थैलियाँ, हर एक 2 नीचे: 3 टाँगिए।']],
    [['−3: three bags taken off. −2: each bag pulls down 2.', '−3: तीन थैलियाँ हटीं। −2: हर थैली 2 नीचे खींचती है।'], ['From −7 up to −1 is 6 floors. One bag off: how many floors up?', '−7 से −1 तक 6 मंज़िल ऊपर। एक थैली हटी, तो कितनी मंज़िल ऊपर?'], ['One bag off, 2 up. Pull off 3 bags.', 'एक थैली हटी, 2 ऊपर। 3 थैलियाँ हटाइए।']],   // the first is § chapter 2
    [['One bag with one stone holds the cage at −1. What if it goes?', 'एक पत्थर की एक थैली से पिंजरा −1 पर है। वह हटे तो?'], ['Pull off the bag: 1 floor up.', 'थैली हटाइए: 1 मंज़िल ऊपर।']] ],
  8: [['How many floors up is it from −8 to −1?', '−8 से −1 तक कितनी मंज़िल ऊपर जाना है?'], ['Seven. Make 7 from 2s and 3s.', 'सात। 2 और 3 से 7 बनाइए।'], ['2 + 2 + 3: pull off two small bags and one big one.', '2 + 2 + 3: दो छोटी थैलियाँ और एक बड़ी हटाइए।']],
  9: [
    [['The sacks are sealed. But the cage can tell you what is inside.', 'बोरियाँ बंद हैं। पर अंदर क्या है, यह पिंजरा बता सकता है।'], ['Pull off the small sack, then press Go.', 'छोटी बोरी हटाइए, फिर चलाइए।']],
    [['The chalk mark shows where the cage stopped. How far did it rise?', 'चॉक का निशान बताता है, पिंजरा कहाँ रुका था। वह कितना ऊपर गया था?'], ['That is the number of stones in it. What must the big one hold?', 'उसमें उतने ही पत्थर हैं। तो बड़ी में कितने होंगे?'], ['Balloons, less the stones in the small sack: that is the floor.', 'गुब्बारों में से छोटी बोरी के पत्थर घटाइए: वही मंज़िल।']] ],
  10: [['Up in 3s, down in 5s.', 'ऊपर 3-3, नीचे 5-5।'], ['5 floors down, 10 floors down, 15 floors down: which is one more than a jump of 3s?', '5, 10 या 15 नीचे: इनमें से कौन 3 के पहाड़े से ठीक 1 ज़्यादा है?'], ['3 bunches up (9), 2 bags down (10).', '3 गुच्छे ऊपर (9), 2 थैलियाँ नीचे (10)।']],
};
export const WHY = {
  1: ['Stones on: down.', 'पत्थर जोड़े: नीचे।'],
  2: ['The stones were pulling down. Take them away, and the cage rises.', 'पत्थर नीचे खींच रहे थे। वे हटे, तो पिंजरा ऊपर।'],
  3: ['3 balloons pull up, 1 stone pulls down: 3\u00a0−\u00a01\u00a0=\u00a02.', '3 गुब्बारे ऊपर खींचते हैं, 1 पत्थर नीचे: 3\u00a0−\u00a01\u00a0=\u00a02।'],
  4: ['A pair changes nothing, but it gives you a stone to take away.', 'जोड़ी से मंज़िल नहीं बदलती, पर हटाने को पत्थर मिल जाता है।'],
  5: ['Taking a balloon away does what adding a stone does.', 'गुब्बारा हटाना, पत्थर जोड़ने जैसा ही काम करता है।'],
  6: ['Stones off: up. Stones on: down. The order decides how far you travel.', 'पत्थर हटे: ऊपर। पत्थर जुड़े: नीचे। रास्ता कितना लंबा होगा, यह क्रम से तय होता है।'],
  7: ['Three bags off, and each one pulled down 2: up 6. One bag of one stone off: up 1.', 'तीन थैलियाँ हटीं, हर एक 2 नीचे खींचती थी: 6 ऊपर। 1 पत्थर की 1 थैली हटी: 1 ऊपर।'],
  8: ['Two bags of 2 and one bag of 3 came off: 4\u00a0+\u00a03\u00a0=\u00a07 floors up.', '2 की दो थैलियाँ और 3 की एक थैली हटी: 4\u00a0+\u00a03\u00a0=\u00a07 मंज़िल ऊपर।'],
  9: ['You found what was inside without opening it.', 'आपने बोरी खोले बिना जान लिया कि अंदर कितने पत्थर हैं।'],
  10: ['Three 3s up is 9, two 5s down is 10: one floor below 0.', '3 बार 3 ऊपर यानी 9, 2 बार 5 नीचे यानी 10: 0 से 1 मंज़िल नीचे।'],
};
export const SACK = {   // level 9: what the sums say after a guess that did not come true
  all: ['Both on', 'दोनों टँगीं'], small: ['Small off', 'छोटी हटी'], big: ['Big off', 'बड़ी हटी'],
};
export const THING = {   // the word on its plate, its full name
  b: [['Balloon', 'गुब्बारा'], ['a balloon', 'गुब्बारा']], s: [['Stone', 'पत्थर'], ['a stone', 'पत्थर']], pair: [['Tied pair', 'बँधी जोड़ी'], ['a tied pair: 1 balloon and 1 stone', 'बँधी जोड़ी: 1 गुब्बारा और 1 पत्थर']],
  bag1: [['Bag of 1', '1 की थैली'], ['a bag of 1 stone', '1 पत्थर की थैली']], bag2: [['Bag of 2', '2 की थैली'], ['a bag of 2 stones', '2 पत्थर की थैली']], bag3: [['Bag of 3', '3 की थैली'], ['a bag of 3 stones', '3 पत्थर की थैली']], bag5: [['Bag of 5', '5 की थैली'], ['a bag of 5 stones', '5 पत्थर की थैली']],
  bunch3: [['Bunch of 3', '3 का गुच्छा'], ['a bunch of 3 balloons', '3 गुब्बारों का गुच्छा']], small: [['Small sack', 'छोटी बोरी'], ['the small sealed sack', 'छोटी बंद बोरी']], big: [['Big sack', 'बड़ी बोरी'], ['the big sealed sack', 'बड़ी बंद बोरी']],
};
export const DOOR = {   // what a door that nobody lit has behind it
  '-4': ["Pakka's 61 lost umbrellas.", 'पक्का की 61 खोई छतरियाँ।'], 1: ["Vahida's secret swing.", 'वहीदा का छुपा झूला।'],
};
