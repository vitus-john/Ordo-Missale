export type PrayerCategory =
  | 'Daily'
  | 'Marian'
  | 'Eucharistic'
  | 'Mercy & Protection'
  | 'Litanies';

export interface CatholicPrayer {
  id: string;
  title: string;
  latinTitle?: string;
  category: PrayerCategory;
  occasion: string;
  english: string;
  latin?: string;
  note: string;
}

export interface NovenaDay {
  day: number;
  theme: string;
  scriptureRef: string;
  meditation: string;
  prayer: string;
}

export interface NovenaGuide {
  id: string;
  title: string;
  patronOrFeast: string;
  summary: string;
  openingPrayer: string;
  days: NovenaDay[];
}

export interface SaintProfile {
  id: string;
  name: string;
  title: string;
  feastDate: string;
  feastMonthDay: string; // MM-DD
  era: string;
  patronage: string;
  biography: string;
  shortPrayer: string;
}

export const PRAYER_CATEGORIES: Array<'All' | PrayerCategory> = [
  'All',
  'Daily',
  'Marian',
  'Eucharistic',
  'Mercy & Protection',
  'Litanies',
];

export const CATHOLIC_PRAYERS: CatholicPrayer[] = [
  {
    id: 'sign-of-cross',
    title: 'Sign of the Cross',
    latinTitle: 'Signum Crucis',
    category: 'Daily',
    occasion: 'Beginning & ending prayer',
    english:
      'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    latin: 'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
    note: 'Early Christian confession of the Blessed Trinity and Christ’s Cross.',
  },
  {
    id: 'morning-offering',
    title: 'Daily Morning Offering',
    category: 'Daily',
    occasion: 'Upon waking',
    english:
      'O Jesus, through the Immaculate Heart of Mary, I offer you my prayers, works, joys, and sufferings of this day in union with the Holy Sacrifice of the Mass throughout the world. I offer them for all the intentions of your Sacred Heart, for the salvation of souls, reparation for sins, and the unity of Christians. Amen.',
    note: 'Consecrates each ordinary duty and trial of the day to God.',
  },
  {
    id: 'act-of-contrition',
    title: 'Act of Contrition',
    latinTitle: 'Actus Contritionis',
    category: 'Daily',
    occasion: 'Evening examination & Confession',
    english:
      'O my God, I am heartily sorry for having offended you, and I detest all my sins because of your just punishments, but most of all because they offend you, my God, who are all good and deserving of all my love. I firmly resolve, with the help of your grace, to sin no more and to avoid the near occasion of sin. Amen.',
    note: 'Traditional Catholic prayer of repentance and firm amendment of life.',
  },
  {
    id: 'guardian-angel',
    title: 'Prayer to One’s Guardian Angel',
    latinTitle: 'Angele Dei',
    category: 'Daily',
    occasion: 'Morning & night',
    english:
      'Angel of God, my guardian dear, to whom God’s love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.',
    latin:
      'Angele Dei, qui custos es mei, me tibi commissum pietate superna, hodie illumina, custodi, rege et guberna. Amen.',
    note: 'Acknowledges the continual protection of God’s appointed angel.',
  },
  {
    id: 'grace-meals',
    title: 'Grace Before & After Meals',
    category: 'Daily',
    occasion: 'Before & after eating',
    english:
      'Before Meals: Bless us, O Lord, and these your gifts, which we are about to receive from your bounty, through Christ our Lord. Amen.\n\nAfter Meals: We give you thanks, almighty God, for all your benefits, who live and reign for ever and ever. Amen.',
    latin:
      'Benedic, Domine, nos et haec tua dona quae de tua largitate sumus sumpturi. Per Christum Dominum nostrum. Amen.',
    note: 'Traditional Roman table blessing rooted in monastic hospitality.',
  },
  {
    id: 'angelus',
    title: 'The Angelus',
    latinTitle: 'Angelus Domini',
    category: 'Marian',
    occasion: '6:00 AM, Noon & 6:00 PM',
    english:
      'V. The Angel of the Lord declared unto Mary.\nR. And she conceived of the Holy Spirit. (Hail Mary...)\n\nV. Behold the handmaid of the Lord.\nR. Be it done unto me according to thy word. (Hail Mary...)\n\nV. And the Word was made flesh.\nR. And dwelt among us. (Hail Mary...)\n\nLet us pray: Pour forth, we beseech you, O Lord, your grace into our hearts, that we, to whom the Incarnation of Christ your Son was made known by the message of an Angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.',
    latin:
      'Angelus Domini nuntiavit Mariae, et concepit de Spiritu Sancto... Ecce ancilla Domini, fiat mihi secundum verbum tuum... Et Verbum caro factum est, et habitavit in nobis.',
    note: 'Three daily bells recall the mystery of the Incarnation.',
  },
  {
    id: 'regina-caeli',
    title: 'Regina Caeli (Queen of Heaven)',
    latinTitle: 'Regina Caeli',
    category: 'Marian',
    occasion: 'Eastertide replacement for the Angelus',
    english:
      'Queen of Heaven, rejoice, alleluia. For he whom you were worthy to bear, alleluia, has risen as he said, alleluia. Pray for us to God, alleluia.\n\nV. Rejoice and be glad, O Virgin Mary, alleluia.\nR. For the Lord has truly risen, alleluia.\n\nLet us pray: O God, who gave joy to the world through the resurrection of your Son, our Lord Jesus Christ, grant that through his Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through Christ our Lord. Amen.',
    latin:
      'Regina caeli, laetare, alleluia; quia quem meruisti portare, alleluia, resurrexit sicut dixit, alleluia; ora pro nobis Deum, alleluia.',
    note: 'Chanted or prayed standing throughout the Easter Season until Pentecost.',
  },
  {
    id: 'memorare',
    title: 'The Memorare',
    latinTitle: 'Memorare, O Piissima Virgo',
    category: 'Marian',
    occasion: 'Urgent petitions & trust',
    english:
      'Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to your protection, implored your help, or sought your intercession was left unaided. Inspired by this confidence, I fly unto you, O Virgin of virgins, my Mother. To you I come, before you I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in your mercy hear and answer me. Amen.',
    note: 'Classic 15th-century Marian prayer popularized by St. Francis de Sales.',
  },
  {
    id: 'anima-christi',
    title: 'Anima Christi (Soul of Christ)',
    latinTitle: 'Anima Christi',
    category: 'Eucharistic',
    occasion: 'Thanksgiving after Holy Communion',
    english:
      'Soul of Christ, sanctify me. Body of Christ, save me. Blood of Christ, inebriate me. Water from the side of Christ, wash me. Passion of Christ, strengthen me. O good Jesus, hear me. Within your wounds hide me. Permit me not to be separated from you. From the wicked foe defend me. At the hour of my death call me, and bid me come to you, that with your saints I may praise you for ever and ever. Amen.',
    latin:
      'Anima Christi, sanctifica me. Corpus Christi, salva me. Sanguis Christi, inebria me. Aqua lateris Christi, lava me. Passio Christi, conforta me.',
    note: 'Fourteenth-century prayer cherished by St. Ignatius of Loyola.',
  },
  {
    id: 'aquinas-before-mass',
    title: 'Prayer Before Mass (St. Thomas Aquinas)',
    category: 'Eucharistic',
    occasion: 'Preparation before Holy Mass',
    english:
      'Almighty and ever-living God, I approach the sacrament of your only-begotten Son, our Lord Jesus Christ. I come sick to the physician of life, unclean to the fountain of mercy, blind to the light of eternal splendor, poor and needy to the Lord of heaven and earth. Grant that I may receive not only the sacrament of the Lord’s Body and Blood, but also the grace and power of the sacrament. Amen.',
    note: 'Abridged from the traditional Eucharistic preparation of the Angelic Doctor.',
  },
  {
    id: 'spiritual-communion',
    title: 'Act of Spiritual Communion',
    category: 'Eucharistic',
    occasion: 'When unable to receive sacramentally',
    english:
      'My Jesus, I believe that you are present in the Most Holy Sacrament. I love you above all things, and I desire to receive you into my soul. Since I cannot at this moment receive you sacramentally, come at least spiritually into my heart. I embrace you as if you were already there and unite myself wholly to you. Never permit me to be separated from you. Amen.',
    note: 'Composed in the tradition of St. Alphonsus Liguori.',
  },
  {
    id: 'divine-praises',
    title: 'The Divine Praises',
    latinTitle: 'Laudes Divinae',
    category: 'Eucharistic',
    occasion: 'Benediction of the Blessed Sacrament',
    english:
      'Blessed be God. Blessed be his Holy Name. Blessed be Jesus Christ, true God and true Man. Blessed be the Name of Jesus. Blessed be his Most Sacred Heart. Blessed be his Most Precious Blood. Blessed be Jesus in the Most Holy Sacrament of the Altar. Blessed be the Holy Spirit, the Paraclete. Blessed be the great Mother of God, Mary most Holy. Blessed be her Holy and Immaculate Conception. Blessed be her Glorious Assumption. Blessed be the name of Mary, Virgin and Mother. Blessed be Saint Joseph, her most chaste spouse. Blessed be God in his Angels and in his Saints.',
    note: 'Recited after Eucharistic Benediction in reparation for blasphemy.',
  },
  {
    id: 'come-holy-spirit',
    title: 'Come, Holy Spirit',
    latinTitle: 'Veni Sancte Spiritus',
    category: 'Mercy & Protection',
    occasion: 'Before study, discernment, or counsel',
    english:
      'Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love. Send forth your Spirit and they shall be created, and you shall renew the face of the earth.\n\nO God, who by the light of the Holy Spirit instructed the hearts of the faithful, grant that by the same Holy Spirit we may be truly wise and ever enjoy his consolations. Through Christ our Lord. Amen.',
    latin:
      'Veni, Sancte Spiritus, reple tuorum corda fidelium, et tui amoris in eis ignem accende.',
    note: 'The Church’s classic invocation of the Seven Gifts of the Spirit.',
  },
  {
    id: 'st-michael',
    title: 'Prayer to St. Michael the Archangel',
    latinTitle: 'Sancte Michael Archangele',
    category: 'Mercy & Protection',
    occasion: 'Protection in spiritual trials',
    english:
      'Saint Michael the Archangel, defend us in battle. Be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, cast into hell Satan and all the evil spirits who prowl about the world seeking the ruin of souls. Amen.',
    latin:
      'Sancte Michael Archangele, defende nos in proelio; contra nequitiam et insidias diaboli esto praesidium.',
    note: 'Written under Pope Leo XIII in 1884 for the defense of the Church.',
  },
  {
    id: 'eternal-rest',
    title: 'Prayer for the Faithful Departed',
    latinTitle: 'Requiem Aeternam',
    category: 'Mercy & Protection',
    occasion: 'Remembering deceased loved ones',
    english:
      'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May their souls and the souls of all the faithful departed, through the mercy of God, rest in peace. Amen.',
    latin:
      'Requiem aeternam dona eis, Domine, et lux perpetua luceat eis. Requiescant in pace. Amen.',
    note: 'Prayed especially during November and at daily Mass mementos.',
  },
  {
    id: 'litany-loreto-short',
    title: 'Litany of the Blessed Virgin Mary (Loreto)',
    latinTitle: 'Litaniae Lauretanae',
    category: 'Litanies',
    occasion: 'After the Rosary or on Marian feasts',
    english:
      'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nHoly Mary, pray for us.\nHoly Mother of God, pray for us.\nMother of Christ, pray for us.\nMother of the Church, pray for us.\nMother of divine grace, pray for us.\nVirgin most prudent, pray for us.\nMirror of justice, pray for us.\nSeat of wisdom, pray for us.\nCause of our joy, pray for us.\nMystical rose, pray for us.\nTower of David, pray for us.\nHouse of gold, pray for us.\nArk of the covenant, pray for us.\nGate of heaven, pray for us.\nMorning star, pray for us.\nHealth of the sick, pray for us.\nRefuge of sinners, pray for us.\nComforter of the afflicted, pray for us.\nQueen of Angels, pray for us.\nQueen of Peace, pray for us.\nLamb of God, you take away the sins of the world, spare us, O Lord.',
    note: 'Approved in 1587 and sung at the Basilica of the Holy House in Loreto.',
  },
  {
    id: 'litany-sacred-heart',
    title: 'Litany of the Most Sacred Heart of Jesus',
    category: 'Litanies',
    occasion: 'First Fridays & Solemnity of the Sacred Heart',
    english:
      'Lord, have mercy. Christ, have mercy.\nHeart of Jesus, Son of the Eternal Father, have mercy on us.\nHeart of Jesus, temple of God, have mercy on us.\nHeart of Jesus, burning furnace of charity, have mercy on us.\nHeart of Jesus, full of goodness and love, have mercy on us.\nHeart of Jesus, fountain of life and holiness, have mercy on us.\nHeart of Jesus, pierced by a lance, have mercy on us.\nHeart of Jesus, patient and most merciful, have mercy on us.\nHeart of Jesus, salvation of those who trust in you, have mercy on us.\nHeart of Jesus, peace and reconciliation for us, have mercy on us.\nJesus, meek and humble of heart, make our hearts like unto thine.',
    note: 'Traditional invocation honoring Christ’s redeeming charity.',
  },
];

