export type MysteryCycleId = 'joyful' | 'luminous' | 'sorrowful' | 'glorious';

export type RosarySceneKey =
  | 'annunciation'
  | 'visitation'
  | 'nativity'
  | 'presentation'
  | 'finding_temple'
  | 'baptism'
  | 'cana'
  | 'proclamation'
  | 'transfiguration'
  | 'eucharist'
  | 'agony'
  | 'scourging'
  | 'crowning_thorns'
  | 'carrying_cross'
  | 'crucifixion'
  | 'resurrection'
  | 'ascension'
  | 'pentecost'
  | 'assumption'
  | 'coronation';

export interface RosaryMystery {
  id: string;
  cycle: MysteryCycleId;
  decadeNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  latinTitle: string;
  scriptureRef: string;
  scriptureQuote: string;
  fruit: string;
  explanation: string;
  reflection: string;
  prayerGuidance: string;
  sceneKey: RosarySceneKey;
  generatedImage?: string;
}

export interface RosaryCycleInfo {
  id: MysteryCycleId;
  name: string;
  daysLabel: string;
  shortDays: string;
  accentHex: string;
  summary: string;
  mysteries: RosaryMystery[];
}

export interface RosaryPrayerText {
  id: string;
  title: string;
  latinTitle?: string;
  english: string;
  latin?: string;
}

export interface RosaryStep {
  stepIndex: number; // 0..60 (maps 1-to-1 to the 61 3D parts)
  beadKind: 'crucifix' | 'pater' | 'ave' | 'medal';
  sectionLabel: string;
  shortCountLabel: string;
  decadeIndex: number; // 0 for intro/closing, 1..5 for decades
  aveNumberInDecade?: number; // 1..10
  mystery?: RosaryMystery;
  primaryPrayer: RosaryPrayerText;
  secondaryPrayers?: RosaryPrayerText[];
  instruction: string;
}

export interface RosaryLearnStage {
  stage: number;
  title: string;
  partName: string;
  highlightSteps: number[];
  summary: string;
  howToHold: string;
  prayersUsed: string;
}

export const ROSARY_PRAYERS: Record<string, RosaryPrayerText> = {
  signOfCross: {
    id: 'sign-of-cross',
    title: 'Sign of the Cross',
    latinTitle: 'Signum Crucis',
    english:
      'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    latin: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
  },
  apostlesCreed: {
    id: 'apostles-creed',
    title: 'The Apostles’ Creed',
    latinTitle: 'Symbolum Apostolorum',
    english:
      'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    latin:
      'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus...',
  },
  ourFather: {
    id: 'our-father',
    title: 'The Our Father',
    latinTitle: 'Pater Noster',
    english:
      'Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
    latin:
      'Pater noster, qui es in caelis, sanctificetur nomen tuum. Adveniat regnum tuum. Fiat voluntas tua, sicut in caelo et in terra. Panem nostrum quotidianum da nobis hodie, et dimitte nobis debita nostra sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem, sed libera nos a malo. Amen.',
  },
  hailMary: {
    id: 'hail-mary',
    title: 'The Hail Mary',
    latinTitle: 'Ave Maria',
    english:
      'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
    latin:
      'Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc, et in hora mortis nostrae. Amen.',
  },
  gloryBe: {
    id: 'glory-be',
    title: 'Glory Be (Doxology)',
    latinTitle: 'Gloria Patri',
    english:
      'Glory be to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and ever shall be, world without end. Amen.',
    latin:
      'Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
  },
  fatimaPrayer: {
    id: 'fatima-prayer',
    title: 'Fatima Prayer',
    latinTitle: 'Oratio Fatimae',
    english:
      'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those most in need of your mercy.',
    latin:
      'O mi Iesu, dimitte nobis debita nostra, libera nos ab igne inferni, conduc in caelum omnes animas, praesertim illas quae maxime indigent misericordia tua.',
  },
  hailHolyQueen: {
    id: 'hail-holy-queen',
    title: 'Hail, Holy Queen',
    latinTitle: 'Salve Regina',
    english:
      'Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious Advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. Pray for us, O holy Mother of God, that we may be made worthy of the promises of Christ.',
    latin:
      'Salve, Regina, mater misericordiae: vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte...',
  },
  concludingPrayer: {
    id: 'rosary-concluding',
    title: 'Concluding Rosary Prayer',
    english:
      'Let us pray. O God, whose only begotten Son, by his life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech thee, that while meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
  },
};

