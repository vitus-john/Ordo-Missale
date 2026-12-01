import { LiturgicalDay } from './liturgicalCalendar';

export interface BreviaryPsalmUnit {
  title: string;
  citation: string;
  antiphon: string;
  verses: string[];
  doxology: boolean;
}

export interface BreviaryHourData {
  hourName: 'Lauds' | 'Vespers';
  subtitle: string;
  hymnTitle: string;
  hymnStanzas: string[];
  psalms: BreviaryPsalmUnit[];
  shortReadingCitation: string;
  shortReadingText: string;
  responsory: {
    versicle: string;
    response: string;
  };
  gospelCanticleTitle: string;
  gospelCanticleCitation: string;
  gospelCanticleAntiphon: string;
  gospelCanticleVerses: string[];
  intercessionsIntro: string;
  intercessionsResponse: string;
  intercessions: string[];
  concludingPrayer: string;
}

const BENEDICTUS_VERSES = [
  'Blessed be the Lord, the God of Israel; he has come to his people and set them free.',
  'He has raised up for us a mighty savior, born of the house of his servant David.',
  'Through his holy prophets he promised of old that he would save us from our enemies, from the hands of all who hate us.',
  'He promised to show mercy to our fathers and to remember his holy covenant.',
  'This was the oath he swore to our father Abraham: to set us free from the hands of our enemies, free to worship him without fear, holy and righteous in his sight all the days of our life.',
  'You, my child, shall be called the prophet of the Most High; for you will go before the Lord to prepare his way, to give his people knowledge of salvation by the forgiveness of their sins.',
  'In the tender compassion of our God the dawn from on high shall break upon us, to shine on those who dwell in darkness and the shadow of death, and to guide our feet into the way of peace.',
];

const MAGNIFICAT_VERSES = [
  'My soul proclaims the greatness of the Lord, my spirit rejoices in God my Savior, for he has looked with favor on his lowly servant.',
  'From this day all generations will call me blessed: the Almighty has done great things for me, and holy is his Name.',
  'He has mercy on those who fear him in every generation.',
  'He has shown the strength of his arm, he has scattered the proud in their conceit.',
  'He has cast down the mighty from their thrones, and has lifted up the lowly.',
  'He has filled the hungry with good things, and the rich he has sent away empty.',
  'He has come to the help of his servant Israel for he has remembered his promise of mercy, the promise he made to our fathers, to Abraham and his children for ever.',
];

