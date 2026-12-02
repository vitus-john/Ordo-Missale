import { LiturgicalColor } from './vestments';
import type { ScriptureRefSpec } from '../lib/scriptureCitation';
import { resolveEternalPropers } from '../lib/eternalLectionary';

export type LiturgicalSeason =
  | 'Advent'
  | 'Christmas'
  | 'Ordinary Time'
  | 'Lent'
  | 'Holy Week'
  | 'Easter';

export type CelebrationRank =
  | 'Solemnity'
  | 'Sunday'
  | 'Feast'
  | 'Memorial'
  | 'Optional Memorial'
  | 'Feria';

export interface MassReading {
  label: string;
  citation: string;
  introRubric: string;
  paragraphs: string[];
  closingDialogue: string;
  scriptureRef?: ScriptureRefSpec;
  dynamicCitation?: boolean;
}

export interface ResponsorialPsalm {
  citation: string;
  response: string;
  stanzas: string[];
  scriptureRef?: ScriptureRefSpec;
  dynamicCitation?: boolean;
}

export interface LiturgicalDay {
  isoDate: string;
  season: LiturgicalSeason;
  cycleLabel: string;
  weekLabel: string;
  title: string;
  rank: CelebrationRank;
  prescribedColor: LiturgicalColor;
  gloria: boolean;
  creed: boolean;
  alleluia: boolean;
  sacristyNote: string;
  entranceAntiphon: string;
  collect: string;
  firstReading: MassReading;
  psalm: ResponsorialPsalm;
  secondReading?: MassReading;
  gospelAcclamation: string;
  gospel: MassReading;
  prayerOverOfferings: string;
  communionAntiphon: string;
  prayerAfterCommunion: string;
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Anonymous Gregorian Computus for Easter Sunday
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86400000);
}

export function getFirstSundayOfAdvent(year: number): Date {
  // Nearest Sunday to Nov 30 (St. Andrew)
  const nov30 = new Date(year, 10, 30);
  const dow = nov30.getDay(); // 0 = Sun
  if (dow <= 3) return addDays(nov30, -dow);
  return addDays(nov30, 7 - dow);
}

function getRomanNumeral(num: number): string {
  const map: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, num);
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function getSundayLetter(year: number, isAdventOrAfter: boolean): 'A' | 'B' | 'C' {
  const cycleYear = isAdventOrAfter ? year + 1 : year;
  const rem = cycleYear % 3;
  if (rem === 1) return 'A';
  if (rem === 2) return 'B';
  return 'C';
}

function getSundayCycle(year: number, isAdventOrAfter: boolean): string {
  return `Year ${getSundayLetter(year, isAdventOrAfter)}`;
}

interface FixedFeastSpec {
  title: string;
  rank: CelebrationRank;
  color: LiturgicalColor;
  sacristyNote: string;
  entranceAntiphon: string;
  collect: string;
  firstReading: MassReading;
  psalm: ResponsorialPsalm;
  secondReading?: MassReading;
  gospelAcclamation: string;
  gospel: MassReading;
  prayerOverOfferings: string;
  communionAntiphon: string;
  prayerAfterCommunion: string;
}

// Retained empty override hook (all dates now resolve deterministically via Eternal Lectionary)
const CURATED_DATES: Record<string, Partial<LiturgicalDay>> = {};