function buildNineDaySequence(
  themes: Array<{ theme: string; ref: string; meditation: string; prayer: string }>
): NovenaDay[] {
  return themes.map((item, idx) => ({
    day: idx + 1,
    theme: item.theme,
    scriptureRef: item.ref,
    meditation: item.meditation,
    prayer: item.prayer,
  }));
}

export const NOVENA_GUIDES: NovenaGuide[] = [
  {
    id: 'holy-spirit-novena',
    title: 'Pentecost Novena to the Holy Spirit',
    patronOrFeast: 'Ascension to Pentecost · Spiritual Renewal',
    summary:
      'Modeled on the nine days Mary and the Apostles spent in prayer in the Upper Room awaiting the promised Paraclete.',
    openingPrayer:
      'Come, Holy Spirit, fill the hearts of your faithful and kindle within us the fire of your love.',
    days: buildNineDaySequence([
      {
        theme: 'The Gift of Wisdom',
        ref: 'Wisdom 7:7–11',
        meditation: 'Wisdom teaches the heart to see earthly events in the light of eternity.',
        prayer: 'Grant me a wise and discerning spirit to prize what endures forever.',
      },
      {
        theme: 'The Gift of Understanding',
        ref: 'Psalm 119:34',
        meditation: 'Understanding opens the mind to grasp the beauty of Sacred Scripture and the Creed.',
        prayer: 'Illuminate my mind so that your Word takes deep root in my daily life.',
      },
      {
        theme: 'The Gift of Counsel',
        ref: 'Isaiah 11:2',
        meditation: 'Counsel guides moral choices gently in moments of uncertainty.',
        prayer: 'Direct my steps whenever choices feel tangled or unclear.',
      },
      {
        theme: 'The Gift of Fortitude',
        ref: '2 Timothy 1:7',
        meditation: 'Fortitude sustains quiet endurance through trial, fatigue, and fear.',
        prayer: 'Strengthen my resolve to stand faithfully by what is true and good.',
      },
      {
        theme: 'The Gift of Knowledge',
        ref: 'Psalm 19:1–4',
        meditation: 'Knowledge helps us read creation as a window pointing toward its Creator.',
        prayer: 'Teach me to receive every good gift with gratitude rather than attachment.',
      },
      {
        theme: 'The Gift of Piety',
        ref: 'Romans 8:15',
        meditation: 'Piety nurtures filial confidence toward God as Father and reverence toward neighbors.',
        prayer: 'Pour into my heart the tender trust of a beloved child of God.',
      },
      {
        theme: 'The Gift of Fear of the Lord',
        ref: 'Proverbs 9:10',
        meditation: 'Holy awe guards love from presumption and awakens deep reverence before God.',
        prayer: 'Keep me attentive to your holiness and reluctant to grieve your grace.',
      },
      {
        theme: 'Charity, Joy & Peace',
        ref: 'Galatians 5:22',
        meditation: 'Where the Spirit abides, restless anxiety softens into patient charity.',
        prayer: 'Bear within my household the quiet fruits of peace and kindness.',
      },
      {
        theme: 'Apostolic Courage',
        ref: 'Acts 2:1–4',
        meditation: 'Filled with the Spirit, ordinary disciples become steadfast witnesses of mercy.',
        prayer: 'Renew your Church today and make my life a humble witness to the Gospel.',
      },
    ]),
  },
  {
    id: 'sacred-heart-novena',
    title: 'Novena of Confidence to the Sacred Heart',
    patronOrFeast: 'First Fridays · Urgent Personal Intentions',
    summary:
      'Nine days of entrusting deep personal burdens to the merciful Heart of Jesus Christ.',
    openingPrayer:
      'O Lord Jesus Christ, to your Most Sacred Heart I confide this intention. Look upon me and act according to your loving wisdom.',
    days: buildNineDaySequence([
      {
        theme: 'Trust in Divine Providence',
        ref: 'Matthew 11:28–30',
        meditation: 'Christ invites the weary to lay down their heavy yoke beside His gentle heart.',
        prayer: 'Sacred Heart of Jesus, I place all my trust in you.',
      },
      {
        theme: 'Mercy Over Weakness',
        ref: 'Psalm 103:8–13',
        meditation: 'God remembers how fragile we are and greets honest contrition with compassion.',
        prayer: 'Heal my past wounds and teach me to begin anew in your mercy.',
      },
      {
        theme: 'Patience in Waiting',
        ref: 'Psalm 27:14',
        meditation: 'Answered prayer often unfolds quietly according to God’s wiser timing.',
        prayer: 'Sustain my hope when answers seem delayed.',
      },
      {
        theme: 'Light in Confusion',
        ref: 'John 8:12',
        meditation: 'Even one step taken in fidelity brings enough light for today.',
        prayer: 'Show me the next faithful step you ask of me.',
      },
      {
        theme: 'Peace Within the Home',
        ref: 'Colossians 3:14–15',
        meditation: 'Charity binds households together in forgiveness and forbearance.',
        prayer: 'Guard my family and reconcile any strained relationships.',
      },
      {
        theme: 'Healing for the Afflicted',
        ref: 'Isaiah 53:4–5',
        meditation: 'Christ carried human grief and bodily suffering into His own Passion.',
        prayer: 'Comfort the sick, the lonely, and all who feel forgotten today.',
      },
      {
        theme: 'Humility & Meekness',
        ref: 'Philippians 2:5–8',
        meditation: 'True strength wears gentleness and seeks the lowest place.',
        prayer: 'Jesus, meek and humble of heart, shape my heart like yours.',
      },
      {
        theme: 'Gratitude in Every Circumstance',
        ref: '1 Thessalonians 5:16–18',
        meditation: 'Thanksgiving opens our eyes to quiet graces already present.',
        prayer: 'Accept my thanks for both seen and unseen blessings.',
      },
      {
        theme: 'Total Abandonment',
        ref: 'Luke 23:46',
        meditation: 'Abandonment means trusting the Father whether He grants our request or transforms it.',
        prayer: 'Thy will be done in my life, today and forever. Amen.',
      },
    ]),
  },
  {
    id: 'st-joseph-novena',
    title: 'Novena to Saint Joseph, Guardian of Families',
    patronOrFeast: 'March 19 · Work, Families & Protection',
    summary:
      'Nine days walking with the silent, faithful foster father of Jesus and patron of the Universal Church.',
    openingPrayer:
      'Saint Joseph, faithful guardian of Jesus and Mary, intercede for our families and daily work.',
    days: buildNineDaySequence([
      {
        theme: 'Man of Quiet Righteousness',
        ref: 'Matthew 1:19',
        meditation: 'Joseph acted with tender mercy even before receiving angelic clarity.',
        prayer: 'Help me judge gently and protect the dignity of others.',
      },
      {
        theme: 'Obedience in the Night',
        ref: 'Matthew 1:24',
        meditation: 'Waking from sleep, Joseph promptly obeyed God’s difficult call.',
        prayer: 'Give me courage to act promptly on what I know is right.',
      },
      {
        theme: 'Protector in Exile',
        ref: 'Matthew 2:13–15',
        meditation: 'Through uncertain roads into Egypt, Joseph sheltered the Holy Family.',
        prayer: 'Watch over migrants, travelers, and households facing instability.',
      },
      {
        theme: 'Dignity of Honest Labor',
        ref: 'Mark 6:3',
        meditation: 'In Nazareth’s carpenter shop, daily work became quiet prayer.',
        prayer: 'Bless the work of our hands and aid all seeking steady employment.',
      },
      {
        theme: 'Chaste & Steadfast Love',
        ref: '1 Corinthians 13:4–7',
        meditation: 'Joseph’s love sought no spotlight, only the flourishing of Mary and Jesus.',
        prayer: 'Purify our commitments and strengthen marriages.',
      },
      {
        theme: 'Faithful Search for Christ',
        ref: 'Luke 2:48',
        meditation: 'With Mary, Joseph persevered three days until finding Jesus in the Temple.',
        prayer: 'Draw wandering loved ones back to the heart of the Church.',
      },
      {
        theme: 'Patience in Hidden Years',
        ref: 'Luke 2:51',
        meditation: 'Thirty quiet years in Nazareth prepared the world’s redemption.',
        prayer: 'Teach me faithfulness in small, unnoticed responsibilities.',
      },
      {
        theme: 'Patron of a Happy Death',
        ref: 'Psalm 23:4',
        meditation: 'Tradition remembers Joseph departing this life cradled by Jesus and Mary.',
        prayer: 'Obtain for us the grace of peace and sacraments at life’s end.',
      },
      {
        theme: 'Guardian of the Church',
        ref: 'Genesis 41:55',
        meditation: 'As Joseph cared for the Holy Family, he continues watching over Christ’s Body.',
        prayer: 'Protect the Church and guide our parish community. Amen.',
      },
    ]),
  },
];