export function getLaudsForDay(day: LiturgicalDay): BreviaryHourData {
  const isLent = day.season === 'Lent' || day.season === 'Holy Week';
  const isAdvent = day.season === 'Advent';
  const isEaster = day.season === 'Easter';

  const hymnTitle = isAdvent
    ? 'Creator of the Stars of Night (Conditor Alme Siderum)'
    : isLent
    ? 'Now Let Us All with One Accord (Ex More Docti Mystico)'
    : isEaster
    ? 'At the Lamb’s High Feast We Sing (Ad Regias Agni Dapes)'
    : 'Splendor of the Father’s Glory (Splendor Paternae Gloriae)';

  const hymnStanzas = isAdvent
    ? [
        'Creator of the stars of night, Thy people’s everlasting light, O Christ, Redeemer of us all, we pray Thee hear us when we call.',
        'At Thy great Name, exalted now, all knees must bend, all hearts must bow; all things on earth with one accord, like those in heaven, shall call Thee Lord.',
      ]
    : isLent
    ? [
        'Now let us all with one accord, in company with ages past, keep vigil with our heavenly Lord in his temptation and his fast.',
        'So shall we, by thy mercy, Lord, receive the pardon we implore, and join the angels’ joyful song in endless life for evermore.',
      ]
    : isEaster
    ? [
        'At the Lamb’s high feast we sing praise to our victorious King, who has washed us in the tide flowing from his pierced side.',
        'Mighty Victim from the sky, hell’s fierce powers beneath Thee lie; death is conquered in the fight, Thou hast brought us life and light.',
      ]
    : [
        'O splendor of God’s glory bright, O Thou that bringest light from light, O Light of light, light’s living spring, O Day, all days illumining.',
        'Confirm our will to do the right, and keep our hearts from envy’s blight; let faith her eager fires renew, and hate the false, and love the true.',
      ];

  const benedictusAntiphon = isAdvent
    ? 'Look toward the east, O Jerusalem, and see the joy that is coming to you from God.'
    : isLent
    ? 'Return to the Lord your God, for he is gracious and merciful, slow to anger and rich in kindness.'
    : isEaster
    ? 'This is the day the Lord has made; let us rejoice and be glad, alleluia.'
    : `Blessed be the Lord, the God of Israel, who visits his people in peace.${day.alleluia ? '' : ''}`;

  return {
    hourName: 'Lauds',
    subtitle: 'Morning Prayer · Liturgy of the Hours',
    hymnTitle,
    hymnStanzas,
    psalms: [
      {
        title: 'Psalm 63:2–9',
        citation: 'A Soul Thirsting for God',
        antiphon: isAdvent
          ? 'The night is far spent, the day is at hand; let us put on the armor of light.'
          : 'O God, you are my God; for you I long at the dawn of day.',
        verses: [
          'O God, you are my God, for you I long; for you my soul is thirsting. My body pines for you like a dry, weary land without water.',
          'So I gaze on you in the sanctuary to see your strength and your glory. For your love is better than life, my lips will speak your praise.',
          'So I will bless you all my life, in your name I will lift up my hands. My soul shall be filled as with a banquet, my mouth shall praise you with joy.',
        ],
        doxology: true,
      },
      {
        title: 'Canticle · Daniel 3:57–88, 56',
        citation: 'Bless the Lord, All You Works of the Lord',
        antiphon: 'Bless the Lord, all works of the Lord; praise and exalt him above all for ever.',
        verses: [
          'Bless the Lord, all you works of the Lord, praise and exalt him above all for ever. Angels of the Lord, bless the Lord; you heavens, bless the Lord.',
          'Sun and moon, bless the Lord; stars of heaven, bless the Lord. Every shower and dew, bless the Lord; all you winds, bless the Lord.',
          'Let us bless the Father, and the Son, and the Holy Spirit; let us praise and exalt him above all for ever.',
        ],
        doxology: false,
      },
      {
        title: 'Psalm 149:1–6, 9',
        citation: 'The Joy of God’s Faithful People',
        antiphon: isLent
          ? 'Praise the Lord in his sanctuary; let Israel rejoice in its Maker.'
          : 'Sing a new song to the Lord; his praise in the assembly of the faithful.',
        verses: [
          'Sing a new song to the Lord, his praise in the assembly of the faithful. Let Israel rejoice in its Maker, let Zion’s sons exult in their king.',
          'Let them praise his name with dancing and make music with timbrel and harp. For the Lord takes delight in his people; he crowns the poor with salvation.',
        ],
        doxology: true,
      },
    ],
    shortReadingCitation: isAdvent
      ? 'Romans 13:11b–12'
      : isLent
      ? 'Joel 2:12–13'
      : '2 Peter 1:19',
    shortReadingText: isAdvent
      ? 'It is the hour now for you to awake from sleep. For our salvation is nearer now than when we first believed; the night is advanced, the day is at hand.'
      : isLent
      ? 'Even now, says the LORD, return to me with your whole heart, with fasting, and weeping, and mourning; rend your hearts, not your garments, and return to the LORD, your God.'
      : 'We possess the prophetic message that is altogether reliable. You will do well to be attentive to it, as to a lamp shining in a dark place, until day dawns and the morning star rises in your hearts.',
    responsory: isLent
      ? {
          versicle: 'God himself will set me free from the hunter’s snare.',
          response: 'From those who would trap me with lying words, and from the hunter’s snare.',
        }
      : {
          versicle: 'Into your hands, Lord, I commend my spirit.',
          response: 'You have redeemed us, Lord God of truth.',
        },
    gospelCanticleTitle: 'Benedictus · Canticle of Zechariah',
    gospelCanticleCitation: 'Luke 1:68–79',
    gospelCanticleAntiphon: benedictusAntiphon,
    gospelCanticleVerses: BENEDICTUS_VERSES,
    intercessionsIntro: 'Let us pray to Christ the Lord, the light of the world and dawn from on high:',
    intercessionsResponse: 'Lord, guide our steps into the way of peace.',
    intercessions: [
      'Bless the Church gathered across every nation today, and strengthen her bishops, priests, and deacons in faithful ministry.',
      'Look with compassion on the sick, the lonely, and all who labor under heavy burdens this morning.',
      'Sanctify our work and our prayer today, that every word and deed may give glory to your Name.',
    ],
    concludingPrayer: day.collect,
  };
}