export const ROSARY_CYCLES: Record<MysteryCycleId, RosaryCycleInfo> = {
  joyful: {
    id: 'joyful',
    name: 'Joyful Mysteries',
    daysLabel: 'Mondays & Saturdays',
    shortDays: 'Mon · Sat',
    accentHex: '#B45309',
    summary:
      'Contemplate the Incarnation and hidden childhood of Jesus Christ through the eyes of Mary and Joseph.',
    mysteries: [
      {
        id: 'joyful-1',
        cycle: 'joyful',
        decadeNumber: 1,
        title: 'The Annunciation',
        latinTitle: 'Annuntiatio Beatae Mariae Virginis',
        scriptureRef: 'Luke 1:26–38',
        scriptureQuote:
          '“Behold, I am the handmaid of the Lord; let it be to me according to your word.”',
        fruit: 'Humility',
        explanation:
          'In the sixth month, the Archangel Gabriel is sent by God to Nazareth to greet Mary as "full of grace" and announce that she will conceive the Son of the Most High by the power of the Holy Spirit.',
        reflection:
          'Salvation history turns on a quiet "yes" spoken in a humble village. Mary does not demand complete clarity before trusting God; she places her whole life at the service of His word.',
        prayerGuidance:
          'Offer this decade for a humble, receptive heart ready to welcome God’s quiet invitations.',
        sceneKey: 'annunciation',
        generatedImage: '/src/assets/images/rosary_joyful_annunciation_1795959635544.jpg',
      },
      {
        id: 'joyful-2',
        cycle: 'joyful',
        decadeNumber: 2,
        title: 'The Visitation',
        latinTitle: 'Visitatio Mariae ad Elisabeth',
        scriptureRef: 'Luke 1:39–56',
        scriptureQuote:
          '“My soul proclaims the greatness of the Lord, and my spirit rejoices in God my Savior.”',
        fruit: 'Love of Neighbor',
        explanation:
          'Carrying Christ within her womb, Mary sets out in haste into the hill country of Judea to care for her elderly cousin Elizabeth, at whose greeting the unborn John leaps with joy.',
        reflection:
          'True encounter with Christ sends us outward in charity. Mary arrives not seeking honor, but serving quietly for three months and singing the Magnificat.',
        prayerGuidance:
          'Pray this decade for expectant mothers, families, and generous charity toward neighbors in need.',
        sceneKey: 'visitation',
      },
      {
        id: 'joyful-3',
        cycle: 'joyful',
        decadeNumber: 3,
        title: 'The Nativity of Our Lord',
        latinTitle: 'Nativitas Domini Nostri Iesu Christi',
        scriptureRef: 'Luke 2:1–20',
        scriptureQuote:
          '“She wrapped him in swaddling cloths and laid him in a manger, because there was no room for them in the inn.”',
        fruit: 'Poverty of Spirit & Detachment',
        explanation:
          'The eternal Word is born in Bethlehem’s stillness, adored first by humble shepherds awakened by angels singing "Glory to God in the highest."',
        reflection:
          'The Maker of the cosmos chooses a feeding trough and midnight quiet. Detachment from status makes room for the Prince of Peace.',
        prayerGuidance:
          'Offer this decade in gratitude for the gift of life and for simplicity of heart.',
        sceneKey: 'nativity',
      },
      {
        id: 'joyful-4',
        cycle: 'joyful',
        decadeNumber: 4,
        title: 'The Presentation in the Temple',
        latinTitle: 'Praesentatio Iesu in Templo',
        scriptureRef: 'Luke 2:22–38',
        scriptureQuote:
          '“My eyes have seen your salvation, a light for revelation to the Gentiles.”',
        fruit: 'Obedience & Purity',
        explanation:
          'Forty days after His birth, Mary and Joseph bring Jesus to the Jerusalem Temple to consecrate Him to God, where aged Simeon and Anna recognize the promised Messiah.',
        reflection:
          'Simeon foretells that this Child will be a sign of contradiction and that a sword will pierce Mary’s heart—uniting joy with future sacrifice.',
        prayerGuidance:
          'Ask for fidelity to the Church’s sacraments and joyful obedience in everyday duties.',
        sceneKey: 'presentation',
      },
      {
        id: 'joyful-5',
        cycle: 'joyful',
        decadeNumber: 5,
        title: 'The Finding of Jesus in the Temple',
        latinTitle: 'Inventio Pueri Iesu in Templo',
        scriptureRef: 'Luke 2:41–52',
        scriptureQuote:
          '“Did you not know that I must be in my Father’s house?”',
        fruit: 'Joy in Finding Jesus',
        explanation:
          'After three anxious days of searching in Jerusalem, Mary and Joseph discover the twelve-year-old Jesus seated among the teachers, listening and asking questions.',
        reflection:
          'Even faithful disciples can lose sight of Christ amid life’s crowds, yet persevering search always leads back to the Father’s house.',
        prayerGuidance:
          'Pray for young people discerning their vocation and for all who are seeking God.',
        sceneKey: 'finding_temple',
      },
    ],
  },

  luminous: {
    id: 'luminous',
    name: 'Luminous Mysteries',
    daysLabel: 'Thursdays',
    shortDays: 'Thu',
    accentHex: '#92400E',
    summary:
      'Meditate on the Mysteries of Light—Christ’s public ministry revealing the Kingdom of God.',
    mysteries: [
      {
        id: 'luminous-1',
        cycle: 'luminous',
        decadeNumber: 1,
        title: 'The Baptism of Jesus in the Jordan',
        latinTitle: 'Baptisma Domini in Iordane',
        scriptureRef: 'Matthew 3:13–17',
        scriptureQuote:
          '“This is my beloved Son, with whom I am well pleased.”',
        fruit: 'Openness to the Holy Spirit',
        explanation:
          'Stepping into the waters of the Jordan beside repentant sinners, Jesus reveals the Most Holy Trinity as the heavens open, the Spirit descends like a dove, and the Father speaks.',
        reflection:
          'In our own Baptism we are claimed as beloved sons and daughters of the Father and anointed to walk in newness of life.',
        prayerGuidance:
          'Renew your baptismal promises silently as you pray this decade.',
        sceneKey: 'baptism',
        generatedImage: '/src/assets/images/rosary_luminous_baptism_1795959634960.jpg',
      },
      {
        id: 'luminous-2',
        cycle: 'luminous',
        decadeNumber: 2,
        title: 'The Wedding Feast at Cana',
        latinTitle: 'Nuptiae in Cana Galilaeae',
        scriptureRef: 'John 2:1–11',
        scriptureQuote: '“Do whatever he tells you.”',
        fruit: 'To Jesus Through Mary',
        explanation:
          'At a village wedding in Galilee, Mary notices the hosts have run out of wine and brings their need to Jesus, who transforms six stone water jars into choice wine.',
        reflection:
          'Mary’s last recorded words in the Gospels remain the surest rule of Christian discipleship: "Do whatever he tells you."',
        prayerGuidance:
          'Pray for marriages, families, and trust in Mary’s maternal intercession.',
        sceneKey: 'cana',
      },
      {
        id: 'luminous-3',
        cycle: 'luminous',
        decadeNumber: 3,
        title: 'The Proclamation of the Kingdom',
        latinTitle: 'Proclamatio Regni Dei',
        scriptureRef: 'Mark 1:14–15 · Matthew 5:1–12',
        scriptureQuote:
          '“The kingdom of God is at hand. Repent, and believe in the gospel.”',
        fruit: 'Repentance & Trust in God',
        explanation:
          'Jesus walks the shores of Galilee preaching the Beatitudes, healing the sick, forgiving sins, and announcing mercy to the poor in spirit.',
        reflection:
          'The Kingdom begins wherever a heart turns away from pride and welcomes God’s forgiving mercy.',
        prayerGuidance:
          'Ask for the grace of ongoing conversion and courage to live the Beatitudes.',
        sceneKey: 'proclamation',
      },
      {
        id: 'luminous-4',
        cycle: 'luminous',
        decadeNumber: 4,
        title: 'The Transfiguration',
        latinTitle: 'Transfiguratio Domini',
        scriptureRef: 'Luke 9:28–36',
        scriptureQuote:
          '“His face shone like the sun, and his clothes became white as light.”',
        fruit: 'Desire for Holiness',
        explanation:
          'On Mount Tabor before Peter, James, and John, Jesus’ divinity shines through His humanity as Moses and Elijah converse with Him about His coming Exodus in Jerusalem.',
        reflection:
          'God grants glimpses of glory not to escape the valley below, but to strengthen our faith before the Cross.',
        prayerGuidance:
          'Pray for contemplative light during seasons of trial or uncertainty.',
        sceneKey: 'transfiguration',
      },
      {
        id: 'luminous-5',
        cycle: 'luminous',
        decadeNumber: 5,
        title: 'The Institution of the Eucharist',
        latinTitle: 'Institutio Sanctissimae Eucharistiae',
        scriptureRef: 'Matthew 26:26–29 · John 13:1–15',
        scriptureQuote:
          '“Take, eat; this is my body... Drink from it, all of you, for this is my blood of the covenant.”',
        fruit: 'Adoration & Eucharistic Love',
        explanation:
          'In the Upper Room on the night before His Passion, after washing the disciples’ feet, Jesus gives His Body and Blood under the appearances of bread and wine.',
        reflection:
          'At every Mass the Last Supper and Calvary become present on the altar so Christ may remain truly with us.',
        prayerGuidance:
          'Offer this decade in thanksgiving for the Blessed Sacrament and for priests.',
        sceneKey: 'eucharist',
      },
    ],
  },

  sorrowful: {
    id: 'sorrowful',
    name: 'Sorrowful Mysteries',
    daysLabel: 'Tuesdays & Fridays',
    shortDays: 'Tue · Fri',
    accentHex: '#991B1B',
    summary:
      'Walk beside Christ through Gethsemane and Calvary, beholding the depth of His redeeming love.',
    mysteries: [
      {
        id: 'sorrowful-1',
        cycle: 'sorrowful',
        decadeNumber: 1,
        title: 'The Agony in the Garden',
        latinTitle: 'Agonia in Horto Gethsemani',
        scriptureRef: 'Luke 22:39–46',
        scriptureQuote:
          '“Father, if you are willing, remove this cup from me; nevertheless, not my will, but yours, be done.”',
        fruit: 'Sorrow for Sin & Conformity to God’s Will',
        explanation:
          'Beneath the ancient olive trees of Gethsemane, Jesus bears the weight of human sin in sorrow unto blood, praying alone while His disciples sleep.',
        reflection:
          'Courage is not the absence of dread; it is placing our trembling will inside the Father’s loving hands.',
        prayerGuidance:
          'Pray for all experiencing deep sorrow, loneliness, or inner struggle tonight.',
        sceneKey: 'agony',
        generatedImage: '/src/assets/images/rosary_sorrowful_agony_1795959635662.jpg',
      },
      {
        id: 'sorrowful-2',
        cycle: 'sorrowful',
        decadeNumber: 2,
        title: 'The Scourging at the Pillar',
        latinTitle: 'Flagellatio Domini',
        scriptureRef: 'John 19:1 · Isaiah 53:5',
        scriptureQuote: '“By his wounds we are healed.”',
        fruit: 'Purity & Mortification of the Senses',
        explanation:
          'Bound to a stone column in Pilate’s courtyard, Jesus endures cruel Roman scourging in silence without returning violence or anger.',
        reflection:
          'Every wound accepted in love heals the brokenness caused by selfishness and bodily indulgence.',
        prayerGuidance:
          'Ask for strength to guard your senses, speech, and body in purity.',
        sceneKey: 'scourging',
      },
      {
        id: 'sorrowful-3',
        cycle: 'sorrowful',
        decadeNumber: 3,
        title: 'The Crowning with Thorns',
        latinTitle: 'Coronatio Spinis',
        scriptureRef: 'Matthew 27:27–31',
        scriptureQuote:
          '“Weaving a crown of thorns, they put it on his head, and a reed in his right hand.”',
        fruit: 'Moral Courage & Reign of Christ',
        explanation:
          'Mocked with a scarlet cloak and a woven crown of sharp thorns, the true King of Kings accepts humiliation for human pride and vanity.',
        reflection:
          'Christ’s kingship looks nothing like worldly power; He reigns through truth, meekness, and unyielding love.',
        prayerGuidance:
          'Offer this decade for courage to bear misunderstanding or ridicule with grace.',
        sceneKey: 'crowning_thorns',
      },
      {
        id: 'sorrowful-4',
        cycle: 'sorrowful',
        decadeNumber: 4,
        title: 'The Carrying of the Cross',
        latinTitle: 'Baiulatio Crucis',
        scriptureRef: 'Luke 23:26–32',
        scriptureQuote:
          '“If anyone would come after me, let him deny himself and take up his cross daily.”',
        fruit: 'Patience in Trials',
        explanation:
          'Weakened by loss of blood, Jesus shoulders the heavy wooden beam along the Via Dolorosa, meeting His Mother Mary and receiving help from Simon of Cyrene.',
        reflection:
          'Jesus falls three times yet rises each time; holiness is not never stumbling, but rising again in love.',
        prayerGuidance:
          'Unite a daily burden or illness you carry with Christ on the road to Calvary.',
        sceneKey: 'carrying_cross',
      },
      {
        id: 'sorrowful-5',
        cycle: 'sorrowful',
        decadeNumber: 5,
        title: 'The Crucifixion and Death',
        latinTitle: 'Crucifixio et Mors Domini',
        scriptureRef: 'John 19:17–30',
        scriptureQuote:
          '“Father, forgive them, for they know not what they do.” · “Behold your mother.”',
        fruit: 'Perseverance & Forgiving Love',
        explanation:
          'Lifted up on Golgotha beside His sorrowful Mother and the Beloved Disciple, Jesus forgives His executioners, promises paradise to the repentant thief, and gives His Spirit.',
        reflection:
          'From the Cross, Jesus gives Mary to the whole Church as Mother and opens His pierced Heart as a fountain of mercy.',
        prayerGuidance:
          'Pray for the dying, for the grace to forgive, and for final perseverance.',
        sceneKey: 'crucifixion',
      },
    ],
  },

  glorious: {
    id: 'glorious',
    name: 'Glorious Mysteries',
    daysLabel: 'Sundays & Wednesdays',
    shortDays: 'Sun · Wed',
    accentHex: '#1E3A8A',
    summary:
      'Rejoice in Christ’s victory over death, the outpouring of the Spirit, and Mary’s heavenly glory.',
    mysteries: [
      {
        id: 'glorious-1',
        cycle: 'glorious',
        decadeNumber: 1,
        title: 'The Resurrection',
        latinTitle: 'Resurrectio Domini',
        scriptureRef: 'Matthew 28:1–10 · John 20:1–18',
        scriptureQuote: '“Why do you seek the living among the dead? He is not here, but has risen.”',
        fruit: 'Lively Faith',
        explanation:
          'At the dawn of the third day, the stone is rolled away and Christ rises in glory from the tomb, appearing first to Mary Magdalene and the Apostles with words of peace.',
        reflection:
          'Because the tomb is empty, no sorrow, sin, or grave has the final word over human life.',
        prayerGuidance:
          'Pray for renewed Easter faith for yourself and those struggling with doubt.',
        sceneKey: 'resurrection',
        generatedImage: '/src/assets/images/rosary_glorious_resurrection_1795959636965.jpg',
      },
      {
        id: 'glorious-2',
        cycle: 'glorious',
        decadeNumber: 2,
        title: 'The Ascension into Heaven',
        latinTitle: 'Ascensio Domini in Caelum',
        scriptureRef: 'Acts 1:6–11 · Luke 24:50–53',
        scriptureQuote: '“While he blessed them, he parted from them and was carried up into heaven.”',
        fruit: 'Christian Hope',
        explanation:
          'Forty days after Easter on the Mount of Olives, Jesus blesses His disciples, commissions them to preach to all nations, and ascends to the right hand of the Father.',
        reflection:
          'Where Christ the Head has gone, our human nature already sits in glory—anchoring our hope beyond this passing world.',
        prayerGuidance:
          'Lift your eyes toward heaven and pray for missionaries and evangelists.',
        sceneKey: 'ascension',
      },
      {
        id: 'glorious-3',
        cycle: 'glorious',
        decadeNumber: 3,
        title: 'The Descent of the Holy Spirit',
        latinTitle: 'Descensus Spiritus Sancti',
        scriptureRef: 'Acts 2:1–13',
        scriptureQuote:
          '“There appeared to them tongues as of fire, distributed and resting on each one of them.”',
        fruit: 'Wisdom & Apostolic Zeal',
        explanation:
          'While Mary and the Apostles pray together in the Upper Room on Pentecost, a rushing wind and tongues of flame fill them with boldness to proclaim the Gospel.',
        reflection:
          'Fearful disciples become fearless witnesses when they pray together with Mary and welcome the Holy Spirit.',
        prayerGuidance:
          'Pray "Come, Holy Spirit" for the renewal of the Church and your parish.',
        sceneKey: 'pentecost',
      },
      {
        id: 'glorious-4',
        cycle: 'glorious',
        decadeNumber: 4,
        title: 'The Assumption of Mary',
        latinTitle: 'Assumptio Beatae Mariae Virginis',
        scriptureRef: 'Revelation 12:1 · Luke 1:48–49',
        scriptureQuote: '“He who is mighty has done great things for me, and holy is his name.”',
        fruit: 'Grace of a Happy Death',
        explanation:
          'At the completion of her earthly course, the Immaculate Mother of God is taken body and soul into heavenly glory to share fully in her Son’s Resurrection.',
        reflection:
          'Mary’s Assumption shows us our own destiny: God intends to redeem not only souls, but our risen bodies as well.',
        prayerGuidance:
          'Ask Our Lady to accompany you and your loved ones at the hour of death.',
        sceneKey: 'assumption',
      },
      {
        id: 'glorious-5',
        cycle: 'glorious',
        decadeNumber: 5,
        title: 'The Coronation of Mary',
        latinTitle: 'Coronatio Beatae Mariae Virginis',
        scriptureRef: 'Revelation 12:1 · Judith 15:9',
        scriptureQuote:
          '“A great sign appeared in heaven: a woman clothed with the sun, with the moon under her feet, and on her head a crown of twelve stars.”',
        fruit: 'Trust in Mary’s Intercession',
        explanation:
          'In the Kingdom of Heaven, Christ crowns His humble handmaid as Queen of Heaven and Earth, Mother of the Church and Advocate for all her children.',
        reflection:
          'Mary’s queenship is a crown of tender motherhood—she uses her closeness to the King solely to draw souls nearer to Jesus.',
        prayerGuidance:
          'Entrust your intentions, family, and the whole Church to Mary, Queen of Peace.',
        sceneKey: 'coronation',
        generatedImage: '/src/assets/images/rosary_coronation_mary_1795959636797.jpg',
      },
    ],
  },
};

