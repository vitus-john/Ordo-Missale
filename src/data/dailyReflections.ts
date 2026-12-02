import { LiturgicalDay } from './liturgicalCalendar';

export interface HomilyPoint {
  heading: string;
  insight: string;
  citation: string;
}

export interface DailyHomilyReflection {
  themeTitle: string;
  centralFocus: string;
  scriptureBridge: string;
  meditation: string;
  homilyPoints: HomilyPoint[];
  pastoralTakeaway: string;
  patristicQuote: {
    text: string;
    author: string;
  };
}

/**
 * Resolves a concise, lectionary-grounded reflection and homily preparation guide
 * tailored directly to the readings, psalm, and liturgical celebration of the day.
 */
export function getDailyReflectionForDay(day: LiturgicalDay): DailyHomilyReflection {
  const gospelRef = day.gospel.citation;
  const firstRef = day.firstReading.citation;
  const psalmRef = day.psalm.citation;
  const secondRef = day.secondReading?.citation;
  const bridge = [firstRef, psalmRef, secondRef, gospelRef].filter(Boolean).join(' · ');

  // 1. Specific Gospel & Feast Matchers (curated dates + fixed solemnities/feasts)
  if (gospelRef.includes('Matthew 24:37–44')) {
    return {
      themeTitle: 'Watchfulness at the Threshold of Grace',
      centralFocus:
        'Christian vigilance is not anxious fear of the future, but joyful readiness to walk in the light of Christ who comes today.',
      scriptureBridge: bridge,
      meditation:
        'Isaiah envisions all nations streaming uphill toward the house of the Lord, where weapons are forged into instruments of peace. St. Paul warns that the hour to wake from spiritual drowsiness is now, urging us to put on the armor of light. In the Gospel, Jesus compares the coming of the Son of Man to ordinary daily life—fields, mills, meals—reminding the parish that holiness is forged in attentive fidelity inside ordinary routines.',
      homilyPoints: [
        {
          heading: 'From Swords to Plowshares',
          insight:
            'Advent begins not with nostalgia, but with God’s promise to disarm human division when we walk in His paths.',
          citation: firstRef,
        },
        {
          heading: 'Put On the Lord Jesus Christ',
          insight:
            'Spiritual sleep is complacency; waking up means choosing charity, sobriety, and light in concrete daily habits.',
          citation: secondRef ?? psalmRef,
        },
        {
          heading: 'Stay Awake in Ordinary Hours',
          insight:
            'Christ meets us in the field and at the mill—faithful attention to present duty is the surest Advent preparation.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Invite the congregation to name one quiet "armor of light" habit—morning prayer, reconciliation, or peacemaking at home—for this first week of Advent.',
      patristicQuote: {
        text: '“Let us wake up, because the Lord is near; let us cast off the works of darkness and walk honestly as in the day.”',
        author: 'St. Cyril of Jerusalem',
      },
    };
  }

  if (gospelRef.includes('Luke 23:35–43')) {
    return {
      themeTitle: 'The King Who Reigns from the Cross',
      centralFocus:
        'Christ’s kingship subverts worldly power by offering mercy and paradise from a wooden throne of self-giving love.',
      scriptureBridge: bridge,
      meditation:
        'David is anointed shepherd-king at Hebron by tribes recognizing their shared flesh and bone with him. St. Paul lifts our eyes to the cosmic King in whom all things hold together and through whose Blood peace is made. Yet Luke reveals that royal throne unmistakably at Calvary: mocked by rulers, Jesus speaks His first royal decree to a repentant thief—"Today you will be with me in Paradise."',
      homilyPoints: [
        {
          heading: 'A Shepherd of Bone and Flesh',
          insight:
            'Christ does not rule from afar; in the Incarnation He shares our vulnerability as our brother and shepherd.',
          citation: firstRef,
        },
        {
          heading: 'Peace Through the Blood of His Cross',
          insight:
            'True dominion reconciles enemies and rescues believers from darkness into the Kingdom of the beloved Son.',
          citation: secondRef ?? psalmRef,
        },
        {
          heading: 'Remember Me in Your Kingdom',
          insight:
            'No past failure locks anyone outside the King’s mercy when met with humble trust.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Encourage the faithful to bow before Christ the King not only in solemn liturgy, but by bringing one hidden regret to His mercy.',
      patristicQuote: {
        text: '“O wondrous exchange! A thief steals paradise, and a crucified King unlocks heaven with a single word of mercy.”',
        author: 'St. John Chrysostom',
      },
    };
  }

  if (gospelRef.includes('Luke 21:20–28')) {
    return {
      themeTitle: 'Standing Erect When Shadows Lengthen',
      centralFocus:
        'When earthly certainties shake, disciples neither panic nor despair—they lift their heads because redemption is near.',
      scriptureBridge: bridge,
      meditation:
        'As the liturgical year draws toward its close, Revelation contrasts the collapse of arrogant empires with the enduring joy of the Lamb’s wedding feast. In Luke’s Gospel, Jesus speaks candidly about upheaval in Jerusalem and cosmic signs, yet ends with an unexpected command: stand erect and raise your heads. Christian hope rests not on fragile human stability, but on the nearness of the Lord who comes to redeem.',
      homilyPoints: [
        {
          heading: 'Earthly Kingdoms Pass; the Feast Endures',
          insight:
            'What looks permanent in the world fades, while fidelity to the Lamb prepares us for the eternal banquet.',
          citation: firstRef,
        },
        {
          heading: 'Lift Your Heads in Hope',
          insight:
            'Believers look at turmoil through Easter eyes: every ending in Christ’s hands becomes a threshold of redemption.',
          citation: gospelRef,
        },
        {
          heading: 'Rejoice in the Lord’s Goodness',
          insight:
            'Psalm 100 anchors end-times watchfulness in daily gratitude and thanksgiving.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Offer reassurance to parishioners carrying anxiety about world events or family trials, pointing them back to Eucharistic thanksgiving.',
      patristicQuote: {
        text: '“When the world grows old and shakes, let the Christian’s heart grow young in hope, because our Redeemer stands at the door.”',
        author: 'St. Gregory the Great',
      },
    };
  }

  if (gospelRef.includes('Luke 2:16–21')) {
    return {
      themeTitle: 'Mary Kept All These Things in Her Heart',
      centralFocus:
        'Entering the new year under Mary’s motherhood teaches us to ponder God’s quiet faithfulness and carry His peace into the world.',
      scriptureBridge: bridge,
      meditation:
        'The priestly blessing of Numbers places God’s own Name and radiant peace over His people at the threshold of a new year. St. Paul reveals the mystery behind that blessing: God sent His Son, born of a woman, making us adopted children who cry "Abba, Father." Meanwhile, Luke contrasts the shepherds’ joyful haste with Mary’s contemplative silence—she treasures and ponders these wonders in her heart.',
      homilyPoints: [
        {
          heading: 'The Lord’s Shining Face',
          insight:
            'God begins every new season by blessing His people with peace rather than fear.',
          citation: firstRef,
        },
        {
          heading: 'Born of a Woman, Adopted as Sons',
          insight:
            'Mary’s divine motherhood is the doorway through which we become true children of the Father.',
          citation: secondRef ?? psalmRef,
        },
        {
          heading: 'Contemplative Heart',
          insight:
            'Pondering God’s word like Mary guards the soul from rushing past grace.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Suggest that families pray the Aaronic blessing over their household as the new year begins.',
      patristicQuote: {
        text: '“Mary conceived Christ in her heart by faith before she bore him in her womb.”',
        author: 'St. Augustine of Hippo',
      },
    };
  }

  if (gospelRef.includes('Matthew 1:16, 18–21, 24a')) {
    return {
      themeTitle: 'Just and Silent Obedience: St. Joseph',
      centralFocus:
        'St. Joseph shows that heroic sanctity often speaks through quiet righteousness, protective courage, and prompt obedience to God’s word.',
      scriptureBridge: bridge,
      meditation:
        'Nathan promises David an everlasting house and throne, a covenant fulfilled in Jesus through the legal paternity of Joseph, son of David. Faced with a mystery beyond human comprehension, Joseph refuses to shame Mary and waits in silence until the angel clarifies God’s plan. Notice that Matthew records not a single spoken word from Joseph—only immediate, faithful action upon waking.',
      homilyPoints: [
        {
          heading: 'Heir to the Promise of David',
          insight:
            'God weaves His eternal covenant through ordinary, faithful families.',
          citation: firstRef,
        },
        {
          heading: 'Righteousness Tempered by Mercy',
          insight:
            'True justice never humiliates the vulnerable; Joseph protects Mary even before he understands.',
          citation: gospelRef,
        },
        {
          heading: 'Prompt Awakening to God’s Call',
          insight:
            'Joseph arose and did as the Lord commanded—sanctity is measured by obedience.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Hold up St. Joseph as a model for fathers, workers, and anyone discerning a difficult decision in silence and trust.',
      patristicQuote: {
        text: '“Joseph did not ask for signs or delay with excuses; waking from sleep, he obeyed straightway.”',
        author: 'St. Bernard of Clairvaux',
      },
    };
  }

  if (gospelRef.includes('Matthew 16:13–19')) {
    return {
      themeTitle: 'Upon This Rock: Confession and Martyrdom',
      centralFocus:
        'The Church stands firm not on human strength, but on Peter’s Spirit-revealed confession and Paul’s fearless proclamation sealed in blood.',
      scriptureBridge: bridge,
      meditation:
        'In Acts, the imprisoned Peter is awakened by light and freed through the fervent prayer of the whole Church. At Caesarea Philippi, Simon speaks what flesh and blood cannot invent: "You are the Christ, the Son of the living God." Today’s solemnity pairs Peter’s confession of faith with Paul’s missionary endurance, reminding the Church that unity and witness flow from Christ our cornerstone.',
      homilyPoints: [
        {
          heading: 'Prayer Loosens Every Chain',
          insight:
            'When the Church prays fervently together, no prison door can silence the Gospel.',
          citation: firstRef,
        },
        {
          heading: 'Who Do You Say That I Am?',
          insight:
            'Christian life hinges on moving from secondhand opinions about Jesus to personal confession of faith.',
          citation: gospelRef,
        },
        {
          heading: 'Guided by Apostolic Witness',
          insight:
            'Faith in Christ unites diversity of temperament—Peter and Paul—into one Church.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Ask parishioners to answer Christ’s personal question anew today: "Who do you say that I am?"',
      patristicQuote: {
        text: '“One day, one city, one faith unites the two princes of the Apostles—both crowned in Rome for the same Lord.”',
        author: 'St. Leo the Great',
      },
    };
  }

  if (gospelRef.includes('Matthew 5:1–12a')) {
    return {
      themeTitle: 'The Beatitudes as Portrait of the Saints',
      centralFocus:
        'Holiness is not reserved for an unreachable elite—the Beatitudes trace the everyday path of mercy, humility, and purity of heart.',
      scriptureBridge: bridge,
      meditation:
        'John beholds an uncountable multitude from every tongue and nation standing before the Lamb—proof that grace triumphs in ordinary lives across history. On the hillside, Jesus proclaims the Beatitudes not as abstract ideals, but as a portrait of His own Heart shared with His friends. Every saint we venerate today simply lived one or more of these Beatitudes until Christ shone through them.',
      homilyPoints: [
        {
          heading: 'A Countless Multitude',
          insight:
            'Heaven is populated by ordinary men, women, and children washed clean by the Lamb’s mercy.',
          citation: firstRef,
        },
        {
          heading: 'Clean of Heart Who Seek His Face',
          insight:
            'Psalm 24 turns holiness into longing: desiring to see God’s face above all passing applause.',
          citation: psalmRef,
        },
        {
          heading: 'Blessed Are the Meek and Merciful',
          insight:
            'The Beatitudes invert worldly status, promising joy precisely where the world expects loss.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Invite each person to pick one Beatitude—such as peacemaking or mercy—to practice intentionally this week.',
      patristicQuote: {
        text: '“The saints are like stained-glass windows—ordinary glass transfigured when the light of Christ shines through.”',
        author: 'Traditional Pastoral Reflection',
      },
    };
  }

  if (gospelRef.includes('John 6:37–40')) {
    return {
      themeTitle: 'In the Hand of God: Hope Beyond the Grave',
      centralFocus:
        'Death never separates the faithful from Christ, whose Father wills that none entrusted to the Son be lost.',
      scriptureBridge: bridge,
      meditation:
        'The Book of Wisdom comforts grieving hearts with quiet certainty: "The souls of the just are in the hand of God, and no torment shall touch them." Psalm 23 walks right into the dark valley, testifying that the Good Shepherd’s rod and staff remain beside us. In John’s Bread of Life discourse, Jesus promises personally to raise up on the last day everyone who sees the Son and believes.',
      homilyPoints: [
        {
          heading: 'They Are in Peace',
          insight:
            'What looks like utter loss to human eyes is, in God’s mercy, passage into enduring peace.',
          citation: firstRef,
        },
        {
          heading: 'Even in the Dark Valley',
          insight:
            'Grief is real, yet the Shepherd walks through the shadow of death ahead of His flock.',
          citation: psalmRef,
        },
        {
          heading: 'Nothing Given to Christ Is Lost',
          insight:
            'Resurrection hope rests on the Father’s unbreakable will to gather every believer home.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Encourage prayers and works of mercy offered for departed loved ones and for parish families mourning a recent loss.',
      patristicQuote: {
        text: '“We do not lose those whom we send ahead to God; we simply follow them along the road.”',
        author: 'St. Ambrose of Milan',
      },
    };
  }

  if (gospelRef.includes('Matthew 4:18–22')) {
    return {
      themeTitle: 'At Once They Left Their Nets: St. Andrew',
      centralFocus:
        'Apostolic discipleship begins with an immediate, generous response to Christ’s call right beside our ordinary work.',
      scriptureBridge: bridge,
      meditation:
        'St. Paul reminds us that faith comes by hearing—and someone must be sent so others can hear and confess Jesus as Lord. Along the Sea of Galilee, Jesus does not recruit Andrew from a distant academy, but right where he is casting nets with Simon Peter. Andrew’s promptness becomes his lifelong hallmark: he follows first, and immediately brings his brother to Jesus.',
      homilyPoints: [
        {
          heading: 'Faith Comes from What Is Heard',
          insight:
            'Ordinary witnesses carry the Gospel to the ends of the earth by speaking what they have received.',
          citation: firstRef,
        },
        {
          heading: 'Called Amid Daily Labor',
          insight:
            'Jesus meets Andrew and Peter mending and casting nets—vocation sanctifies daily work.',
          citation: gospelRef,
        },
        {
          heading: 'Bringing Others to Christ',
          insight:
            'True encounter with Jesus naturally overflows into inviting family and friends.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Challenge parishioners to "be an Andrew" this week by personally inviting one friend or family member to Mass or prayer.',
      patristicQuote: {
        text: '“Andrew first found his own brother and led him to the Light; love cannot keep Christ hidden.”',
        author: 'St. Gregory Nazianzen',
      },
    };
  }

  if (gospelRef.includes('Luke 1:26–38')) {
    return {
      themeTitle: 'Full of Grace: Mary’s Fiat Unlocks Redemption',
      centralFocus:
        'Where humanity hid in fear after the Fall, Mary answers God’s call with fearless trust and becomes the dwelling place of the Savior.',
      scriptureBridge: bridge,
      meditation:
        'Genesis records the first sorrowful question after sin—"Where are you?"—alongside the first promise that the woman’s offspring will crush the serpent. Psalm 98 breaks into a new song because God has kept His covenant mercy in sight of all nations. In Nazareth, Gabriel greets Mary not merely as favored, but as "full of grace," and her humble "Let it be done to me" reverses Eve’s disobedience.',
      homilyPoints: [
        {
          heading: 'From Hiding to Trusting',
          insight:
            'Sin makes us hide from God; grace heals shame and restores joyful communion.',
          citation: firstRef,
        },
        {
          heading: 'Nothing Is Impossible for God',
          insight:
            'Mary’s holiness is God’s prevenient gift preparing a pure dwelling for His Son.',
          citation: gospelRef,
        },
        {
          heading: 'A New Song of Salvation',
          insight:
            'Every believer shares in Mary’s joy when we say "yes" to God’s word.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Invite the faithful to offer their own quiet "fiat" to whatever duty or cross God places before them today.',
      patristicQuote: {
        text: '“The knot of Eve’s disobedience was untied by the obedience of Mary.”',
        author: 'St. Irenaeus of Lyons',
      },
    };
  }

  if (gospelRef.includes('John 1:1–18')) {
    return {
      themeTitle: 'The Word Became Flesh Among Us',
      centralFocus:
        'The eternal Word of God pitches His tent inside human history so we may behold His glory, full of grace and truth.',
      scriptureBridge: bridge,
      meditation:
        'Isaiah sees watchmen rejoicing over the ruins of Jerusalem as messengers proclaim peace and God’s universal salvation. Hebrews declares that God’s partial messages through the prophets have reached their summit in the Son, the exact imprint of His being. John’s Prologue lifts us from the manger to eternity: the Light that darkness cannot overcome has made His dwelling right beside us.',
      homilyPoints: [
        {
          heading: 'Glad Tidings on the Mountains',
          insight:
            'Christmas announces peace not as sentimental wishful thinking, but because God reigns.',
          citation: firstRef,
        },
        {
          heading: 'He Has Spoken in His Son',
          insight:
            'In Jesus, God does not merely send a word—He gives Himself.',
          citation: secondRef ?? psalmRef,
        },
        {
          heading: 'Grace Upon Grace',
          insight:
            'Welcoming the Word empowers ordinary people to become children of God.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Remind the parish that the Christmas light we adore in church is meant to shine patiently through our homes.',
      patristicQuote: {
        text: '“God became human so that humanity might share in the divine life.”',
        author: 'St. Athanasius of Alexandria',
      },
    };
  }

  // 2. Seasonal Lectionary Matchers (covering Advent, Lent, Easter/Christmas, Ordinary Time)
  if (gospelRef.includes('Luke 10:21–24')) {
    return {
      themeTitle: 'Revealed to the Childlike',
      centralFocus:
        'God’s wisdom blossoms in humble, attentive hearts while the Messiah brings justice and refuge to the poor.',
      scriptureBridge: bridge,
      meditation:
        'Isaiah prophesies a tender shoot rising from a felled stump, anointed with the sevenfold Spirit to defend the afflicted and establish peace. Psalm 72 echoes that messianic hope, praising the king who rescues the lowly when no one helps them. In Luke, Jesus rejoices in the Spirit because this very Kingdom is revealed not to self-sufficient pride, but to childlike wonder.',
      homilyPoints: [
        {
          heading: 'A Shoot from the Stump of Jesse',
          insight:
            'Even when life feels cut down, God’s Spirit brings new green life from hidden roots.',
          citation: firstRef,
        },
        {
          heading: 'Justice for the Afflicted',
          insight:
            'Waiting for Christ means caring actively for the poor and forgotten in our parish.',
          citation: psalmRef,
        },
        {
          heading: 'Blessed Are the Eyes That See',
          insight:
            'Wonder and simplicity open our eyes to recognize God already at work among us.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Encourage childlike simplicity in prayer today—asking the Holy Spirit to renew wonder at Christ’s nearness.',
      patristicQuote: {
        text: '“To the little ones the Father reveals His Son, for humility makes space for truth.”',
        author: 'St. Bede the Venerable',
      },
    };
  }

  if (gospelRef.includes('Matthew 6:1–6, 16–18')) {
    return {
      themeTitle: 'In the Inner Room Where the Father Sees',
      centralFocus:
        'Lenten prayer, fasting, and almsgiving purify our motives so we seek the Father’s gaze rather than human applause.',
      scriptureBridge: bridge,
      meditation:
        'The Prophet Joel calls the whole assembly back to a merciful God—"rend your hearts, not your garments"—grounding penance in confidence that God is rich in kindness. Psalm 51 gives voice to that contrite heart asking God to create a clean spirit within us. Jesus then safeguards our Lenten disciplines in Matthew 6: do good quietly before the Father who sees in secret.',
      homilyPoints: [
        {
          heading: 'Rend Your Hearts',
          insight:
            'Outward fasting only bears fruit when joined to interior conversion and mercy.',
          citation: firstRef,
        },
        {
          heading: 'A Clean Heart Create for Me',
          insight:
            'True repentance is hopeful because God’s mercy is greater than our guilt.',
          citation: psalmRef,
        },
        {
          heading: 'Close the Door and Pray',
          insight:
            'Prayer, fasting, and almsgiving heal our disordered desire for approval.',
          citation: gospelRef,
        },
      ],
      pastoralTakeaway:
        'Invite the faithful to practice one quiet act of charity or hidden sacrifice today known only to God.',
      patristicQuote: {
        text: '“Fast from malice, fast from harsh words, and let your almsgiving speak to the Father in secret.”',
        author: 'St. John Chrysostom',
      },
    };
  }

  if (gospelRef.includes('John 20:19–23')) {
    return {
      themeTitle: 'Peace Be With You: Behind Locked Doors',
      centralFocus:
        'The Risen Christ enters our locked fears bearing His wounds, breathing His peace, and commissioning us in the Spirit.',
      scriptureBridge: bridge,
      meditation:
        'In Acts, Peter boldly proclaims that death could not hold Jesus of Nazareth because God’s foreknowledge turned Calvary into triumph. Psalm 118 celebrates that reversal—the stone rejected by builders has become the cornerstone. In John 20, the Risen Lord steps past locked doors not with reproach for fearful disciples, but with peace, His pierced hands, and the breath of forgiveness.',
      homilyPoints: [
        {
          heading: 'The Rejected Cornerstone',
          insight:
            'In Christ’s Resurrection, suffering and rejection never have the final word.',
          citation: psalmRef,
        },
        {
          heading: 'Jesus Stood in Their Midst',
          insight:
            'No locked door of fear or past failure can keep the Risen Lord out.',
          citation: gospelRef,
        },
        {
          heading: 'As the Father Sent Me, So I Send You',
          insight:
            'Easter peace sends us outward as instruments of reconciliation and joy.',
          citation: firstRef,
        },
      ],
      pastoralTakeaway:
        'Share one word of Easter peace or forgiveness today with someone behind a "locked door" of estrangement.',
      patristicQuote: {
        text: '“Where Christ breathes His Spirit, fear gives way to peace and sorrow becomes apostolic joy.”',
        author: 'St. Cyril of Alexandria',
      },
    };
  }

  if (gospelRef.includes('Mark 10:46–52')) {
    return {
      themeTitle: 'Take Courage; Jesus Is Calling You',
      centralFocus:
        'Persistent prayer pierces every crowd and excuse when we cry out honestly, "Master, I want to see."',
      scriptureBridge: bridge,
      meditation:
        'Sirach assures the lowly that God listens without partiality—the prayer of the humble pierces the clouds until the Most High responds. Psalm 34 echoes that promise: the Lord hears the cry of the poor and rescues them from distress. Blind Bartimaeus embodies both texts: silenced by the crowd, he cries louder, throws aside his cloak, and receives sight to follow Jesus on the way.',
      homilyPoints: [
        {
          heading: 'The Prayer of the Lowly Pierces the Clouds',
          insight:
            'God never dismisses an honest cry from someone feeling overlooked or weak.',
          citation: firstRef,
        },
        {
          heading: 'Throw Aside the Cloak',
          insight:
            'To meet Jesus, Bartimaeus lets go of his only security on the roadside.',
          citation: gospelRef,
        },
        {
          heading: 'Following Him on the Way',
          insight:
            'Spiritual healing always leads into grateful discipleship.',
          citation: psalmRef,
        },
      ],
      pastoralTakeaway:
        'Ask listeners what "cloak" of fear or habit they need to leave behind today to walk more freely with Christ.',
      patristicQuote: {
        text: '“He cast off his beggar’s cloak and ran to Christ, teaching us to leave every obstacle behind when Jesus calls.”',
        author: 'St. Jerome',
      },
    };
  }

  const seasonalThemes: Record<
    string,
    {
      title: string;
      focus: string;
      quoteText: string;
      quoteAuthor: string;
      takeaway: string;
    }
  > = {
    Advent: {
      title: 'Watchful Hope in the Lord’s Coming',
      focus:
        'Advent teaches the Church to prepare a straight path for Christ through repentance, prophetic hope, and quiet charity.',
      quoteText:
        '“Let us prepare our hearts as a dwelling place for the Lord, who comes with mercy and truth.”',
      quoteAuthor: 'St. Leo the Great',
      takeaway:
        'Take five quiet minutes today to re-read the Gospel passage and ask where Christ is inviting deeper readiness in your home.',
    },
    Christmas: {
      title: 'Beholding the Light Made Flesh',
      focus:
        'Christmastide invites us to ponder the humility of the Incarnation and carry Christ’s peace into ordinary family life.',
      quoteText:
        '“Today true peace has come down from heaven to earth; let every heart welcome the newborn King.”',
      quoteAuthor: 'St. Augustine of Hippo',
      takeaway:
        'Share one simple act of Christmas peace or hospitality today in honor of the Word made flesh.',
    },
    Lent: {
      title: 'Conversion of Heart Along the Lenten Way',
      focus:
        'Through prayer, fasting, and almsgiving, the Lord purifies our desires and draws us closer to the Paschal Mystery.',
      quoteText:
        '“Let us return to the Lord with our whole heart, trusting more in His mercy than in our own strength.”',
      quoteAuthor: 'St. John Chrysostom',
      takeaway:
        'Choose one quiet sacrifice or act of reconciliation today in response to the Word proclaimed at Mass.',
    },
    'Holy Week': {
      title: 'Following Christ Through the Cross to Glory',
      focus:
        'Holy Week draws us from fleeting applause to the faithful love of Jesus who gives His life for our salvation.',
      quoteText:
        '“The Cross of Christ is the key that opens paradise and reveals the measure of God’s love.”',
      quoteAuthor: 'St. Rose of Lima',
      takeaway:
        'Spend unhurried time meditating before the Crucifix today with the Gospel reading of the Passion or Holy Week.',
    },
    Easter: {
      title: 'Walking in the Newness of Easter Joy',
      focus:
        'The Risen Lord strengthens the Church through His Spirit so every believer becomes a joyful witness to eternal life.',
      quoteText:
        '“Christ has risen from the dead, trampling down death by death and bestowing life upon those in the tombs.”',
      quoteAuthor: 'Paschal Troparion',
      takeaway:
        'Offer a prayer of thanksgiving for the grace of your Baptism and share a word of Easter encouragement today.',
    },
    'Ordinary Time': {
      title: 'Discipleship in the Rhythm of Ordinary Grace',
      focus:
        'In Ordinary Time, Christ forms our daily habits through patient fidelity, attentive listening to Scripture, and humble charity.',
      quoteText:
        '“Do not lose peace in ordinary duties; holiness grows wherever daily love is offered to God.”',
      quoteAuthor: 'St. Francis de Sales',
      takeaway:
        'Pause before one routine responsibility today and offer it deliberately in union with Christ’s Gospel.',
    },
  };

  const seasonal = seasonalThemes[day.season] ?? seasonalThemes['Ordinary Time'];

  return {
    themeTitle:
      day.rank === 'Memorial' || day.rank === 'Feast' || day.rank === 'Solemnity'
        ? `${day.title}`
        : seasonal.title,
    centralFocus: seasonal.focus,
    scriptureBridge: bridge,
    meditation: `For ${day.title} (${day.weekLabel}, ${day.cycleLabel}), the Lectionary pairs ${firstRef} with ${psalmRef}${secondRef ? ` and ${secondRef}` : ''}, leading us directly into ${gospelRef}. Together these Scriptures invite the faithful to listen attentively to God’s Word, pray the psalm’s refrain from the heart, and respond with concrete fidelity throughout the day.`,
    homilyPoints: [
      {
        heading: 'Scriptural Witness in the First Reading',
        insight: `Proclaimed from ${firstRef}, today’s first reading sets the salvation-history foundation for the liturgy.`,
        citation: firstRef,
      },
      {
        heading: 'Praying the Responsorial Psalm',
        insight: `Through ${psalmRef} (“${day.psalm.response}”), the Church answers God’s Word with praise, trust, and supplication.`,
        citation: psalmRef,
      },
      {
        heading: 'Listening to Christ in the Gospel',
        insight: `In ${gospelRef}, our Lord summons His disciples to living faith, discernment, and active charity.`,
        citation: gospelRef,
      },
    ],
    pastoralTakeaway: seasonal.takeaway,
    patristicQuote: {
      text: seasonal.quoteText,
      author: seasonal.quoteAuthor,
    },
  };
}