export function getVespersForDay(day: LiturgicalDay): BreviaryHourData {
  const isLent = day.season === 'Lent' || day.season === 'Holy Week';
  const isAdvent = day.season === 'Advent';
  const isEaster = day.season === 'Easter';

  const hymnTitle = isAdvent
    ? 'O Come, O Come, Emmanuel (Veni, Veni, Emmanuel)'
    : isLent
    ? 'Lord, Who Throughout These Forty Days'
    : isEaster
    ? 'O Sons and Daughters, Let Us Sing (O Filii et Filiae)'
    : 'O Radiant Light (Phos Hilaron)';

  const hymnStanzas = isAdvent
    ? [
        'O come, O come, Emmanuel, and ransom captive Israel, that mourns in lonely exile here until the Son of God appear.',
        'Rejoice! Rejoice! Emmanuel shall come to thee, O Israel.',
      ]
    : isLent
    ? [
        'Lord, who throughout these forty days for us didst fast and pray, teach us with thee to mourn our sins, and close by thee to stay.',
        'Abide with us, that so, this life of suffering overpast, an Easter of unending joy we may attain at last.',
      ]
    : isEaster
    ? [
        'O sons and daughters, let us sing! The King of heaven, the glorious King, o’er death today rose triumphing. Alleluia!',
        'On this most holy day of days, to God your hearts and voices raise, in laud, and jubilee and praise. Alleluia!',
      ]
    : [
        'O gracious Light, Lord Jesus Christ, in you the Father’s glory shone. Immortal, holy, blest is he, and blest are you, his holy Son.',
        'Now sunset comes, but light shines forth, the lamps are lit to pierce the night. Praise Father, Son, and Spirit: God who dwells in the eternal light.',
      ];

  const magnificatAntiphon = isAdvent
    ? 'Come, Lord, do not delay; forgive the sins of your people, and gather all nations into your peace.'
    : isLent
    ? 'By the word of truth and the power of God, let us present ourselves as servants of righteousness.'
    : isEaster
    ? 'Abide with us, Lord, for it is evening and the day is now far spent, alleluia.'
    : 'My soul proclaims the greatness of the Lord, for he has looked with favor on his lowly servant.';

  return {
    hourName: 'Vespers',
    subtitle: 'Evening Prayer · Liturgy of the Hours',
    hymnTitle,
    hymnStanzas,
    psalms: [
      {
        title: 'Psalm 141:1–9',
        citation: 'Evening Prayer of the Faithful',
        antiphon: 'Let my prayer rise before you like incense, O Lord; the lifting up of my hands like an evening sacrifice.',
        verses: [
          'I have called to you, Lord; hasten to help me! Hear my voice when I cry to you. Let my prayer arise before you like incense, the raising of my hands like an evening oblation.',
          'Set, O Lord, a guard over my mouth; keep watch, O Lord, at the door of my lips! Do not turn my heart to things that are wrong, to evil deeds with men who are sinners.',
        ],
        doxology: true,
      },
      {
        title: 'Psalm 116:1–9',
        citation: 'Thanksgiving in the Evening',
        antiphon: 'I will walk in the presence of the Lord in the land of the living.',
        verses: [
          'I love the Lord for he has heard the cry of my appeal; for he turned his ear to me in the day when I called him.',
          'How gracious is the Lord, and just; our God has compassion. The Lord protects the simple hearts; I was helpless so he saved me.',
        ],
        doxology: true,
      },
      {
        title: 'Canticle · Philippians 2:6–11',
        citation: 'Christ, God’s Servant',
        antiphon: 'At the name of Jesus every knee must bend, in heaven, on earth, and under the earth.',
        verses: [
          'Though he was in the form of God, Jesus did not deem equality with God something to be grasped at. Rather, he emptied himself and took the form of a slave, being born in the likeness of men.',
          'He humbled himself, becoming obedient to death, even death on a cross. Because of this, God highly exalted him and bestowed on him the name above every other name.',
        ],
        doxology: true,
      },
    ],
    shortReadingCitation: '1 Peter 1:13–16',
    shortReadingText:
      'Gird up the loins of your mind, live soberly, and set your hopes completely on the grace to be brought to you at the revelation of Jesus Christ. Like obedient children, be holy in every aspect of your conduct.',
    responsory: isLent
      ? {
          versicle: 'Heal my soul, O Lord, for I have sinned against you.',
          response: 'Have mercy on me and heal my soul.',
        }
      : {
          versicle: 'Our help is in the name of the Lord.',
          response: 'Who made heaven and earth.',
        },
    gospelCanticleTitle: 'Magnificat · Canticle of Mary',
    gospelCanticleCitation: 'Luke 1:46–55',
    gospelCanticleAntiphon: magnificatAntiphon,
    gospelCanticleVerses: MAGNIFICAT_VERSES,
    intercessionsIntro: 'At the close of day, let us offer our evening intercessions to God the Father Almighty:',
    intercessionsResponse: 'Lord, hear our evening prayer.',
    intercessions: [
      'Watch over your Church tonight; grant unity to Christians and steadfastness to all who bear witness to the Gospel.',
      'Bring comfort to the afflicted, shelter to the homeless, and peaceful rest to those who watch through the night.',
      'Receive into the light of your presence all the faithful departed, especially those remembered in today’s Mass.',
    ],
    concludingPrayer:
      day.prayerAfterCommunion ||
      'Lord God, watch over us this night and grant that, resting in your peace, we may wake to praise your goodness at dawn.',
  };
}