export const ROSARY_CYCLE_ORDER: MysteryCycleId[] = [
  'joyful',
  'luminous',
  'sorrowful',
  'glorious',
];

export function getRecommendedMysterySet(date: Date): MysteryCycleId {
  const dow = date.getDay(); // 0=Sun .. 6=Sat in user's local timezone
  // Traditional weekly Rosary schedule:
  // Mon (1) & Sat (6): Joyful
  // Tue (2) & Fri (5): Sorrowful
  // Thu (4): Luminous
  // Sun (0) & Wed (3): Glorious
  if (dow === 1 || dow === 6) return 'joyful';
  if (dow === 2 || dow === 5) return 'sorrowful';
  if (dow === 4) return 'luminous';
  return 'glorious';
}

/**
 * Builds the exact 61-step traditional Rosary sequence mapped 1-to-1 to the
 * 61 physical parts on the 3D Rosary (1 Crucifix + 59 Beads + 1 Medal).
 */
export function buildRosarySequence(cycleId: MysteryCycleId): RosaryStep[] {
  const cycle = ROSARY_CYCLES[cycleId];
  const steps: RosaryStep[] = [];

  // Step 0: Crucifix
  steps.push({
    stepIndex: 0,
    beadKind: 'crucifix',
    sectionLabel: 'Opening · Crucifix',
    shortCountLabel: 'Crucifix',
    decadeIndex: 0,
    primaryPrayer: ROSARY_PRAYERS.apostlesCreed,
    secondaryPrayers: [ROSARY_PRAYERS.signOfCross],
    instruction:
      'Hold the Crucifix, make the Sign of the Cross, and profess the Apostles’ Creed.',
  });

  // Step 1: First Large Bead (Our Father)
  steps.push({
    stepIndex: 1,
    beadKind: 'pater',
    sectionLabel: 'Opening · Our Father Bead',
    shortCountLabel: 'Intro Our Father',
    decadeIndex: 0,
    primaryPrayer: ROSARY_PRAYERS.ourFather,
    instruction:
      'Pray one Our Father on the first large bead for the intentions of the Pope and the whole Church.',
  });

  // Steps 2..4: Three Small Beads (Faith, Hope, Charity)
  const virtues = ['Faith', 'Hope', 'Charity'];
  for (let i = 0; i < 3; i++) {
    steps.push({
      stepIndex: 2 + i,
      beadKind: 'ave',
      sectionLabel: `Opening · Virtue of ${virtues[i]}`,
      shortCountLabel: `Intro Hail Mary ${i + 1}/3`,
      decadeIndex: 0,
      primaryPrayer: ROSARY_PRAYERS.hailMary,
      instruction: `Pray Hail Mary ${i + 1} of 3 for an increase in the theological virtue of ${virtues[i]}.`,
    });
  }

  // Now the 5 Decades:
  // Decade 1 starts at step 5 (Pater bead above pendant -> 10 Hail Marys at 6..15)
  // Decade 2 starts at step 16 (Pater bead -> 10 Hail Marys at 17..26)
  // Decade 3 starts at step 27 (Pater bead -> 10 Hail Marys at 28..37)
  // Decade 4 starts at step 38 (Pater bead -> 10 Hail Marys at 39..48)
  // Decade 5 starts at step 49 (Pater bead -> 10 Hail Marys at 50..59)
  let idx = 5;
  for (let d = 0; d < 5; d++) {
    const mystery = cycle.mysteries[d];
    const isFirstDecade = d === 0;

    steps.push({
      stepIndex: idx++,
      beadKind: 'pater',
      sectionLabel: `Decade ${mystery.decadeNumber} · ${mystery.title}`,
      shortCountLabel: `Decade ${mystery.decadeNumber} · Our Father`,
      decadeIndex: mystery.decadeNumber,
      mystery,
      primaryPrayer: ROSARY_PRAYERS.ourFather,
      secondaryPrayers: isFirstDecade
        ? [ROSARY_PRAYERS.gloryBe]
        : [ROSARY_PRAYERS.gloryBe, ROSARY_PRAYERS.fatimaPrayer],
      instruction: isFirstDecade
        ? `Pray the Glory Be, announce the 1st ${cycle.name.replace(' Mysteries', '')} Mystery (${mystery.title}), meditate briefly, and pray the Our Father.`
        : `Conclude the previous decade with the Glory Be and Fatima Prayer, then announce the ${mystery.decadeNumber}${
            mystery.decadeNumber === 2 ? 'nd' : mystery.decadeNumber === 3 ? 'rd' : 'th'
          } Mystery (${mystery.title}) and pray the Our Father.`,
    });

    for (let ave = 1; ave <= 10; ave++) {
      steps.push({
        stepIndex: idx++,
        beadKind: 'ave',
        sectionLabel: `Decade ${mystery.decadeNumber} · ${mystery.title}`,
        shortCountLabel: `Decade ${mystery.decadeNumber} · Hail Mary ${ave}/10`,
        decadeIndex: mystery.decadeNumber,
        aveNumberInDecade: ave,
        mystery,
        primaryPrayer: ROSARY_PRAYERS.hailMary,
        instruction: `Pray Hail Mary ${ave} of 10 while contemplating "${mystery.title}" (${mystery.scriptureRef}) and asking for the fruit of ${mystery.fruit}.`,
      });
    }
  }

  // Step 60: Closing at Marian Centerpiece Medal
  steps.push({
    stepIndex: 60,
    beadKind: 'medal',
    sectionLabel: 'Closing · Marian Centerpiece Medal',
    shortCountLabel: 'Hail, Holy Queen',
    decadeIndex: 5,
    mystery: cycle.mysteries[4],
    primaryPrayer: ROSARY_PRAYERS.hailHolyQueen,
    secondaryPrayers: [
      ROSARY_PRAYERS.gloryBe,
      ROSARY_PRAYERS.fatimaPrayer,
      ROSARY_PRAYERS.concludingPrayer,
      ROSARY_PRAYERS.signOfCross,
    ],
    instruction:
      'Complete the 5th decade with Glory Be and the Fatima Prayer, then hold the Centerpiece Medal to pray Hail, Holy Queen, the Concluding Rosary Prayer, and end with the Sign of the Cross.',
  });

  return steps;
}