const FIXED_FEASTS: Record<string, FixedFeastSpec> = {
  '01-01': {
    title: 'Mary, the Holy Mother of God',
    rank: 'Solemnity',
    color: 'white',
    sacristyNote: 'White or gold vestments. Holy Day of Obligation within the Octave of Christmas.',
    entranceAntiphon: 'Hail, Holy Mother, who gave birth to the King who rules heaven and earth for ever.',
    collect: 'O God, who through the fruitful virginity of Blessed Mary bestowed on the human race the grace of eternal salvation, grant, we pray, that we may experience the intercession of her, through whom we were found worthy to receive the author of life, our Lord Jesus Christ, your Son.',
    firstReading: {
      label: 'First Reading',
      citation: 'Numbers 6:22–27',
      introRubric: 'A reading from the Book of Numbers',
      paragraphs: [
        'The LORD said to Moses: "Speak to Aaron and his sons and tell them: This is how you shall bless the Israelites. Say to them: The LORD bless you and keep you! The LORD let his face shine upon you, and be gracious to you! The LORD look upon you kindly and give you peace! So shall they invoke my name upon the Israelites, and I will bless them."',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 67:2–3, 5, 6, 8',
      response: 'May God bless us in his mercy.',
      stanzas: [
        'May God have pity on us and bless us; may he let his face shine upon us. So may your way be known upon earth; among all nations, your salvation.',
        'May the nations be glad and exult because you rule the peoples in equity; the nations on the earth you guide.',
      ],
    },
    secondReading: {
      label: 'Second Reading',
      citation: 'Galatians 4:4–7',
      introRubric: 'A reading from the Letter of Saint Paul to the Galatians',
      paragraphs: [
        'Brothers and sisters: When the fullness of time had come, God sent his Son, born of a woman, born under the law, to ransom those under the law, so that we might receive adoption as sons.',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    gospelAcclamation: 'In the past God spoke to our ancestors through the prophets; in these last days, he has spoken to us through the Son.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Luke 2:16–21',
      introRubric: 'A reading from the holy Gospel according to Luke',
      paragraphs: [
        'The shepherds went in haste to Bethlehem and found Mary and Joseph, and the infant lying in the manger. When they saw this, they made known the message that had been told them about this child. All who heard it were amazed by what had been told them by the shepherds. And Mary kept all these things, reflecting on them in her heart.',
        'When eight days were completed for his circumcision, he was named Jesus, the name given him by the angel before he was conceived in the womb.',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'O God, who in your kindness begin all good things and bring them to fulfillment, grant to us, who find joy in the Solemnity of the holy Mother of God, that, just as we glory in the beginnings of your grace, so one day we may rejoice in its completion.',
    communionAntiphon: 'Jesus Christ is the same yesterday, today, and for ever. (Heb 13:8)',
    prayerAfterCommunion: 'We have received this heavenly Sacrament with joy, O Lord: grant, we pray, that it may lead us to eternal life, for we rejoice to proclaim the blessed ever-Virgin Mary Mother of your Son and Mother of the Church.',
  },
  '03-19': {
    title: 'Saint Joseph, Spouse of the Blessed Virgin Mary',
    rank: 'Solemnity',
    color: 'white',
    sacristyNote: 'White vestments. Gloria and Creed are recited even though this Solemnity falls within Lent.',
    entranceAntiphon: 'Behold, a faithful and prudent steward, whom the Lord set over his household. (Lk 12:42)',
    collect: 'Grant, we pray, almighty God, that by Saint Joseph’s intercession your Church may constantly watch over the unfolding of the mysteries of human salvation, whose beginnings you entrusted to his faithful care.',
    firstReading: {
      label: 'First Reading',
      citation: '2 Samuel 7:4–5a, 12–14a, 16',
      introRubric: 'A reading from the second Book of Samuel',
      paragraphs: [
        'The LORD spoke to Nathan and said: "Go, tell my servant David, \'When your time comes and you rest with your ancestors, I will raise up your heir after you, sprung from your loins, and I will make his kingdom firm. He it is who shall build a house for my name. Your house and your kingdom shall endure forever before me; your throne shall stand firm forever.\'"',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 89:2–3, 4–5, 27 and 29',
      response: 'The son of David will live for ever.',
      stanzas: [
        'The promises of the LORD I will sing forever; through all generations my mouth shall proclaim your faithfulness.',
        'He shall say of me, "You are my father, my God, the rock, my savior." Forever I will maintain my kindness toward him.',
      ],
    },
    gospelAcclamation: 'Blessed are those who dwell in your house, O Lord; they never cease to praise you.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Matthew 1:16, 18–21, 24a',
      introRubric: 'A reading from the holy Gospel according to Matthew',
      paragraphs: [
        'Jacob was the father of Joseph, the husband of Mary. Of her was born Jesus who is called the Christ. Now this is how the birth of Jesus Christ came about. When his mother Mary was betrothed to Joseph, but before they lived together, she was found with child through the Holy Spirit.',
        'Joseph her husband, since he was a righteous man, yet unwilling to expose her to shame, decided to divorce her quietly. Such was his intention when, behold, the angel of the Lord appeared to him in a dream and said, "Joseph, son of David, do not be afraid to take Mary your wife into your home. For it is through the Holy Spirit that this child has been conceived in her. She will bear a son and you are to name him Jesus, because he will save his people from their sins." When Joseph awoke, he did as the angel of the Lord had commanded him.',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'We pray, O Lord, that just as Saint Joseph served with loving care your Only Begotten Son, born of the Virgin Mary, so we may be worthy to minister with a pure heart at your altar.',
    communionAntiphon: 'Well done, good and faithful servant; come, share your master’s joy. (Mt 25:21)',
    prayerAfterCommunion: 'Defend with unfailing protection, O Lord, we pray, the family you have nourished with food from this altar, as they rejoice at the Solemnity of Saint Joseph.',
  },
  '06-29': {
    title: 'Saints Peter and Paul, Apostles',
    rank: 'Solemnity',
    color: 'red',
    sacristyNote: 'Red vestments honoring the apostolic martyrdom of Saints Peter and Paul in Rome.',
    entranceAntiphon: 'These are the ones who, living in the flesh, planted the Church with their blood; they drank the chalice of the Lord and became the friends of God.',
    collect: 'O God, who on the Solemnity of the Apostles Peter and Paul give us the noble and holy joy of this day, grant, we pray, that your Church may in all things follow the teaching of those through whom she received the beginnings of right religion.',
    firstReading: {
      label: 'First Reading',
      citation: 'Acts 12:1–11',
      introRubric: 'A reading from the Acts of the Apostles',
      paragraphs: [
        'In those days, King Herod laid hands upon some members of the Church to harm them. He had James, the brother of John, killed by the sword, and when he saw that this was pleasing to the Jews he proceeded to arrest Peter also. Peter was being kept in prison, but prayer by the Church was fervently being made to God on his behalf.',
        'On the very night before Herod was to bring him to trial, Peter, secured by double chains, was sleeping between two soldiers, while outside the door guards kept watch on the prison. Suddenly the angel of the Lord stood by him and a light shone in the cell. He tapped Peter on the side and awakened him, saying, "Get up quickly." The chains fell from his wrists.',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 34:2–3, 4–5, 6–7, 8–9',
      response: 'The angel of the Lord will rescue those who fear him.',
      stanzas: [
        'I will bless the LORD at all times; his praise shall be ever in my mouth. Let my soul glory in the LORD; the lowly will hear me and be glad.',
        'Glorify the LORD with me, let us together extol his name. I sought the LORD, and he answered me and delivered me from all my fears.',
      ],
    },
    gospelAcclamation: 'You are Peter, and upon this rock I will build my Church, and the gates of the netherworld shall not prevail against it.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Matthew 16:13–19',
      introRubric: 'A reading from the holy Gospel according to Matthew',
      paragraphs: [
        'When Jesus went into the region of Caesarea Philippi he asked his disciples, "Who do people say that the Son of Man is?" They replied, "Some say John the Baptist, others Elijah, still others Jeremiah or one of the prophets." He said to them, "But who do you say that I am?" Simon Peter said in reply, "You are the Christ, the Son of the living God."',
        'Jesus said to him in reply, "Blessed are you, Simon son of Jonah. For flesh and blood has not revealed this to you, but my heavenly Father. And so I say to you, you are Peter, and upon this rock I will build my Church, and the gates of the netherworld shall not prevail against it. I will give you the keys to the kingdom of heaven."',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'May the prayer of the Apostles, O Lord, accompany the sacrificial gift that we present to your name for consecration, and may their intercession make us devoted to you in celebration of the sacrifice.',
    communionAntiphon: 'Peter said to Jesus: You are the Christ, the Son of the living God. And Jesus replied: You are Peter, and upon this rock I will build my Church. (Mt 16:16, 18)',
    prayerAfterCommunion: 'Grant us, O Lord, who have been renewed by this Sacrament, so to live in the Church, that, persevering in the breaking of the Bread and in the teaching of the Apostles, we may be one heart and one soul, made steadfast in your love.',
  },
  '11-01': {
    title: 'All Saints',
    rank: 'Solemnity',
    color: 'white',
    sacristyNote: 'White or gold festive vestments celebrating the entire Church triumphant in heaven.',
    entranceAntiphon: 'Let us all rejoice in the Lord, as we celebrate the feast day in honor of all the Saints, at whose festival the Angels rejoice and praise the Son of God.',
    collect: 'Almighty ever-living God, by whose gift we venerate in one celebration the merits of all the Saints, bestow on us, we pray, through the prayers of so many intercessors, an abundance of the reconciliation with you for which we earnestly long.',
    firstReading: {
      label: 'First Reading',
      citation: 'Revelation 7:2–4, 9–14',
      introRubric: 'A reading from the Book of Revelation',
      paragraphs: [
        'I, John, saw another angel come up from the East, holding the seal of the living God. He cried out in a loud voice to the four angels who were given power to damage the land and the sea, "Do not damage the land or the sea or the trees until we put the seal on the foreheads of the servants of our God."',
        'After this I had a vision of a great multitude, which no one could count, from every nation, race, people, and tongue. They stood before the throne and before the Lamb, wearing white robes and holding palm branches in their hands. They cried out in a loud voice: "Salvation comes from our God, who is seated on the throne, and from the Lamb."',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 24:1bc–2, 3–4ab, 5–6',
      response: 'Lord, this is the people that longs to see your face.',
      stanzas: [
        'The LORD\'s are the earth and its fullness; the world and those who dwell in it. For he founded it upon the seas and established it upon the rivers.',
        'Who can ascend the mountain of the LORD? or who may stand in his holy place? One whose hands are sinless, whose heart is clean.',
      ],
    },
    gospelAcclamation: 'Come to me, all you who labor and are burdened, and I will give you rest, says the Lord.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Matthew 5:1–12a',
      introRubric: 'A reading from the holy Gospel according to Matthew',
      paragraphs: [
        'When Jesus saw the crowds, he went up the mountain, and after he had sat down, his disciples came to him. He began to teach them, saying: "Blessed are the poor in spirit, for theirs is the kingdom of heaven. Blessed are they who mourn, for they will be comforted. Blessed are the meek, for they will inherit the land."',
        '"Blessed are they who hunger and thirst for righteousness, for they will be satisfied. Blessed are the merciful, for they will be shown mercy. Blessed are the clean of heart, for they will see God. Blessed are the peacemakers, for they will be called children of God. Rejoice and be glad, for your reward will be great in heaven."',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'May these offerings we bring in honor of all the Saints be pleasing to you, O Lord, and grant that, just as we believe the Saints to be already assured of immortality, so we may experience their concern for our salvation.',
    communionAntiphon: 'Blessed are the clean of heart, for they shall see God. Blessed are the peacemakers, for they shall be called children of God. (Mt 5:8–10)',
    prayerAfterCommunion: 'As we adore you, O God, who alone are holy and wonderful in all your Saints, we implore your grace, so that, coming to perfect holiness in the fullness of your love, we may pass from this pilgrim table to the banquet of our heavenly homeland.',
  },
  '11-02': {
    title: 'The Commemoration of All the Faithful Departed (All Souls)',
    rank: 'Feast',
    color: 'violet',
    sacristyNote: 'Violet vestments (or Black if customary in the parish). Priests may celebrate three Masses on All Souls’ Day.',
    entranceAntiphon: 'Just as Jesus died and has risen again, so through Jesus God will bring with him those who have fallen asleep. (1 Thes 4:14)',
    collect: 'Listen kindly to our prayers, O Lord, and, as our faith in your Son, raised from the dead, is deepened, so may our hope of resurrection for your departed servants also find new strength.',
    firstReading: {
      label: 'First Reading',
      citation: 'Wisdom 3:1–9',
      introRubric: 'A reading from the Book of Wisdom',
      paragraphs: [
        'The souls of the just are in the hand of God, and no torment shall touch them. They seemed, in the view of the foolish, to be dead; and their passing away was thought an affliction and their going forth from us, utter destruction. But they are in peace.',
        'Those who trust in him shall understand truth, and the faithful shall abide with him in love: because grace and mercy are with his holy ones, and his care is with his elect.',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 23:1–3a, 3b–4, 5, 6',
      response: 'The Lord is my shepherd; there is nothing I shall want.',
      stanzas: [
        'The LORD is my shepherd; I shall not want. In verdant pastures he gives me repose; beside restful waters he leads me; he refreshes my soul.',
        'Even though I walk in the dark valley I fear no evil; for you are at my side with your rod and your staff that give me courage.',
      ],
    },
    gospelAcclamation: 'This is the will of my Father, says the Lord, that everyone who sees the Son and believes in him may have eternal life.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'John 6:37–40',
      introRubric: 'A reading from the holy Gospel according to John',
      paragraphs: [
        'Jesus said to the crowds: "Everything that the Father gives me will come to me, and I will not reject anyone who comes to me, because I came down from heaven not to do my own will but the will of the one who sent me. And this is the will of the one who sent me, that I should not lose anything of what he gave me, but that I should raise it on the last day. For this is the will of my Father, that everyone who sees the Son and believes in him may have eternal life, and I shall raise him on the last day."',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'Look favorably on our offerings, O Lord, so that your departed servants may be taken up into glory with your Son, in whose great mystery of love we are all united.',
    communionAntiphon: 'I am the Resurrection and the Life, says the Lord. Whoever believes in me, even though he dies, will live, and everyone who lives and believes in me will not die for ever. (Jn 11:25–26)',
    prayerAfterCommunion: 'Grant we pray, O Lord, that your departed servants, for whom we have celebrated this paschal Sacrament, may pass over to a dwelling place of light and peace.',
  },
  '11-30': {
    title: 'Saint Andrew, Apostle',
    rank: 'Feast',
    color: 'red',
    sacristyNote: 'Red vestments in honor of Saint Andrew the Apostle and Martyr.',
    entranceAntiphon: 'Beside the Sea of Galilee, the Lord saw two brothers, Peter and Andrew, and he said to them: Come after me, and I will make you fishers of men. (Mt 4:18–19)',
    collect: 'We humbly implore your majesty, O Lord, that, just as the blessed Apostle Andrew was for your Church a preacher and pastor, so he may be for us a constant intercessor before you.',
    firstReading: {
      label: 'First Reading',
      citation: 'Romans 10:9–18',
      introRubric: 'A reading from the Letter of Saint Paul to the Romans',
      paragraphs: [
        'Brothers and sisters: If you confess with your mouth that Jesus is Lord and believe in your heart that God raised him from the dead, you will be saved. For one believes with the heart and so is justified, and one confesses with the mouth and so is saved.',
        'Thus faith comes from what is heard, and what is heard comes through the word of Christ. But I ask, did they not hear? Certainly they did; for "Their voice has gone forth to all the earth, and their words to the ends of the world."',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 19:8, 9, 10, 11',
      response: 'The judgments of the Lord are true, and all of them are just.',
      stanzas: [
        'The law of the LORD is perfect, refreshing the soul; the decree of the LORD is trustworthy, giving wisdom to the simple.',
        'The precepts of the LORD are right, rejoicing the heart; the command of the LORD is clear, enlightening the eye.',
      ],
    },
    gospelAcclamation: 'Come after me, says the Lord, and I will make you fishers of men.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Matthew 4:18–22',
      introRubric: 'A reading from the holy Gospel according to Matthew',
      paragraphs: [
        'As Jesus was walking by the Sea of Galilee, he saw two brothers, Simon who is called Peter, and his brother Andrew, casting a net into the sea; they were fishermen. He said to them, "Come after me, and I will make you fishers of men." At once they left their nets and followed him.',
        'He walked along from there and saw two other brothers, James, the son of Zebedee, and his brother John. They were in a boat, with their father Zebedee, mending their nets. He called them, and immediately they left their boat and their father and followed him.',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'Grant us, almighty God, that through these offerings which we bring on the feast day of Saint Andrew, we may please you by what we have brought and be given life by what you have accepted.',
    communionAntiphon: 'Andrew told his brother Simon: We have found the Messiah, the Christ, and he brought him to Jesus. (Jn 1:41–42)',
    prayerAfterCommunion: 'May communion in your Sacrament strengthen us, O Lord, so that by the example of the blessed Apostle Andrew we who carry in our body the death of Christ may merit to live with him in glory.',
  },
  '12-08': {
    title: 'The Immaculate Conception of the Blessed Virgin Mary',
    rank: 'Solemnity',
    color: 'white',
    sacristyNote: 'White or gold festive vestments. Gloria and Creed are recited even though celebrated during Advent.',
    entranceAntiphon: 'I rejoice heartily in the Lord, in my God is the joy of my soul; for he has clothed me with a robe of salvation, and wrapped me in a mantle of justice, like a bride adorned with her jewels. (Is 61:10)',
    collect: 'O God, who by the Immaculate Conception of the Blessed Virgin prepared a worthy dwelling for your Son, grant, we pray, that, as you preserved her from every stain by virtue of the Death of your Son, which you foresaw, so, through her intercession, we, too, may be cleansed and admitted to your presence.',
    firstReading: {
      label: 'First Reading',
      citation: 'Genesis 3:9–15, 20',
      introRubric: 'A reading from the Book of Genesis',
      paragraphs: [
        'After the man, Adam, had eaten of the tree, the LORD God called to him and asked him, "Where are you?" He answered, "I heard you in the garden; but I was afraid, because I was naked, so I hid myself."',
        'Then the LORD God said to the serpent: "Because you have done this, you shall be banned from all the animals. I will put enmity between you and the woman, and between your offspring and hers; he will strike at your head, while you strike at his heel."',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 98:1, 2–3ab, 3cd–4',
      response: 'Sing to the Lord a new song, for he has done marvelous deeds.',
      stanzas: [
        'Sing to the LORD a new song, for he has done wondrous deeds; his right hand has won victory for him, his holy arm.',
        'The LORD has made his salvation known: in the sight of the nations he has revealed his justice.',
      ],
    },
    gospelAcclamation: 'Hail, Mary, full of grace, the Lord is with you; blessed are you among women.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'Luke 1:26–38',
      introRubric: 'A reading from the holy Gospel according to Luke',
      paragraphs: [
        'The angel Gabriel was sent from God to a town of Galilee called Nazareth, to a virgin betrothed to a man named Joseph, of the house of David, and the virgin\'s name was Mary. And coming to her, he said, "Hail, full of grace! The Lord is with you."',
        'Mary said, "Behold, I am the handmaid of the Lord. May it be done to me according to your word." Then the angel departed from her.',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'Graciously accept the saving sacrifice which we offer you, O Lord, on the Solemnity of the Immaculate Conception of the Blessed Virgin Mary, and grant that, as we profess her, on account of your prevenient grace, to be untouched by any stain of sin, so, through her intercession, we may be delivered from all our faults.',
    communionAntiphon: 'Glorious things are spoken of you, O Mary, for from you arose the sun of justice, Christ our God.',
    prayerAfterCommunion: 'May the Sacrament we have received, O Lord our God, heal in us the wounds of that fault from which in a singular way you preserved Blessed Mary in her Immaculate Conception.',
  },
  '12-25': {
    title: 'The Nativity of the Lord (Christmas)',
    rank: 'Solemnity',
    color: 'white',
    sacristyNote: 'Festive white or gold vestments. All genuflect during the Nicene Creed at "and by the Holy Spirit was incarnate of the Virgin Mary, and became man."',
    entranceAntiphon: 'A child is born for us, and a son is given to us; his scepter of power rests upon his shoulder, and his name will be called Messenger of great counsel. (Is 9:6)',
    collect: 'O God, who wonderfully created the dignity of human nature and still more wonderfully restored it, grant, we pray, that we may share in the divinity of Christ, who humbled himself to share in our humanity.',
    firstReading: {
      label: 'First Reading',
      citation: 'Isaiah 52:7–10',
      introRubric: 'A reading from the Book of the Prophet Isaiah',
      paragraphs: [
        'How beautiful upon the mountains are the feet of him who brings glad tidings, announcing peace, bearing good news, announcing salvation, and saying to Zion, "Your God is King!"',
        'Break out together in song, O ruins of Jerusalem! For the LORD comforts his people, he redeems Jerusalem. The LORD has bared his holy arm in the sight of all the nations; all the ends of the earth will behold the salvation of our God.',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: {
      citation: 'Psalm 98:1, 2–3, 3–4, 5–6',
      response: 'All the ends of the earth have seen the saving power of God.',
      stanzas: [
        'Sing to the LORD a new song, for he has done wondrous deeds; his right hand has won victory for him, his holy arm.',
        'All the ends of the earth have seen the salvation by our God. Sing joyfully to the LORD, all you lands; break into song; sing praise.',
      ],
    },
    secondReading: {
      label: 'Second Reading',
      citation: 'Hebrews 1:1–6',
      introRubric: 'A reading from the Letter to the Hebrews',
      paragraphs: [
        'Brothers and sisters: In times past, God spoke in partial and various ways to our ancestors through the prophets; in these last days, he has spoken to us through the Son, whom he made heir of all things and through whom he created the universe, who is the refulgence of his glory, the very imprint of his being, and who sustains all things by his mighty word.',
      ],
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    gospelAcclamation: 'A holy day has dawned upon us. Come, you nations, and adore the Lord. For today a great light has come upon the earth.',
    gospel: {
      label: 'Holy Gospel',
      citation: 'John 1:1–18',
      introRubric: 'A reading from the holy Gospel according to John',
      paragraphs: [
        'In the beginning was the Word, and the Word was with God, and the Word was God. He was in the beginning with God. All things came to be through him, and without him nothing came to be. What came to be through him was life, and this life was the light of the human race; the light shines in the darkness, and the darkness has not overcome it.',
        'And the Word became flesh and made his dwelling among us, and we saw his glory, the glory as of the Father\'s only Son, full of grace and truth.',
      ],
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'Make acceptable, O Lord, our oblation on this solemn day, when you manifested the reconciliation that makes us wholly pleasing in your sight and inaugurated for us the fullness of divine worship.',
    communionAntiphon: 'All the ends of the earth have seen the salvation of our God. (Ps 98:3)',
    prayerAfterCommunion: 'Grant, O merciful God, that, just as the Savior of the world, born this day, is the author of divine generation for us, so he may be the giver even of immortality.',
  },
};

const FIXED_MEMORIALS: Record<string, { title: string; rank: CelebrationRank; color: LiturgicalColor; note?: string }> = {
  '01-25': { title: 'The Conversion of Saint Paul, Apostle', rank: 'Feast', color: 'white' },
  '01-26': { title: 'Saints Timothy and Titus, Bishops', rank: 'Memorial', color: 'white' },
  '02-02': { title: 'The Presentation of the Lord', rank: 'Feast', color: 'white' },
  '02-22': { title: 'The Chair of Saint Peter, Apostle', rank: 'Feast', color: 'white' },
  '03-25': { title: 'The Annunciation of the Lord', rank: 'Solemnity', color: 'white' },
  '04-25': { title: 'Saint Mark, Evangelist', rank: 'Feast', color: 'red' },
  '05-01': { title: 'Saint Joseph the Worker', rank: 'Optional Memorial', color: 'white' },
  '05-03': { title: 'Saints Philip and James, Apostles', rank: 'Feast', color: 'red' },
  '05-14': { title: 'Saint Matthias, Apostle', rank: 'Feast', color: 'red' },
  '05-31': { title: 'The Visitation of the Blessed Virgin Mary', rank: 'Feast', color: 'white' },
  '06-11': { title: 'Saint Barnabas, Apostle', rank: 'Memorial', color: 'red' },
  '06-24': { title: 'The Nativity of Saint John the Baptist', rank: 'Solemnity', color: 'white' },
  '07-03': { title: 'Saint Thomas, Apostle', rank: 'Feast', color: 'red' },
  '07-22': { title: 'Saint Mary Magdalene', rank: 'Feast', color: 'white' },
  '07-25': { title: 'Saint James, Apostle', rank: 'Feast', color: 'red' },
  '07-26': { title: 'Saints Joachim and Anne, Parents of the Blessed Virgin Mary', rank: 'Memorial', color: 'white' },
  '07-29': { title: 'Saints Martha, Mary, and Lazarus', rank: 'Memorial', color: 'white' },
  '08-06': { title: 'The Transfiguration of the Lord', rank: 'Feast', color: 'white' },
  '08-10': { title: 'Saint Lawrence, Deacon and Martyr', rank: 'Feast', color: 'red' },
  '08-15': { title: 'The Assumption of the Blessed Virgin Mary', rank: 'Solemnity', color: 'white' },
  '08-24': { title: 'Saint Bartholomew, Apostle', rank: 'Feast', color: 'red' },
  '08-29': { title: 'The Passion of Saint John the Baptist', rank: 'Memorial', color: 'red' },
  '09-08': { title: 'The Nativity of the Blessed Virgin Mary', rank: 'Feast', color: 'white' },
  '09-14': { title: 'The Exaltation of the Holy Cross', rank: 'Feast', color: 'red' },
  '09-15': { title: 'Our Lady of Sorrows', rank: 'Memorial', color: 'white' },
  '09-21': { title: 'Saint Matthew, Apostle and Evangelist', rank: 'Feast', color: 'red' },
  '09-29': { title: 'Saints Michael, Gabriel, and Raphael, Archangels', rank: 'Feast', color: 'white' },
  '10-02': { title: 'The Holy Guardian Angels', rank: 'Memorial', color: 'white' },
  '10-18': { title: 'Saint Luke, Evangelist', rank: 'Feast', color: 'red' },
  '10-28': { title: 'Saints Simon and Jude, Apostles', rank: 'Feast', color: 'red' },
  '11-09': { title: 'The Dedication of the Lateran Basilica', rank: 'Feast', color: 'white' },
  '11-10': { title: 'Saint Leo the Great, Pope and Doctor', rank: 'Memorial', color: 'white' },
  '11-11': { title: 'Saint Martin of Tours, Bishop', rank: 'Memorial', color: 'white' },
  '11-12': { title: 'Saint Josaphat, Bishop and Martyr', rank: 'Memorial', color: 'red' },
  '11-17': { title: 'Saint Elizabeth of Hungary, Religious', rank: 'Memorial', color: 'white' },
  '11-18': { title: 'The Dedication of the Basilicas of Saints Peter and Paul', rank: 'Optional Memorial', color: 'white' },
  '11-21': { title: 'The Presentation of the Blessed Virgin Mary', rank: 'Memorial', color: 'white' },
  '11-23': { title: 'Saint Clement I, Pope and Martyr', rank: 'Optional Memorial', color: 'red' },
  '11-24': { title: 'Saints Andrew Dũng-Lạc and Companions, Martyrs', rank: 'Memorial', color: 'red' },
  '11-25': { title: 'Saint Catherine of Alexandria, Virgin and Martyr', rank: 'Optional Memorial', color: 'red' },
  '12-03': { title: 'Saint Francis Xavier, Priest', rank: 'Memorial', color: 'white' },
  '12-07': { title: 'Saint Ambrose, Bishop and Doctor', rank: 'Memorial', color: 'white' },
  '12-12': { title: 'Our Lady of Guadalupe', rank: 'Feast', color: 'white' },
  '12-13': { title: 'Saint Lucy, Virgin and Martyr', rank: 'Memorial', color: 'red' },
  '12-14': { title: 'Saint John of the Cross, Priest and Doctor', rank: 'Memorial', color: 'white' },
  '12-26': { title: 'Saint Stephen, the First Martyr', rank: 'Feast', color: 'red' },
  '12-27': { title: 'Saint John, Apostle and Evangelist', rank: 'Feast', color: 'white' },
  '12-28': { title: 'The Holy Innocents, Martyrs', rank: 'Feast', color: 'red' },
};

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getSeasonalPropers(
  season: LiturgicalSeason,
  isSunday: boolean,
  dow: number
): Omit<
  LiturgicalDay,
  'isoDate' | 'season' | 'cycleLabel' | 'weekLabel' | 'title' | 'rank' | 'prescribedColor' | 'gloria' | 'creed' | 'alleluia' | 'sacristyNote'
> {
  if (season === 'Advent') {
    return {
      entranceAntiphon: 'Drop down dew from above, you heavens, and let the clouds rain down the Just One; let the earth be opened and bring forth a Savior. (Is 45:8)',
      collect: 'Keep us alert, we pray, O Lord our God, as we await the advent of Christ your Son, so that, when he comes and knocks, he may find us watchful in prayer and exultant in his praise.',
      firstReading: {
        label: 'First Reading',
        citation: 'Isaiah 11:1–10',
        introRubric: 'A reading from the Book of the Prophet Isaiah',
        paragraphs: [
          'On that day, a shoot shall sprout from the stump of Jesse, and from his roots a bud shall blossom. The spirit of the LORD shall rest upon him: a spirit of wisdom and of understanding, a spirit of counsel and of strength, a spirit of knowledge and of fear of the LORD, and his delight shall be the fear of the LORD.',
          'Not by appearance shall he judge, nor by hearsay shall he decide, but he shall judge the poor with justice, and decide aright for the afflicted of the land. The earth shall be filled with knowledge of the LORD, as water covers the sea.',
        ],
        closingDialogue: 'The word of the Lord. — Thanks be to God.',
      },
      psalm: {
        citation: 'Psalm 72:1–2, 7–8, 12–13, 17',
        response: 'Justice shall flourish in his time, and fullness of peace for ever.',
        stanzas: [
          'O God, with your judgment endow the king, and with your justice, the king’s son; he shall govern your people with justice and your afflicted ones with judgment.',
          'For he shall rescue the poor when he cries out, and the afflicted when he has no one to help him. He shall have pity for the lowly and the poor; the lives of the poor he shall save.',
        ],
      },
      ...(isSunday
        ? {
            secondReading: {
              label: 'Second Reading',
              citation: 'Romans 15:4–9',
              introRubric: 'A reading from the Letter of Saint Paul to the Romans',
              paragraphs: [
                'Brothers and sisters: Whatever was written previously was written for our instruction, that by endurance and by the encouragement of the Scriptures we might have hope. May the God of endurance and encouragement grant you to think in harmony with one another, in keeping with Christ Jesus.',
              ],
              closingDialogue: 'The word of the Lord. — Thanks be to God.',
            },
          }
        : {}),
      gospelAcclamation: 'Prepare the way of the Lord, make straight his paths: all flesh shall see the salvation of God. (Lk 3:4, 6)',
      gospel: {
        label: 'Holy Gospel',
        citation: 'Luke 10:21–24',
        introRubric: 'A reading from the holy Gospel according to Luke',
        paragraphs: [
          'Jesus rejoiced in the Holy Spirit and said, "I give you praise, Father, Lord of heaven and earth, for although you have hidden these things from the wise and the learned you have revealed them to the childlike. Yes, Father, such has been your gracious will."',
          'Turning to the disciples in private he said, "Blessed are the eyes that see what you see. For I say to you, many prophets and kings desired to see what you see, but did not see it, and to hear what you hear, but did not hear it."',
        ],
        closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
      },
      prayerOverOfferings: 'Be pleased, O Lord, with our humble prayers and offerings, and, since we have no merits to plead our cause, come, we pray, to our rescue with the protection of your mercy.',
      communionAntiphon: 'Jerusalem, arise and stand upon the heights, and behold the joy which comes to you from God. (Bar 5:5; 4:36)',
      prayerAfterCommunion: 'Replenished by the food of spiritual nourishment, we humbly beseech you, O Lord, that, through our partaking in this mystery, you may teach us to judge wisely the things of earth and hold firm to the things of heaven.',
    };
  }

  if (season === 'Lent' || season === 'Holy Week') {
    return {
      entranceAntiphon: 'Remember your compassion, O Lord, and your merciful love, for they are from of old. Let not our enemies exult over us. Redeem us, O God of Israel, from all our distress. (Ps 25:6, 2, 22)',
      collect: 'Grant, almighty God, through the yearly observances of holy Lent, that we may grow in understanding of the riches hidden in Christ and by worthy conduct pursue their effects.',
      firstReading: {
        label: 'First Reading',
        citation: 'Joel 2:12–18',
        introRubric: 'A reading from the Book of the Prophet Joel',
        paragraphs: [
          'Even now, says the LORD, return to me with your whole heart, with fasting, and weeping, and mourning; rend your hearts, not your garments, and return to the LORD, your God. For gracious and merciful is he, slow to anger, rich in kindness, and relenting in punishment.',
        ],
        closingDialogue: 'The word of the Lord. — Thanks be to God.',
      },
      psalm: {
        citation: 'Psalm 51:3–4, 5–6ab, 12–13, 14 and 17',
        response: 'Be merciful, O Lord, for we have sinned.',
        stanzas: [
          'Have mercy on me, O God, in your goodness; in the greatness of your compassion wipe out my offense. Thoroughly wash me from my guilt and of my sin cleanse me.',
          'A clean heart create for me, O God, and a steadfast spirit renew within me. Cast me not out from your presence, and your Holy Spirit take not from me.',
        ],
      },
      gospelAcclamation: 'Praise to you, Lord Jesus Christ, King of endless glory! If today you hear his voice, harden not your hearts.',
      gospel: {
        label: 'Holy Gospel',
        citation: 'Matthew 6:1–6, 16–18',
        introRubric: 'A reading from the holy Gospel according to Matthew',
        paragraphs: [
          'Jesus said to his disciples: "Take care not to perform righteous deeds in order that people may see them; otherwise, you will have no recompense from your heavenly Father. When you pray, go to your inner room, close the door, and pray to your Father in secret. And your Father who sees in secret will repay you."',
        ],
        closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
      },
      prayerOverOfferings: 'Be pleased, O Lord, with our prayers and sacrificial offerings, and transform our hearts through this penitential season.',
      communionAntiphon: 'One does not live by bread alone, but by every word that comes forth from the mouth of God. (Mt 4:4)',
      prayerAfterCommunion: 'May the Sacrament we have received sustain us, O Lord, that our Lenten fast may be pleasing to you and be for us a healing remedy.',
    };
  }

  if (season === 'Easter' || season === 'Christmas') {
    return {
      entranceAntiphon: 'Sing to the Lord a new song, for he has done marvelous deeds; he has revealed to the nations his saving power, alleluia. (Ps 98:1–2)',
      collect: 'O God, who for our redemption gave your only-begotten Son to the death of the Cross, and by his glorious Resurrection delivered us from the power of our enemy, grant us so to die daily to sin, that we may evermore live with him in the joy of his Resurrection.',
      firstReading: {
        label: 'First Reading',
        citation: 'Acts 2:14, 22–33',
        introRubric: 'A reading from the Acts of the Apostles',
        paragraphs: [
          'On the day of Pentecost, Peter stood up with the Eleven, raised his voice, and proclaimed: "You who are Jews, indeed all of you staying in Jerusalem. Let this be known to you, and listen to my words. Jesus the Nazarene was a man commended to you by God with mighty deeds, wonders, and signs, which God worked through him in your midst. This man, delivered up by the set plan and foreknowledge of God, God raised up, releasing him from the throes of death."',
        ],
        closingDialogue: 'The word of the Lord. — Thanks be to God.',
      },
      psalm: {
        citation: 'Psalm 118:1–2, 16–17, 22–23',
        response: 'This is the day the Lord has made; let us rejoice and be glad.',
        stanzas: [
          'Give thanks to the LORD, for he is good, for his mercy endures forever. Let the house of Israel say, "His mercy endures forever."',
          'The stone which the builders rejected has become the cornerstone. By the LORD has this been done; it is wonderful in our eyes.',
        ],
      },
      gospelAcclamation: 'Christ, our paschal lamb, has been sacrificed; let us then feast with joy in the Lord.',
      gospel: {
        label: 'Holy Gospel',
        citation: 'John 20:19–23',
        introRubric: 'A reading from the holy Gospel according to John',
        paragraphs: [
          'On the evening of that first day of the week, when the doors were locked, where the disciples were, for fear of the Jews, Jesus came and stood in their midst and said to them, "Peace be with you." When he had said this, he showed them his hands and his side. The disciples rejoiced when they saw the Lord.',
        ],
        closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
      },
      prayerOverOfferings: 'Accept, O Lord, we pray, the prayers of your people along with these sacrificial offerings, that what has begun by your paschal mysteries may by your grace bring us to eternal healing.',
      communionAntiphon: 'Christ has risen, and shone his light upon us, whom he has redeemed by his Blood, alleluia.',
      prayerAfterCommunion: 'Look upon your Church, O God, with unfailing love and favor, so that, renewed by the paschal mysteries, she may come to the glory of the resurrection.',
    };
  }

  // Ordinary Time (rotating weekday/Sunday Scripture selections)
  const ordinaryBank = [
    {
      first: {
        citation: 'Sirach 35:12–14, 16–18',
        intro: 'A reading from the Book of Sirach',
        body: [
          'The LORD is a God of justice, who knows no favorites. Though not unduly partial toward the weak, yet he hears the cry of the oppressed. The Lord is not deaf to the wail of the orphan, nor to the widow when she pours out her complaint.',
          'The one who serves God willingly is heard; his petition reaches the heavens. The prayer of the lowly pierces the clouds; it does not rest till it reaches its goal, nor will it withdraw till the Most High responds.',
        ],
      },
      psalm: {
        citation: 'Psalm 34:2–3, 17–18, 19, 23',
        response: 'The Lord hears the cry of the poor.',
        stanzas: [
          'I will bless the LORD at all times; his praise shall be ever in my mouth. Let my soul glory in the LORD; the lowly will hear me and be glad.',
          'The LORD confronts the evildoers, to destroy remembrance of them from the earth. When the just cry out, the LORD hears them, and from all their distress he rescues them.',
        ],
      },
      gospel: {
        citation: 'Mark 10:46–52',
        intro: 'A reading from the holy Gospel according to Mark',
        body: [
          'As Jesus was leaving Jericho with his disciples and a sizable crowd, Bartimaeus, a blind man, the son of Timaeus, sat by the roadside begging. On hearing that it was Jesus of Nazareth, he began to cry out and say, "Jesus, son of David, have pity on me."',
          'Jesus stopped and said, "Call him." So they called the blind man, saying to him, "Take courage; get up, Jesus is calling you." He threw aside his cloak, sprang up, and came to Jesus. Jesus said to him in reply, "What do you want me to do for you?" The blind man replied to him, "Master, I want to see." Jesus told him, "Go your way; your faith has saved you." Immediately he received his sight and followed him on the way.',
        ],
      },
    },
    {
      first: {
        citation: 'Philippians 4:4–9',
        intro: 'A reading from the Letter of Saint Paul to the Philippians',
        body: [
          'Brothers and sisters: Rejoice in the Lord always. I shall say it again: rejoice! Your kindness should be known to all. The Lord is near. Have no anxiety at all, but in everything, by prayer and petition, with thanksgiving, make your requests known to God.',
          'Then the peace of God that surpasses all understanding will guard your hearts and minds in Christ Jesus. Finally, brothers and sisters, whatever is true, whatever is honorable, whatever is just, whatever is pure, whatever is lovely, whatever is gracious, if there is any excellence and if there is anything worthy of praise, think about these things.',
        ],
      },
      psalm: {
        citation: 'Psalm 19:8, 9, 10, 11',
        response: 'Your words, Lord, are Spirit and life.',
        stanzas: [
          'The law of the LORD is perfect, refreshing the soul; the decree of the LORD is trustworthy, giving wisdom to the simple.',
          'The precepts of the LORD are right, rejoicing the heart; the command of the LORD is clear, enlightening the eye.',
        ],
      },
      gospel: {
        citation: 'Luke 12:22–31',
        intro: 'A reading from the holy Gospel according to Luke',
        body: [
          'Jesus said to his disciples: "Therefore I tell you, do not worry about your life and what you will eat, or about your body and what you will wear. For life is more than food and the body more than clothing. Notice the ravens: they do not sow or reap; they have neither storehouse nor barn, yet God feeds them. How much more important are you than birds!"',
          '"Instead, seek his kingdom, and these other things will be given you besides."',
        ],
      },
    },
  ];

  const pick = ordinaryBank[dow % ordinaryBank.length];

  return {
    entranceAntiphon: 'The Lord is the strength of his people, a saving refuge for the one he has anointed. Save your people, Lord, and bless your heritage, and govern them for ever. (Ps 28:8–9)',
    collect: 'O God, who show the light of your truth to those who go astray, so that they may return to the right path, give all who for the faith they profess are accounted Christians the grace to reject whatever is contrary to the name of Christ and to strive after all that does it honor.',
    firstReading: {
      label: 'First Reading',
      citation: pick.first.citation,
      introRubric: pick.first.intro,
      paragraphs: pick.first.body,
      closingDialogue: 'The word of the Lord. — Thanks be to God.',
    },
    psalm: pick.psalm,
    ...(isSunday
      ? {
          secondReading: {
            label: 'Second Reading',
            citation: 'Hebrews 12:1–4',
            introRubric: 'A reading from the Letter to the Hebrews',
            paragraphs: [
              'Brothers and sisters: Since we are surrounded by so great a cloud of witnesses, let us rid ourselves of every burden and sin that clings to us and persevere in running the race that lies before us while keeping our eyes fixed on Jesus, the leader and perfecter of faith.',
            ],
            closingDialogue: 'The word of the Lord. — Thanks be to God.',
          },
        }
      : {}),
    gospelAcclamation: 'Your word, O Lord, is truth; consecrate us in the truth. (Jn 17:17)',
    gospel: {
      label: 'Holy Gospel',
      citation: pick.gospel.citation,
      introRubric: pick.gospel.intro,
      paragraphs: pick.gospel.body,
      closingDialogue: 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.',
    },
    prayerOverOfferings: 'Look upon the offerings of the Church, O Lord, as she makes her prayer to you, and grant that, when consumed by those who believe, they may bring ever greater holiness.',
    communionAntiphon: 'The eyes of all look to you, Lord, and you give them their food in due season. (Ps 145:15)',
    prayerAfterCommunion: 'Having consumed these gifts, we pray, O Lord, that, by our participation in this mystery, its saving effects upon us may grow.',
  };
}

function getTransferredSolemnityDate(
  monthIndex: number,
  dayOfMonth: number,
  year: number,
  palmSunday: Date,
  easter: Date
): Date | null {
  const base = new Date(year, monthIndex, dayOfMonth);
  const dow = base.getDay();

  // Immaculate Conception (Dec 8): transferred to Dec 9 if Sunday of Advent
  if (monthIndex === 11 && dayOfMonth === 8) {
    return dow === 0 ? new Date(year, 11, 9) : base;
  }

  // St. Joseph (Mar 19): if Holy Week, transferred to Saturday before Palm Sunday; if Sunday of Lent, transferred to Monday Mar 20
  if (monthIndex === 2 && dayOfMonth === 19) {
    if (base >= palmSunday) {
      return addDays(palmSunday, -1);
    }
    return dow === 0 ? new Date(year, 2, 20) : base;
  }

  // Annunciation (Mar 25): if Holy Week or Easter Octave, transferred to Monday after 2nd Sunday of Easter; if Sunday of Lent, transferred to Monday Mar 26
  if (monthIndex === 2 && dayOfMonth === 25) {
    const easterOctaveEnd = addDays(easter, 7);
    if (base >= palmSunday && base <= easterOctaveEnd) {
      return addDays(easter, 8);
    }
    return dow === 0 ? new Date(year, 2, 26) : base;
  }

  return null;
}

export function getLiturgicalDay(date: Date): LiturgicalDay {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dow = date.getDay();
  const isoDate = formatIsoDate(date);
  const mmdd = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const easter = getEasterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const palmSunday = addDays(easter, -7);
  const holyThursday = addDays(easter, -3);
  const goodFriday = addDays(easter, -2);
  const holySaturday = addDays(easter, -1);
  const ascensionSunday = addDays(easter, 42);
  const pentecost = addDays(easter, 49);
  const maryMotherOfChurch = addDays(easter, 50);
  const trinitySunday = addDays(easter, 56);
  const corpusChristi = addDays(easter, 63);
  const sacredHeart = addDays(easter, 68);
  const immaculateHeart = addDays(easter, 69);
  const advent1 = getFirstSundayOfAdvent(year);
  const prevAdvent1 = getFirstSundayOfAdvent(year - 1);
  const christmas = new Date(year, 11, 25);
  const epiphany = new Date(year, 0, 6);
  // Baptism of the Lord: Sunday after Jan 6 (or Mon Jan 7 if Jan 6 is Sunday)
  const jan6Dow = epiphany.getDay();
  const baptismOfLord = jan6Dow === 0 ? new Date(year, 0, 7) : addDays(epiphany, 7 - jan6Dow);
  const otWeek1Sunday = jan6Dow === 0 ? addDays(baptismOfLord, -1) : baptismOfLord;

  // Holy Family Sunday between Dec 26..31, or Dec 30 if Christmas falls on Sunday
  const christmasDow = christmas.getDay();
  const holyFamily =
    christmasDow === 0 ? new Date(year, 11, 30) : addDays(christmas, 7 - christmasDow);

  // Check transferred Solemnities
  const immacConcepDate = getTransferredSolemnityDate(11, 8, year, palmSunday, easter)!;
  const stJosephDate = getTransferredSolemnityDate(2, 19, year, palmSunday, easter)!;
  const annunciationDate = getTransferredSolemnityDate(2, 25, year, palmSunday, easter)!;

  let transferredSolemnityMmdd: string | undefined;
  if (diffDays(date, immacConcepDate) === 0) transferredSolemnityMmdd = '12-08';
  else if (diffDays(date, stJosephDate) === 0) transferredSolemnityMmdd = '03-19';
  else if (diffDays(date, annunciationDate) === 0) transferredSolemnityMmdd = '03-25';

  let season: LiturgicalSeason = 'Ordinary Time';
  let weekLabel = '';
  let title = '';
  let rank: CelebrationRank = dow === 0 ? 'Sunday' : 'Feria';
  let prescribedColor: LiturgicalColor = 'green';
  let sacristyNote = 'Ordinary Time green vestments.';
  let isAdventOrAfter = false;
  let seasonWeekNumber = 1;
  let sundaySlot: string | undefined;
  let movableKey: string | undefined;

  const daysFromEaster = diffDays(date, easter);
  const daysFromAdvent1 = diffDays(date, advent1);

  if (date >= advent1 && date < christmas) {
    season = 'Advent';
    isAdventOrAfter = true;
    const advWeek = Math.floor(daysFromAdvent1 / 7) + 1;
    seasonWeekNumber = advWeek;
    weekLabel = `Week ${getRomanNumeral(advWeek)} of Advent`;
    if (dow === 0) {
      sundaySlot = `advent_${advWeek}`;
      if (advWeek === 3) {
        title = 'Third Sunday of Advent (Gaudete Sunday)';
        rank = 'Sunday';
        prescribedColor = 'rose';
        sacristyNote =
          'Rose vestments may be worn on Gaudete Sunday (or Violet). Gloria remains omitted.';
      } else {
        title = `${['First', 'Second', 'Third', 'Fourth'][advWeek - 1] || advWeek} Sunday of Advent`;
        rank = 'Sunday';
        prescribedColor = 'violet';
        sacristyNote = 'Violet Advent vestments. The Gloria is omitted until Christmas.';
      }
    } else {
      title = `${WEEKDAY_NAMES[dow]} of the ${['First', 'Second', 'Third', 'Fourth'][advWeek - 1]} Week of Advent`;
      prescribedColor = 'violet';
      sacristyNote = 'Violet Advent vestments.';
    }
  } else if (date >= christmas || date <= baptismOfLord) {
    season = 'Christmas';
    isAdventOrAfter = date >= christmas;
    prescribedColor = 'white';
    weekLabel = 'Christmastide';
    if (mmdd === '12-25') {
      title = 'The Nativity of the Lord (Christmas)';
      rank = 'Solemnity';
    } else if (diffDays(date, holyFamily) === 0) {
      title = 'The Holy Family of Jesus, Mary, and Joseph';
      rank = 'Feast';
      sundaySlot = 'christmas_1';
    } else if (diffDays(date, baptismOfLord) === 0) {
      title = 'The Baptism of the Lord';
      rank = 'Feast';
      sundaySlot = 'baptism_lord';
    } else if (mmdd === '01-01') {
      title = 'Mary, the Holy Mother of God';
      rank = 'Solemnity';
    } else if (mmdd === '01-06') {
      title = 'The Epiphany of the Lord';
      rank = 'Solemnity';
    } else if (dow === 0 && month === 1 && day >= 2 && day <= 5) {
      title = 'Second Sunday after the Nativity of the Lord';
      rank = 'Sunday';
      sundaySlot = 'christmas_2';
    } else {
      title = `${WEEKDAY_NAMES[dow]} in the Christmas Season`;
      rank = dow === 0 ? 'Sunday' : 'Feria';
    }
    sacristyNote = 'White or gold festive vestments for the Christmas season.';
  } else if (date >= ashWednesday && date < palmSunday) {
    season = 'Lent';
    const daysFromAsh = diffDays(date, ashWednesday);
    if (daysFromAsh === 0) {
      title = 'Ash Wednesday';
      rank = 'Feria';
      weekLabel = 'Beginning of Lent';
      prescribedColor = 'violet';
      movableKey = 'ash_wednesday';
      sacristyNote =
        'Violet vestments. Ashes are blessed and distributed after the Homily; Gloria and Alleluia are omitted.';
    } else if (daysFromAsh < 4) {
      title = `${WEEKDAY_NAMES[dow]} after Ash Wednesday`;
      weekLabel = 'After Ash Wednesday';
      prescribedColor = 'violet';
      movableKey = `ash_${['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][dow]}`;
      sacristyNote = 'Violet Lenten vestments. Gloria and Alleluia are omitted.';
    } else {
      const lentWeek = Math.floor((daysFromAsh - 4) / 7) + 1;
      seasonWeekNumber = lentWeek;
      weekLabel = `Week ${getRomanNumeral(lentWeek)} of Lent`;
      if (dow === 0) {
        sundaySlot = `lent_${lentWeek}`;
        if (lentWeek === 4) {
          title = 'Fourth Sunday of Lent (Laetare Sunday)';
          rank = 'Sunday';
          prescribedColor = 'rose';
          sacristyNote =
            'Rose vestments may be worn on Laetare Sunday (or Violet). Floral decorations permitted today.';
        } else {
          title = `${['First', 'Second', 'Third', 'Fourth', 'Fifth'][lentWeek - 1]} Sunday of Lent`;
          rank = 'Sunday';
          prescribedColor = 'violet';
          sacristyNote = 'Violet Lenten vestments. Gloria and Alleluia are omitted.';
        }
      } else {
        title = `${WEEKDAY_NAMES[dow]} of the ${['First', 'Second', 'Third', 'Fourth', 'Fifth'][lentWeek - 1]} Week of Lent`;
        prescribedColor = 'violet';
        sacristyNote = 'Violet Lenten vestments. Gloria and Alleluia are omitted.';
      }
    }
  } else if (date >= palmSunday && date < easter) {
    season = 'Holy Week';
    weekLabel = 'Holy Week';
    if (diffDays(date, palmSunday) === 0) {
      title = 'Palm Sunday of the Passion of the Lord';
      rank = 'Sunday';
      prescribedColor = 'red';
      sundaySlot = 'palm_sunday';
      sacristyNote = 'Red vestments for Palm Sunday and the reading of the Lord’s Passion.';
    } else if (diffDays(date, holyThursday) === 0) {
      title = 'Thursday of the Lord’s Supper (Holy Thursday)';
      rank = 'Solemnity';
      prescribedColor = 'white';
      movableKey = 'holy_thursday';
      sacristyNote =
        'White vestments for the Evening Mass of the Lord’s Supper. The Gloria is sung while bells are rung.';
    } else if (diffDays(date, goodFriday) === 0) {
      title = 'Friday of the Passion of the Lord (Good Friday)';
      rank = 'Solemnity';
      prescribedColor = 'red';
      movableKey = 'good_friday';
      sacristyNote =
        'Red vestments for the Celebration of the Passion of the Lord. No Mass is consecrated today.';
    } else if (diffDays(date, holySaturday) === 0) {
      title = 'Holy Saturday · The Easter Vigil';
      rank = 'Solemnity';
      prescribedColor = 'white';
      movableKey = 'easter_vigil';
      sacristyNote = 'White or gold vestments for the Easter Vigil at nightfall.';
    } else {
      title = `${WEEKDAY_NAMES[dow]} of Holy Week`;
      prescribedColor = 'violet';
      movableKey =
        dow === 1 ? 'holy_monday' : dow === 2 ? 'holy_tuesday' : 'holy_wednesday';
      sacristyNote = 'Violet vestments of Holy Week.';
    }
  } else if (date >= easter && date <= pentecost) {
    season = 'Easter';
    prescribedColor = 'white';
    if (daysFromEaster === 0) {
      title = 'Easter Sunday of the Resurrection of the Lord';
      rank = 'Solemnity';
      weekLabel = 'Easter Octave';
      sundaySlot = 'easter_sunday';
      sacristyNote = 'White or gold festive vestments. Double Alleluia at the dismissal.';
    } else if (daysFromEaster < 7) {
      title = `${WEEKDAY_NAMES[dow]} within the Octave of Easter`;
      rank = 'Solemnity';
      weekLabel = 'Easter Octave';
      movableKey = `easter_octave_${dow}`;
      sacristyNote = 'White vestments throughout the Octave of Easter; Gloria is sung daily.';
    } else if (diffDays(date, ascensionSunday) === 0) {
      title = 'The Ascension of the Lord';
      rank = 'Solemnity';
      weekLabel = 'Week VII of Easter';
      sundaySlot = 'ascension';
      sacristyNote = 'White or gold festive vestments for the Solemnity of the Ascension.';
    } else if (diffDays(date, pentecost) === 0) {
      title = 'Pentecost Sunday';
      rank = 'Solemnity';
      prescribedColor = 'red';
      weekLabel = 'Week VII of Easter';
      sundaySlot = 'pentecost';
      sacristyNote = 'Red vestments signifying the tongues of fire of the Holy Spirit.';
    } else {
      const easterWeek = Math.floor(daysFromEaster / 7) + 1;
      seasonWeekNumber = easterWeek;
      weekLabel = `Week ${getRomanNumeral(easterWeek)} of Easter`;
      if (dow === 0) {
        title = `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'][easterWeek - 1]} Sunday of Easter`;
        rank = 'Sunday';
        sundaySlot = `easter_${easterWeek}`;
      } else {
        title = `${WEEKDAY_NAMES[dow]} of the ${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'][easterWeek - 1]} Week of Easter`;
      }
      sacristyNote =
        daysFromEaster === 39
          ? 'White Eastertide vestments. (Traditional Ascension Thursday in dioceses retaining Thursday observance.)'
          : 'White Eastertide vestments.';
    }
  } else {
    season = 'Ordinary Time';
    prescribedColor = 'green';
    if (date < ashWednesday) {
      const otWeek = Math.min(9, Math.max(1, Math.floor(diffDays(date, otWeek1Sunday) / 7) + 1));
      seasonWeekNumber = otWeek;
      weekLabel = `Week ${getRomanNumeral(otWeek)} · Ordinary Time`;
      if (dow === 0) {
        sundaySlot = `ordinary_${otWeek}`;
        title = `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'][otWeek - 1] ?? `Week ${otWeek}`} Sunday in Ordinary Time`;
      } else {
        title = `${WEEKDAY_NAMES[dow]} of Week ${otWeek} in Ordinary Time`;
      }
    } else {
      const daysUntilAdvent = diffDays(advent1, date);
      const weeksUntilAdvent = Math.ceil(daysUntilAdvent / 7);
      const otWeek = Math.min(34, Math.max(5, 35 - weeksUntilAdvent));
      seasonWeekNumber = otWeek;
      weekLabel = `Week ${getRomanNumeral(otWeek)} · Ordinary Time`;
      if (diffDays(date, maryMotherOfChurch) === 0) {
        title = 'The Blessed Virgin Mary, Mother of the Church';
        rank = 'Memorial';
        prescribedColor = 'white';
        movableKey = 'mary_mother_of_church';
        sacristyNote = 'White vestments for the Memorial of Mary, Mother of the Church (Monday after Pentecost).';
      } else if (diffDays(date, trinitySunday) === 0) {
        title = 'The Most Holy Trinity';
        rank = 'Solemnity';
        prescribedColor = 'white';
        sundaySlot = 'trinity_sunday';
        sacristyNote = 'White vestments for Trinity Sunday.';
      } else if (diffDays(date, corpusChristi) === 0) {
        title = 'The Most Holy Body and Blood of Christ (Corpus Christi)';
        rank = 'Solemnity';
        prescribedColor = 'white';
        sundaySlot = 'corpus_christi';
        sacristyNote = 'White or gold vestments for Corpus Christi.';
      } else if (diffDays(date, sacredHeart) === 0) {
        title = 'The Most Sacred Heart of Jesus';
        rank = 'Solemnity';
        prescribedColor = 'white';
        sundaySlot = 'sacred_heart';
        sacristyNote = 'White vestments for the Solemnity of the Most Sacred Heart of Jesus.';
      } else if (diffDays(date, immaculateHeart) === 0) {
        title = 'The Immaculate Heart of the Blessed Virgin Mary';
        rank = 'Memorial';
        prescribedColor = 'white';
        movableKey = 'immaculate_heart';
        sacristyNote = 'White vestments for the Memorial of the Immaculate Heart of Mary.';
      } else if (otWeek === 34 && dow === 0) {
        title = 'Our Lord Jesus Christ, King of the Universe';
        rank = 'Solemnity';
        prescribedColor = 'white';
        sundaySlot = 'christ_king';
        sacristyNote = 'White or gold festive vestments for Christ the King.';
      } else if (dow === 0) {
        sundaySlot = `ordinary_${otWeek}`;
        title = `Sunday of Week ${otWeek} in Ordinary Time`;
      } else {
        title = `${WEEKDAY_NAMES[dow]} of Week ${otWeek} in Ordinary Time`;
      }
    }
  }

  const liturgicalYearOffset = isAdventOrAfter || (date >= prevAdvent1 && date < new Date(year, 0, 1));
  const sundayLetter = getSundayLetter(year, liturgicalYearOffset);
  const cycleLabel = `Year ${sundayLetter}`;
  const weekdayCycle: '1' | '2' = getWeekdayCycle(date) === 'Cycle I' ? '1' : '2';

  // Check if a fixed Solemnity/Feast/Memorial applies on this date (accounting for Solemnity transfers)
  const effectiveFixedMmdd =
    transferredSolemnityMmdd ??
    (mmdd === '12-08' || mmdd === '03-19' || mmdd === '03-25' ? '' : mmdd);
  const fixedFeast = effectiveFixedMmdd ? FIXED_FEASTS[effectiveFixedMmdd] : undefined;
  const memorial = effectiveFixedMmdd ? FIXED_MEMORIALS[effectiveFixedMmdd] : undefined;

  const isSolemnityActive =
    Boolean(transferredSolemnityMmdd) ||
    (Boolean(fixedFeast) &&
      fixedFeast!.rank === 'Solemnity' &&
      !(season === 'Advent' && dow === 0) &&
      !(season === 'Lent' && dow === 0) &&
      season !== 'Holy Week');

  const isFeastActive =
    Boolean(memorial && memorial.rank === 'Feast' && dow !== 0 && season !== 'Holy Week' && !(season === 'Lent' && dow === 0)) ||
    Boolean(fixedFeast && fixedFeast.rank === 'Feast' && dow !== 0 && season !== 'Holy Week');

  // If Dec 8 / Mar 19 / Mar 25 fell on a suppressed day and was transferred away, clear sundaySlot only if Solemnity applies today
  const eternalFixedOverride = isSolemnityActive || isFeastActive ? effectiveFixedMmdd : undefined;
  const effectiveSundaySlot = isSolemnityActive ? undefined : sundaySlot;
  const effectiveMovableKey = isSolemnityActive ? undefined : movableKey;

  const baseSeasonalPropers = getSeasonalPropers(season, dow === 0 || rank === 'Solemnity', dow);
  const eternalPropers = resolveEternalPropers({
    mmdd,
    season,
    sundayYear: sundayLetter,
    weekdayCycle,
    weekNumber: seasonWeekNumber,
    dow,
    isSunday: dow === 0,
    sundaySlot: effectiveSundaySlot,
    movableKey: effectiveMovableKey,
    fixedOverrideMmdd: eternalFixedOverride,
  });

  const seasonalPropers = eternalPropers
    ? {
        ...baseSeasonalPropers,
        ...eternalPropers,
      }
    : baseSeasonalPropers;

  const gloria =
    rank === 'Solemnity' ||
    rank === 'Feast' ||
    (dow === 0 && season !== 'Advent' && season !== 'Lent' && season !== 'Holy Week');
  const creed = rank === 'Solemnity' || dow === 0;
  const alleluia = season !== 'Lent' && season !== 'Holy Week';

  let result: LiturgicalDay = {
    isoDate,
    season,
    cycleLabel,
    weekLabel,
    title,
    rank,
    prescribedColor,
    gloria,
    creed,
    alleluia,
    sacristyNote,
    ...seasonalPropers,
  };

  // All Souls' Day (11-02) takes precedence even on Sunday in Ordinary Time
  const allowFixedFeast =
    fixedFeast &&
    (isSolemnityActive ||
      effectiveFixedMmdd === '11-02' ||
      (fixedFeast.rank !== 'Solemnity' && dow !== 0 && season !== 'Lent' && season !== 'Holy Week'));

  if (allowFixedFeast && fixedFeast) {
    const fixedScripture = resolveEternalPropers({
      mmdd: effectiveFixedMmdd,
      season,
      sundayYear: sundayLetter,
      weekdayCycle,
      weekNumber: seasonWeekNumber,
      dow,
      isSunday: dow === 0,
      fixedOverrideMmdd: effectiveFixedMmdd,
    });

    result = {
      ...result,
      title: fixedFeast.title,
      rank: fixedFeast.rank,
      prescribedColor: fixedFeast.color,
      sacristyNote: fixedFeast.sacristyNote,
      gloria: fixedFeast.rank === 'Solemnity' || fixedFeast.rank === 'Feast',
      creed: fixedFeast.rank === 'Solemnity',
      entranceAntiphon: fixedFeast.entranceAntiphon,
      collect: fixedFeast.collect,
      firstReading: fixedScripture?.firstReading ?? fixedFeast.firstReading,
      psalm: fixedScripture?.psalm ?? fixedFeast.psalm,
      secondReading: fixedScripture?.secondReading ?? fixedFeast.secondReading,
      gospelAcclamation: fixedScripture?.gospelAcclamation ?? fixedFeast.gospelAcclamation,
      gospel: fixedScripture?.gospel ?? fixedFeast.gospel,
      prayerOverOfferings: fixedFeast.prayerOverOfferings,
      communionAntiphon: fixedFeast.communionAntiphon,
      prayerAfterCommunion: fixedFeast.prayerAfterCommunion,
    };
  } else if (memorial && dow !== 0 && season !== 'Holy Week' && !movableKey) {
    const isLentMem = season === 'Lent' && memorial.rank !== 'Feast';
    result = {
      ...result,
      title: isLentMem ? `${result.title} (Commem. ${memorial.title})` : memorial.title,
      rank: isLentMem ? 'Optional Memorial' : memorial.rank,
      prescribedColor: isLentMem ? 'violet' : memorial.color,
      gloria: memorial.rank === 'Feast',
      creed: memorial.rank === 'Solemnity',
      sacristyNote: isLentMem
        ? `Violet vestments required in Lent; ${memorial.title} may be commemorated in the Collect.`
        : `${memorial.color === 'red' ? 'Red' : 'White'} vestments for the ${memorial.rank.toLowerCase()} of ${memorial.title}.`,
    };
  }

  const curated = CURATED_DATES[isoDate];
  if (curated) {
    result = {
      ...result,
      ...curated,
    };
  }

  return result;
}

export type FastingObservance = 'fast-abstinence' | 'abstinence' | 'none';

export interface OutlookDayEntry {
  isoDate: string;
  dayOfWeekShort: string;
  monthDayLabel: string;
  day: LiturgicalDay;
  fastingRule: FastingObservance;
  fastingLabel: string;
  isSeasonShift: boolean;
  previousSeason: LiturgicalSeason | null;
  isColorShift: boolean;
  previousColor: LiturgicalColor | null;
}

export interface SeasonOutlookSummary {
  startDateIso: string;
  currentSeason: LiturgicalSeason;
  sundayCycle: string;
  weekdayCycle: 'Cycle I' | 'Cycle II';
  daysUntilNextSeason: number;
  nextSeason: LiturgicalSeason;
  nextSeasonIso: string;
  nextSeasonTitle: string;
  solemnityAndFeastCount: number;
  fastingAndPenanceCount: number;
  shiftCount: number;
  upcomingDays: OutlookDayEntry[];
}

export function getWeekdayCycle(date: Date): 'Cycle I' | 'Cycle II' {
  const year = date.getFullYear();
  const advent1 = getFirstSundayOfAdvent(year);
  const liturgicalYear = date >= advent1 ? year + 1 : year;
  return liturgicalYear % 2 === 1 ? 'Cycle I' : 'Cycle II';
}

export function getFastingObservance(
  date: Date,
  day: LiturgicalDay
): { rule: FastingObservance; label: string } {
  const easter = getEasterSunday(date.getFullYear());
  const ashWednesday = addDays(easter, -46);
  const goodFriday = addDays(easter, -2);

  if (diffDays(date, ashWednesday) === 0 || diffDays(date, goodFriday) === 0) {
    return {
      rule: 'fast-abstinence',
      label: 'Obligatory Fast & Abstinence',
    };
  }

  // Fridays outside Solemnities carry Friday penance / abstinence
  if (date.getDay() === 5 && day.rank !== 'Solemnity') {
    if (day.season === 'Lent' || day.season === 'Holy Week') {
      return {
        rule: 'abstinence',
        label: 'Lenten Friday Abstinence',
      };
    }
    return {
      rule: 'abstinence',
      label: 'Friday Penance / Abstinence',
    };
  }

  return { rule: 'none', label: '' };
}

export function getSeasonOutlook(
  startDate: Date,
  horizonDays = 30
): SeasonOutlookSummary {
  const startDay = getLiturgicalDay(startDate);
  const weekdayCycle = getWeekdayCycle(startDate);

  // Look ahead up to 180 days to find next season shift
  let daysUntilNextSeason = 0;
  let nextSeason: LiturgicalSeason = startDay.season;
  let nextSeasonIso = startDay.isoDate;
  let nextSeasonTitle = startDay.title;

  for (let offset = 1; offset <= 180; offset++) {
    const probeDate = addDays(startDate, offset);
    const probeDay = getLiturgicalDay(probeDate);
    if (probeDay.season !== startDay.season) {
      daysUntilNextSeason = offset;
      nextSeason = probeDay.season;
      nextSeasonIso = probeDay.isoDate;
      nextSeasonTitle = probeDay.title;
      break;
    }
  }

  const upcomingDays: OutlookDayEntry[] = [];
  let prevDay = getLiturgicalDay(addDays(startDate, -1));
  let solemnityAndFeastCount = 0;
  let fastingAndPenanceCount = 0;
  let shiftCount = 0;

  for (let offset = 0; offset < horizonDays; offset++) {
    const d = addDays(startDate, offset);
    const dayInfo = getLiturgicalDay(d);
    const fasting = getFastingObservance(d, dayInfo);
    const isSeasonShift = dayInfo.season !== prevDay.season;
    const isColorShift = dayInfo.prescribedColor !== prevDay.prescribedColor;

    if (
      dayInfo.rank === 'Solemnity' ||
      dayInfo.rank === 'Feast' ||
      dayInfo.rank === 'Memorial'
    ) {
      solemnityAndFeastCount++;
    }
    if (fasting.rule !== 'none') {
      fastingAndPenanceCount++;
    }
    if (isSeasonShift || isColorShift) {
      shiftCount++;
    }

    upcomingDays.push({
      isoDate: dayInfo.isoDate,
      dayOfWeekShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      monthDayLabel: d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      day: dayInfo,
      fastingRule: fasting.rule,
      fastingLabel: fasting.label,
      isSeasonShift,
      previousSeason: isSeasonShift ? prevDay.season : null,
      isColorShift,
      previousColor: isColorShift ? prevDay.prescribedColor : null,
    });

    prevDay = dayInfo;
  }

  return {
    startDateIso: startDay.isoDate,
    currentSeason: startDay.season,
    sundayCycle: startDay.cycleLabel,
    weekdayCycle,
    daysUntilNextSeason,
    nextSeason,
    nextSeasonIso,
    nextSeasonTitle,
    solemnityAndFeastCount,
    fastingAndPenanceCount,
    shiftCount,
    upcomingDays,
  };
}