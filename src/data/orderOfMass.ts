export interface MassSection {
  id: string;
  part:
    | 'Introductory Rites'
    | 'Liturgy of the Word'
    | 'Liturgy of the Eucharist'
    | 'Communion Rite'
    | 'Concluding Rites';
  title: string;
  rubric?: string;
  celebrant?: string;
  people?: string;
  dialogue?: Array<{ speaker: 'Priest' | 'All' | 'Deacon / Priest'; text: string }>;
  body?: string[];
  omitInPenitential?: boolean;
}

export const MASS_PARTS: MassSection['part'][] = [
  'Introductory Rites',
  'Liturgy of the Word',
  'Liturgy of the Eucharist',
  'Communion Rite',
  'Concluding Rites',
];

export const ORDER_OF_MASS: MassSection[] = [
  {
    id: 'intro-greeting',
    part: 'Introductory Rites',
    title: 'Entrance, Sign of the Cross & Greeting',
    rubric:
      'When the Entrance Chant is concluded, the Priest and the faithful make the Sign of the Cross while the Priest faces the people and says:',
    dialogue: [
      {
        speaker: 'Priest',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit.',
      },
      { speaker: 'All', text: 'Amen.' },
      {
        speaker: 'Priest',
        text: 'The grace of our Lord Jesus Christ, and the love of God, and the communion of the Holy Spirit be with you all. (Or: The Lord be with you.)',
      },
      { speaker: 'All', text: 'And with your spirit.' },
    ],
  },
  {
    id: 'penitential-kyrie',
    part: 'Introductory Rites',
    title: 'Penitential Act (Confiteor) & Kyrie Eleison',
    rubric:
      'The Priest invites the faithful to recall their sins in silence, then all recite the Confiteor together, striking their breast at "through my fault":',
    body: [
      'I confess to almighty God and to you, my brothers and sisters, that I have greatly sinned, in my thoughts and in my words, in what I have done and in what I have failed to do, through my fault, through my fault, through my most grievous fault; therefore I ask blessed Mary ever-Virgin, all the Angels and Saints, and you, my brothers and sisters, to pray for me to the Lord our God.',
    ],
    dialogue: [
      {
        speaker: 'Priest',
        text: 'May almighty God have mercy on us, forgive us our sins, and bring us to everlasting life.',
      },
      { speaker: 'All', text: 'Amen.' },
      { speaker: 'Priest', text: 'Lord, have mercy. (Kyrie, eleison.)' },
      { speaker: 'All', text: 'Lord, have mercy. (Kyrie, eleison.)' },
      { speaker: 'Priest', text: 'Christ, have mercy. (Christe, eleison.)' },
      { speaker: 'All', text: 'Christ, have mercy. (Christe, eleison.)' },
      { speaker: 'Priest', text: 'Lord, have mercy. (Kyrie, eleison.)' },
      { speaker: 'All', text: 'Lord, have mercy. (Kyrie, eleison.)' },
    ],
  },
  {
    id: 'gloria',
    part: 'Introductory Rites',
    title: 'Gloria in Excelsis',
    omitInPenitential: true,
    rubric:
      'Sung or recited on Sundays outside Advent and Lent, and on Solemnities and Feasts.',
    body: [
      'Glory to God in the highest, and on earth peace to people of good will. We praise you, we bless you, we adore you, we glorify you, we give you thanks for your great glory, Lord God, heavenly King, O God, almighty Father.',
      'Lord Jesus Christ, Only Begotten Son, Lord God, Lamb of God, Son of the Father, you take away the sins of the world, have mercy on us; you take away the sins of the world, receive our prayer; you are seated at the right hand of the Father, have mercy on us.',
      'For you alone are the Holy One, you alone are the Lord, you alone are the Most High, Jesus Christ, with the Holy Spirit, in the glory of God the Father. Amen.',
    ],
  },
  {
    id: 'collect-rubric',
    part: 'Introductory Rites',
    title: 'The Collect (Opening Prayer)',
    rubric:
      'The Priest invites the assembly to silent prayer ("Let us pray"), then proclaims the Collect of the day with hands extended.',
    dialogue: [
      { speaker: 'Priest', text: 'Let us pray. (... Through our Lord Jesus Christ, your Son...)' },
      { speaker: 'All', text: 'Amen.' },
    ],
  },
  {
    id: 'liturgy-word-readings',
    part: 'Liturgy of the Word',
    title: 'Scripture Readings, Psalm & Holy Gospel',
    rubric:
      'All sit for the First Reading, Responsorial Psalm, and (on Sundays/Solemnities) the Second Reading, then stand for the Gospel Acclamation and Gospel.',
    dialogue: [
      { speaker: 'Priest', text: 'The word of the Lord. (after First and Second Readings)' },
      { speaker: 'All', text: 'Thanks be to God.' },
      { speaker: 'Deacon / Priest', text: 'The Lord be with you.' },
      { speaker: 'All', text: 'And with your spirit.' },
      { speaker: 'Deacon / Priest', text: 'A reading from the holy Gospel according to N.' },
      { speaker: 'All', text: 'Glory to you, O Lord.' },
      { speaker: 'Deacon / Priest', text: 'The Gospel of the Lord.' },
      { speaker: 'All', text: 'Praise to you, Lord Jesus Christ.' },
    ],
  },
  {
    id: 'creed',
    part: 'Liturgy of the Word',
    title: 'Profession of Faith (Nicene Creed & Apostles’ Creed)',
    rubric:
      'Recited on Sundays and Solemnities following the Homily. At the words "and by the Holy Spirit was incarnate of the Virgin Mary, and became man", all bow.',
    body: [
      'Nicene Creed: I believe in one God, the Father almighty, maker of heaven and earth, of all things visible and invisible. I believe in one Lord Jesus Christ, the Only Begotten Son of God, born of the Father before all ages. God from God, Light from Light, true God from true God, begotten, not made, consubstantial with the Father; through him all things were made.',
      'For us men and for our salvation he came down from heaven, and by the Holy Spirit was incarnate of the Virgin Mary, and became man. For our sake he was crucified under Pontius Pilate, he suffered death and was buried, and rose again on the third day in accordance with the Scriptures. He ascended into heaven and is seated at the right hand of the Father. He will come again in glory to judge the living and the dead and his kingdom will have no end.',
      'I believe in the Holy Spirit, the Lord, the giver of life, who proceeds from the Father and the Son, who with the Father and the Son is adored and glorified, who has spoken through the prophets. I believe in one, holy, catholic and apostolic Church. I confess one Baptism for the forgiveness of sins and I look forward to the resurrection of the dead and the life of the world to come. Amen.',
      'Apostles’ Creed (optional, especially in Lent and Eastertide): I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    ],
  },
  {
    id: 'universal-prayer',
    part: 'Liturgy of the Word',
    title: 'Universal Prayer (Prayer of the Faithful)',
    rubric:
      'Petitions are offered for the needs of the Church, public authorities, those in need, and the local community.',
    dialogue: [
      { speaker: 'Deacon / Priest', text: 'Let us pray to the Lord.' },
      { speaker: 'All', text: 'Lord, hear our prayer.' },
    ],
  },
  {
    id: 'offertory',
    part: 'Liturgy of the Eucharist',
    title: 'Preparation of the Gifts (Offertory)',
    rubric:
      'The Priest offers the bread and wine at the altar, washes his hands ("Wash me, O Lord, from my iniquity and cleanse me from my sin"), and invites the assembly to pray:',
    body: [
      'Blessed are you, Lord God of all creation, for through your goodness we have received the bread we offer you: fruit of the earth and work of human hands, it will become for us the bread of life.',
      'Blessed are you, Lord God of all creation, for through your goodness we have received the wine we offer you: fruit of the vine and work of human hands, it will become our spiritual drink.',
    ],
    dialogue: [
      { speaker: 'All', text: 'Blessed be God for ever.' },
      {
        speaker: 'Priest',
        text: 'Pray, brothers and sisters, that my sacrifice and yours may be acceptable to God, the almighty Father.',
      },
      {
        speaker: 'All',
        text: 'May the Lord accept the sacrifice at your hands for the praise and glory of his name, for our good and the good of all his holy Church.',
      },
    ],
  },
  {
    id: 'preface-sanctus',
    part: 'Liturgy of the Eucharist',
    title: 'Preface Dialogue & Sanctus',
    rubric:
      'Standing at the altar with hands extended, the Priest begins the Eucharistic Prayer:',
    dialogue: [
      { speaker: 'Priest', text: 'The Lord be with you.' },
      { speaker: 'All', text: 'And with your spirit.' },
      { speaker: 'Priest', text: 'Lift up your hearts.' },
      { speaker: 'All', text: 'We lift them up to the Lord.' },
      { speaker: 'Priest', text: 'Let us give thanks to the Lord our God.' },
      { speaker: 'All', text: 'It is right and just.' },
    ],
    body: [
      'Holy, Holy, Holy Lord God of hosts. Heaven and earth are full of your glory. Hosanna in the highest. Blessed is he who comes in the name of the Lord. Hosanna in the highest.',
    ],
  },
  {
    id: 'eucharistic-prayer-ii',
    part: 'Liturgy of the Eucharist',
    title: 'Eucharistic Prayer II (Consecration & Doxology)',
    rubric:
      'The assembly kneels. After the Epiclesis calling down the Holy Spirit upon the gifts, the Priest pronounces the Words of Institution over the Host and the Chalice:',
    body: [
      'You are indeed Holy, O Lord, the fount of all holiness. Make holy, therefore, these gifts, we pray, by sending down your Spirit upon them like the dewfall, so that they may become for us the Body and Blood of our Lord Jesus Christ.',
      'At the time he was betrayed and entered willingly into his Passion, he took bread and, giving thanks, broke it, and gave it to his disciples, saying: TAKE THIS, ALL OF YOU, AND EAT OF IT, FOR THIS IS MY BODY, WHICH WILL BE GIVEN UP FOR YOU.',
      'In a similar way, when supper was ended, he took the chalice and, once more giving thanks, he gave it to his disciples, saying: TAKE THIS, ALL OF YOU, AND DRINK FROM IT, FOR THIS IS THE CHALICE OF MY BLOOD, THE BLOOD OF THE NEW AND ETERNAL COVENANT, WHICH WILL BE POURED OUT FOR YOU AND FOR MANY FOR THE FORGIVENESS OF SINS. DO THIS IN MEMORY OF ME.',
      'Therefore, as we celebrate the memorial of his Death and Resurrection, we offer you, Lord, the Bread of life and the Chalice of salvation, giving thanks that you have held us worthy to be in your presence and minister to you. Humbly we pray that, partaking of the Body and Blood of Christ, we may be gathered into one by the Holy Spirit.',
      'Remember, Lord, your Church, spread throughout the world, and bring her to the fullness of charity, together with our Pope, our Bishop, and all the clergy. Remember also our brothers and sisters who have fallen asleep in the hope of the resurrection, and all who have died in your mercy: welcome them into the light of your face.',
    ],
    dialogue: [
      { speaker: 'Priest', text: 'The mystery of faith.' },
      {
        speaker: 'All',
        text: 'We proclaim your Death, O Lord, and profess your Resurrection until you come again.',
      },
      {
        speaker: 'Priest',
        text: 'Through him, and with him, and in him, O God, almighty Father, in the unity of the Holy Spirit, all glory and honor is yours, for ever and ever.',
      },
      { speaker: 'All', text: 'Amen. (Great Amen)' },
    ],
  },
  {
    id: 'lords-prayer-peace',
    part: 'Communion Rite',
    title: 'The Lord’s Prayer, Embolism & Sign of Peace',
    rubric:
      'All stand and pray the Lord’s Prayer together, followed by the Priest’s embolism and the Sign of Peace:',
    body: [
      'Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil.',
      'Deliver us, Lord, we pray, from every evil, graciously grant peace in our days, that, by the help of your mercy, we may be always free from sin and safe from all distress, as we await the blessed hope and the coming of our Savior, Jesus Christ.',
    ],
    dialogue: [
      {
        speaker: 'All',
        text: 'For the kingdom, the power and the glory are yours now and for ever.',
      },
      {
        speaker: 'Priest',
        text: 'The peace of the Lord be with you always.',
      },
      { speaker: 'All', text: 'And with your spirit.' },
      { speaker: 'Deacon / Priest', text: 'Let us offer each other the sign of peace.' },
    ],
  },
  {
    id: 'agnus-dei-communion',
    part: 'Communion Rite',
    title: 'Fraction, Agnus Dei & Invitation to Communion',
    rubric:
      'The Priest breaks the Host over the paten while all sing or recite the Lamb of God, then elevates the Host above the chalice:',
    body: [
      'Lamb of God, you take away the sins of the world, have mercy on us. Lamb of God, you take away the sins of the world, have mercy on us. Lamb of God, you take away the sins of the world, grant us peace.',
    ],
    dialogue: [
      {
        speaker: 'Priest',
        text: 'Behold the Lamb of God, behold him who takes away the sins of the world. Blessed are those called to the supper of the Lamb.',
      },
      {
        speaker: 'All',
        text: 'Lord, I am not worthy that you should enter under my roof, but only say the word and my soul shall be healed.',
      },
      { speaker: 'Priest', text: 'The Body of Christ. (The Blood of Christ.)' },
      { speaker: 'All', text: 'Amen.' },
    ],
  },
  {
    id: 'blessing-dismissal',
    part: 'Concluding Rites',
    title: 'Prayer After Communion, Final Blessing & Dismissal',
    rubric:
      'Following the Prayer after Communion, the Priest extends his hands over the congregation and imparts the final blessing:',
    dialogue: [
      { speaker: 'Priest', text: 'The Lord be with you.' },
      { speaker: 'All', text: 'And with your spirit.' },
      {
        speaker: 'Priest',
        text: 'May almighty God bless you, the Father, and the Son, and the Holy Spirit.',
      },
      { speaker: 'All', text: 'Amen.' },
      {
        speaker: 'Deacon / Priest',
        text: 'Go in peace, glorifying the Lord by your life.',
      },
      { speaker: 'All', text: 'Thanks be to God.' },
    ],
  },
];