export const ROSARY_LEARN_STAGES: RosaryLearnStage[] = [
  {
    stage: 1,
    title: '01. Begin at the Crucifix',
    partName: 'The Crucifix',
    highlightSteps: [0],
    summary:
      'Every Rosary begins grounded in Christ’s Cross. Hold the Crucifix in your right hand, make the Sign of the Cross, and profess the core truths of Catholic faith.',
    howToHold: 'Grasp the Crucifix gently between thumb and index finger.',
    prayersUsed: 'Sign of the Cross · Apostles’ Creed',
  },
  {
    stage: 2,
    title: '02. First Large Bead',
    partName: 'Introductory Pater Bead',
    highlightSteps: [1],
    summary:
      'Move upward one bead to the first single large bead. Here we pray the Our Father for the Pope, the Church, and peace in the world.',
    howToHold: 'Slide fingers up from the Crucifix to the first large spacer bead.',
    prayersUsed: '1 × Our Father (Pater Noster)',
  },
  {
    stage: 3,
    title: '03. Three Small Introductory Beads',
    partName: 'Faith, Hope & Charity Trio',
    highlightSteps: [2, 3, 4],
    summary:
      'Next come three grouped small beads. On each bead, pray one Hail Mary asking God to strengthen Faith (1st), Hope (2nd), and Charity (3rd).',
    howToHold: 'Advance one small bead per Hail Mary up the tail.',
    prayersUsed: '3 × Hail Mary (Ave Maria)',
  },
  {
    stage: 4,
    title: '04. Announce the 1st Mystery',
    partName: 'Glory Be & First Decade Pater Bead',
    highlightSteps: [5],
    summary:
      'Pray the Glory Be at the end of the opening trio, then announce the First Mystery of the day, picture the Gospel scene in your mind, and pray the Our Father.',
    howToHold: 'Rest on the large Pater bead just below the Centerpiece Medal.',
    prayersUsed: 'Glory Be · Announce Mystery · 1 × Our Father',
  },
  {
    stage: 5,
    title: '05. Pray the First Decade (10 Beads)',
    partName: 'Ten Small Ave Beads',
    highlightSteps: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    summary:
      'Pass clockwise around the main loop across the first group of ten small beads. Each bead marks one Hail Mary while your mind quietly contemplates the Gospel event.',
    howToHold: 'Gently roll one small bead between your fingers with each Hail Mary.',
    prayersUsed: '10 × Hail Mary (meditating on the Mystery)',
  },
  {
    stage: 6,
    title: '06. Close the Decade & Step to the Next',
    partName: 'Spacer Pater Bead Between Decades',
    highlightSteps: [16],
    summary:
      'On the chain space after the 10th bead, pray Glory Be and the Fatima Prayer ("O my Jesus..."). Then hold the next large bead to announce the 2nd Mystery and pray the Our Father.',
    howToHold: 'Pause on the single large bead separating decades.',
    prayersUsed: 'Glory Be · Fatima Prayer · Next Mystery · Our Father',
  },
  {
    stage: 7,
    title: '07. Continue Around All Five Decades',
    partName: 'Decades 2, 3, 4 & 5',
    highlightSteps: Array.from({ length: 44 }, (_, i) => 16 + i),
    summary:
      'Repeat the rhythm of 1 Our Father, 10 Hail Marys, Glory Be, and Fatima Prayer for all five mysteries of the day’s cycle (50 Hail Marys around the loop).',
    howToHold: 'Follow the beads clockwise all the way back to the Centerpiece Medal.',
    prayersUsed: '5 Decades total (53 Hail Marys · 6 Our Fathers)',
  },
  {
    stage: 8,
    title: '08. Close at the Centerpiece Medal',
    partName: 'Marian Centerpiece Medal',
    highlightSteps: [60],
    summary:
      'After the 5th Glory Be and Fatima Prayer, hold the Centerpiece Medal to pray Hail, Holy Queen (Salve Regina), the Concluding Rosary Prayer, and finish with the Sign of the Cross.',
    howToHold: 'Hold the Marian medal at the heart of the Rosary.',
    prayersUsed: 'Hail, Holy Queen · Concluding Prayer · Sign of the Cross',
  },
];