export const CATHOLIC_SAINTS: SaintProfile[] = [
  {
    id: 'st-andrew',
    name: 'St. Andrew the Apostle',
    title: 'First-Called Apostle & Martyr',
    feastDate: 'November 30',
    feastMonthDay: '11-30',
    era: '1st Century · Galilee & Patras',
    patronage: 'Fishermen, Scotland, Greece & Ecumenical Unity',
    biography:
      'A fisherman of Bethsaida and brother of Simon Peter, Andrew was originally a disciple of John the Baptist. Upon hearing John point to Jesus as the Lamb of God, Andrew followed Christ and immediately brought his brother Peter to meet Him. His feast on November 30 anchors the beginning of the Advent season.',
    shortPrayer:
      'Lord, as St. Andrew joyfully brought his brother to you, grant us generous courage to share the Gospel with those nearest to us.',
  },
  {
    id: 'st-nicholas',
    name: 'St. Nicholas of Myra',
    title: 'Bishop & Confessor',
    feastDate: 'December 6',
    feastMonthDay: '12-06',
    era: 'c. 270–343 · Asia Minor',
    patronage: 'Children, Sailors, Merchants & the Poor',
    biography:
      'Bishop of Myra during the early fourth century, Nicholas became renowned across East and West for secret generosity toward impoverished families, defending orthodox Nicene faith, and rescuing sailors and unjustly accused prisoners.',
    shortPrayer:
      'O God, move our hearts through the example of St. Nicholas to practice quiet generosity toward the vulnerable.',
  },
  {
    id: 'st-lucy',
    name: 'St. Lucy of Syracuse',
    title: 'Virgin & Martyr',
    feastDate: 'December 13',
    feastMonthDay: '12-13',
    era: 'c. 283–304 · Sicily',
    patronage: 'Those with eye ailments & light in winter',
    biography:
      'Honored in the Roman Canon of the Mass, Lucy consecrated her virginity to Christ during the Diocletian persecution and distributed her dowry to the poor of Syracuse, radiating unwavering faith before martyrdom.',
    shortPrayer:
      'Lord Jesus, through the witness of St. Lucy ("Light"), keep the lamp of faith burning in every dark hour.',
  },
  {
    id: 'st-thomas-aquinas',
    name: 'St. Thomas Aquinas',
    title: 'Priest & Doctor of the Church',
    feastDate: 'January 28',
    feastMonthDay: '01-28',
    era: '1225–1274 · Dominican Friar',
    patronage: 'Catholic Schools, Students & Theologians',
    biography:
      'Born near Aquino in Italy, Thomas joined the Order of Preachers and composed the Summa Theologiae along with luminous Eucharistic hymns including Tantum Ergo and Pange Lingua. He united rigorous philosophy with deep adoration before the tabernacle.',
    shortPrayer:
      'Grant us, O Lord, the clarity of mind and humility of heart of St. Thomas Aquinas to seek truth in love.',
  },
  {
    id: 'st-joseph',
    name: 'St. Joseph, Spouse of the Blessed Virgin Mary',
    title: 'Foster Father of Jesus',
    feastDate: 'March 19',
    feastMonthDay: '03-19',
    era: '1st Century · Nazareth',
    patronage: 'Universal Church, Fathers, Workers & Families',
    biography:
      'Described in Matthew’s Gospel as a "just man," Joseph protected Mary and the Child Jesus from Bethlehem to Egypt and taught Jesus the craft of carpentry in Nazareth, serving as the silent model of faithful fatherhood.',
    shortPrayer:
      'St. Joseph, guard our homes in purity, bless our daily labor, and lead us closer to Jesus and Mary.',
  },
  {
    id: 'st-catherine-siena',
    name: 'St. Catherine of Siena',
    title: 'Virgin & Doctor of the Church',
    feastDate: 'April 29',
    feastMonthDay: '04-29',
    era: '1347–1380 · Third Order Dominican',
    patronage: 'Italy, Nurses & Renewal of the Church',
    biography:
      'A lay Dominican mystic who tended plague victims in Siena and wrote hundreds of fearless letters counseling popes and civic leaders, Catherine authored The Dialogue and called Christians to "be who God meant you to be."',
    shortPrayer:
      'Lord, kindle in us St. Catherine’s burning love for your Church and courageous service to the suffering.',
  },
  {
    id: 'st-francis-assisi',
    name: 'St. Francis of Assisi',
    title: 'Deacon & Founder of the Franciscans',
    feastDate: 'October 4',
    feastMonthDay: '10-04',
    era: '1181–1226 · Umbria, Italy',
    patronage: 'Creation, Animals & Peace',
    biography:
      'Leaving behind wealth in Assisi after hearing Christ speak from the San Damiano cross, Francis embraced Gospel poverty, rebuilt ruined chapels, arranged the first living Nativity crèche at Greccio, and sang the Canticle of the Sun.',
    shortPrayer:
      'Lord, make me an instrument of your peace; where there is hatred, let me sow love.',
  },
  {
    id: 'st-therese-lisieux',
    name: 'St. Thérèse of Lisieux',
    title: 'Carmelite Virgin & Doctor of the Church',
    feastDate: 'October 1',
    feastMonthDay: '10-01',
    era: '1873–1897 · Normandy, France',
    patronage: 'Missionaries, Florists & the "Little Way"',
    biography:
      'Entering Carmel at age fifteen, Thérèse discovered her "Little Way" of spiritual childhood: doing ordinary, hidden acts of charity with immense love. Her autobiography, Story of a Soul, continues to guide millions worldwide.',
    shortPrayer:
      'Help us, O Lord, to follow the Little Way of St. Thérèse by turning every small duty into an offering of love.',
  },
  {
    id: 'st-teresa-avila',
    name: 'St. Teresa of Avila',
    title: 'Virgin & Doctor of the Church',
    feastDate: 'October 15',
    feastMonthDay: '10-15',
    era: '1515–1582 · Spain',
    patronage: 'Contemplatives & Writers',
    biography:
      'Reformer of the Carmelite Order alongside St. John of the Cross, Teresa described mental prayer simply as "an intimate sharing between friends" and charted the soul’s journey in The Interior Castle.',
    shortPrayer:
      'Let nothing disturb you, let nothing frighten you; God alone suffices.',
  },
];
