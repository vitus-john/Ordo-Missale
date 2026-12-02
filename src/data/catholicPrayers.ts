import { SAINTS_CATALOG } from './saintsCatalog';

export type PrayerCategory =
  | 'Essential Prayers'
  | 'Marian Prayers'
  | 'Eucharistic & Benediction'
  | 'Sacramental & Reconciliation'
  | 'Daily Life & Work'
  | 'Family & Community'
  | 'Saints & Angels'
  | 'Holy Spirit & Scripture'
  | 'Healing, Life & Loss'
  | 'Commandments & Traditional';

export interface CatholicPrayer {
  id: string;
  title: string;
  latinTitle: string;
  category: PrayerCategory;
  occasion: string;
  english: string;
  latin: string;
  note: string;
  tags?: string;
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
  'Essential Prayers',
  'Marian Prayers',
  'Eucharistic & Benediction',
  'Sacramental & Reconciliation',
  'Daily Life & Work',
  'Family & Community',
  'Saints & Angels',
  'Holy Spirit & Scripture',
  'Healing, Life & Loss',
  'Commandments & Traditional',
];

export const CATHOLIC_PRAYERS: CatholicPrayer[] = [
  // ===================== 1. ESSENTIAL PRAYERS =====================
  {
    id: 'sign-of-cross',
    title: 'Sign of the Cross',
    latinTitle: 'Signum Crucis',
    category: 'Essential Prayers',
    occasion: 'Beginning & ending prayer',
    english:
      'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    latin:
      'In nomine Patris, et Filii, et Spiritus Sancti. Amen.',
    note: 'Foundational confession of faith in the Most Holy Trinity and the saving Cross of Christ.',
  },
  {
    id: 'our-father',
    title: 'The Lord’s Prayer (Our Father)',
    latinTitle: 'Pater Noster',
    category: 'Essential Prayers',
    occasion: 'Daily prayer, Holy Mass & Rosary',
    english:
      'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
    latin:
      'Pater noster, qui es in caelis, sanctificetur nomen tuum. Adveniat regnum tuum. Fiat voluntas tua, sicut in caelo et in terra. Panem nostrum quotidianum da nobis hodie, et dimitte nobis debita nostra, sicut et nos dimittimus debitoribus nostris. Et ne nos inducas in tentationem, sed libera nos a malo. Amen.',
    note: 'Taught directly by Jesus Christ to His disciples (Matthew 6:9–13; Luke 11:2–4).',
  },
  {
    id: 'hail-mary',
    title: 'Hail Mary',
    latinTitle: 'Ave Maria',
    category: 'Essential Prayers',
    occasion: 'Daily devotion, Angelus & Rosary',
    english:
      'Hail, Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
    latin:
      'Ave Maria, gratia plena, Dominus tecum. Benedicta tu in mulieribus, et benedictus fructus ventris tui, Iesus. Sancta Maria, Mater Dei, ora pro nobis peccatoribus, nunc et in hora mortis nostrae. Amen.',
    note: 'Unites Gabriel’s salutation, Elizabeth’s blessing (Luke 1), and the Church’s petition at death.',
  },
  {
    id: 'glory-be',
    title: 'Glory Be (Minor Doxology)',
    latinTitle: 'Gloria Patri',
    category: 'Essential Prayers',
    occasion: 'Psalms, Rosary & concluding praise',
    english:
      'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
    latin:
      'Gloria Patri, et Filio, et Spiritui Sancto. Sicut erat in principio, et nunc, et semper, et in saecula saeculorum. Amen.',
    note: 'Ancient Christian doxology sung at the close of every Psalm in the Liturgy of the Hours.',
  },
  {
    id: 'apostles-creed',
    title: 'The Apostles’ Creed',
    latinTitle: 'Symbolum Apostolorum',
    category: 'Essential Prayers',
    occasion: 'Baptismal profession & Rosary opening',
    english:
      'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
    latin:
      'Credo in Deum Patrem omnipotentem, Creatorem caeli et terrae. Et in Iesum Christum, Filium eius unicum, Dominum nostrum, qui conceptus est de Spiritu Sancto, natus ex Maria Virgine, passus sub Pontio Pilato, crucifixus, mortuus, et sepultus, descendit ad inferos, tertia die resurrexit a mortuis, ascendit ad caelos, sedet ad dexteram Dei Patris omnipotentis, inde venturus est iudicare vivos et mortuos. Credo in Spiritum Sanctum, sanctam Ecclesiam catholicam, sanctorum communionem, remissionem peccatorum, carnis resurrectionem, vitam aeternam. Amen.',
    note: 'Ancient Roman baptismal symbol summarizing apostolic Christian faith.',
  },
  {
    id: 'trinity-doxology',
    title: 'Prayer to the Most Holy Trinity',
    latinTitle: 'Gloria Tibi, Trinitas',
    category: 'Essential Prayers',
    occasion: 'Adoration & Sunday worship',
    english:
      'All-holy Trinity, Father, Son, and Holy Spirit, one God in three Persons, we adore your infinite majesty, thank you for creating and redeeming us, and ask for steadfast faith, joyful hope, and persevering charity. Amen.',
    latin:
      'Gloria tibi, Trinitas aequalis, una Deitas, et ante omnia saecula, et nunc, et in perpetuum. Amen.',
    note: 'Short Trinitarian act of adoration and thanksgiving.',
  },

  // ===================== 2. MARIAN PRAYERS =====================
  {
    id: 'angelus',
    title: 'The Angelus',
    latinTitle: 'Angelus Domini',
    category: 'Marian Prayers',
    occasion: '6:00 AM, Noon & 6:00 PM',
    english:
      'V. The Angel of the Lord declared unto Mary.\nR. And she conceived of the Holy Spirit. (Hail Mary...)\n\nV. Behold the handmaid of the Lord.\nR. Be it done unto me according to thy word. (Hail Mary...)\n\nV. And the Word was made flesh.\nR. And dwelt among us. (Hail Mary...)\n\nLet us pray: Pour forth, we beseech you, O Lord, your grace into our hearts, that we, to whom the Incarnation of Christ your Son was made known by the message of an Angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord. Amen.',
    latin:
      'V. Angelus Domini nuntiavit Mariae.\nR. Et concepit de Spiritu Sancto. (Ave Maria...)\n\nV. Ecce ancilla Domini.\nR. Fiat mihi secundum verbum tuum. (Ave Maria...)\n\nV. Et Verbum caro factum est.\nR. Et habitavit in nobis. (Ave Maria...)\n\nOremus: Gratiam tuam, quaesumus, Domine, mentibus nostris infunde; ut qui, Angelo nuntiante, Christi Filii tui Incarnationem cognovimus, per Passionem eius et Crucem ad Resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum. Amen.',
    note: 'Three daily church bells recall the mystery of the Incarnation.',
  },
  {
    id: 'regina-caeli',
    title: 'Regina Caeli (Queen of Heaven)',
    latinTitle: 'Regina Caeli, Laetare',
    category: 'Marian Prayers',
    occasion: 'Eastertide (Easter Sunday to Pentecost)',
    english:
      'Queen of Heaven, rejoice, alleluia. For he whom you were worthy to bear, alleluia, has risen as he said, alleluia. Pray for us to God, alleluia.\n\nV. Rejoice and be glad, O Virgin Mary, alleluia.\nR. For the Lord has truly risen, alleluia.\n\nLet us pray: O God, who gave joy to the world through the resurrection of your Son, our Lord Jesus Christ, grant that through his Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through Christ our Lord. Amen.',
    latin:
      'Regina caeli, laetare, alleluia; quia quem meruisti portare, alleluia, resurrexit, sicut dixit, alleluia: ora pro nobis Deum, alleluia.\n\nV. Gaude et laetare, Virgo Maria, alleluia.\nR. Quia surrexit Dominus vere, alleluia.\n\nOremus: Deus, qui per resurrectionem Filii tui Domini nostri Iesu Christi mundum laetificare dignatus es, praesta, quaesumus, ut per eius Genetricem Virginem Mariam perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum. Amen.',
    note: 'Chanted standing throughout the Easter Season in place of the Angelus.',
  },
  {
    id: 'salve-regina',
    title: 'Hail, Holy Queen',
    latinTitle: 'Salve Regina',
    category: 'Marian Prayers',
    occasion: 'Close of the Rosary & Compline',
    english:
      'Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.',
    latin:
      'Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus exsules filii Hevae, ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia, ergo, advocata nostra, illos tuos misericordes oculos ad nos converte; et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.',
    note: 'Eleventh-century Marian antiphon sung nightly after Compline and at the end of the Rosary.',
  },
  {
    id: 'memorare',
    title: 'The Memorare',
    latinTitle: 'Memorare, O Piissima Virgo',
    category: 'Marian Prayers',
    occasion: 'Urgent petitions & trust',
    english:
      'Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to your protection, implored your help, or sought your intercession was left unaided. Inspired by this confidence, I fly unto you, O Virgin of virgins, my Mother. To you I come, before you I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in your mercy hear and answer me. Amen.',
    latin:
      'Memorare, O piissima Virgo Maria, non esse auditum a saeculo, quemquam ad tua currentem praesidia, tua implorantem auxilia, tua petentem suffragia, esse derelictum. Ego tali animatus confidentia, ad te, Virgo virginum, Mater, curro, ad te venio, coram te gemens peccator assisto. Noli, Mater Verbi, verba mea despicere; sed audi propitia et exaudi. Amen.',
    note: 'Fifteenth-century Marian prayer of deep confidence popularized by St. Francis de Sales.',
  },
  {
    id: 'sub-tuum',
    title: 'We Fly to Your Patronage',
    latinTitle: 'Sub Tuum Praesidium',
    category: 'Marian Prayers',
    occasion: 'Protection & ancient Marian devotion',
    english:
      'We fly to your patronage, O holy Mother of God; despise not our petitions in our necessities, but deliver us always from all dangers, O glorious and blessed Virgin. Amen.',
    latin:
      'Sub tuum praesidium confugimus, sancta Dei Genetrix; nostras deprecationes ne despicias in necessitatibus, sed a periculis cunctis libera nos semper, Virgo gloriosa et benedicta. Amen.',
    note: 'Oldest surviving Marian prayer outside the New Testament, dating to 3rd-century Egypt.',
  },
  {
    id: 'magnificat',
    title: 'The Magnificat (Canticle of Mary)',
    latinTitle: 'Magnificat Anima Mea',
    category: 'Marian Prayers',
    occasion: 'Evening Prayer (Vespers) & thanksgiving',
    english:
      'My soul proclaims the greatness of the Lord, my spirit rejoices in God my Savior, for he has looked with favor on his lowly servant. From this day all generations will call me blessed: the Almighty has done great things for me, and holy is his Name. He has mercy on those who fear him in every generation. He has shown the strength of his arm, he has scattered the proud in their conceit. He has cast down the mighty from their thrones, and has lifted up the lowly. He has filled the hungry with good things, and the rich he has sent away empty. He has come to the help of his servant Israel for he has remembered his promise of mercy, the promise he made to our fathers, to Abraham and his children for ever.',
    latin:
      'Magnificat anima mea Dominum, et exsultavit spiritus meus in Deo salvatore meo, quia respexit humilitatem ancillae suae. Ecce enim ex hoc beatam me dicent omnes generationes, quia fecit mihi magna qui potens est, et sanctum nomen eius, et misericordia eius a progenie in progenies timentibus eum. Fecit potentiam in brachio suo, dispersit superbos mente cordis sui; deposuit potentes de sede, et exaltavit humiles; esurientes implevit bonis, et divites dimisit inanes. Suscepit Israel puerum suum, recordatus misericordiae suae, sicut locutus est ad patres nostros, Abraham et semini eius in saecula.',
    note: 'Mary’s Gospel canticle from Luke 1:46–55 prayed daily at Vespers.',
  },
  {
    id: 'litany-loreto-short',
    title: 'Litany of the Blessed Virgin Mary (Loreto)',
    latinTitle: 'Litaniae Lauretanae',
    category: 'Marian Prayers',
    occasion: 'After the Rosary & Marian feasts',
    english:
      'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nHoly Mary, pray for us.\nHoly Mother of God, pray for us.\nMother of Christ, pray for us.\nMother of the Church, pray for us.\nMother of divine grace, pray for us.\nVirgin most prudent, pray for us.\nMirror of justice, pray for us.\nSeat of wisdom, pray for us.\nCause of our joy, pray for us.\nMystical rose, pray for us.\nArk of the covenant, pray for us.\nGate of heaven, pray for us.\nMorning star, pray for us.\nHealth of the sick, pray for us.\nRefuge of sinners, pray for us.\nComforter of the afflicted, pray for us.\nQueen of Angels, pray for us.\nQueen of Peace, pray for us.\nLamb of God, you take away the sins of the world, spare us, O Lord.',
    latin:
      'Kyrie, eleison. Christe, eleison. Kyrie, eleison.\nSancta Maria, ora pro nobis.\nSancta Dei Genetrix, ora pro nobis.\nMater Christi, ora pro nobis.\nMater Ecclesiae, ora pro nobis.\nMater divinae gratiae, ora pro nobis.\nVirgo prudentissima, ora pro nobis.\nSpeculum iustitiae, ora pro nobis.\nSedes sapientiae, ora pro nobis.\nCausa nostrae laetitiae, ora pro nobis.\nRosa mystica, ora pro nobis.\nFoederis arca, ora pro nobis.\nIanua caeli, ora pro nobis.\nStella matutina, ora pro nobis.\nSalus infirmorum, ora pro nobis.\nRefugium peccatorum, ora pro nobis.\nConsolatrix afflictorum, ora pro nobis.\nRegina Angelorum, ora pro nobis.\nRegina pacis, ora pro nobis.\nAgnus Dei, qui tollis peccata mundi, parce nobis, Domine.',
    note: 'Approved in 1587 and sung at the Basilica of the Holy House in Loreto.',
  },

  // ===================== 3. EUCHARISTIC & BENEDICTION (FULL LATIN & ENGLISH) =====================
  {
    id: 'o-salutaris-hostia',
    title: 'O Salutaris Hostia (Benediction Opening)',
    latinTitle: 'O Salutaris Hostia',
    category: 'Eucharistic & Benediction',
    occasion: 'Exposition & Benediction of the Blessed Sacrament',
    english:
      'O saving Victim, opening wide the gate of heaven to all below: our foes press on from every side; thine aid supply, thy strength bestow.\n\nTo thy great name be endless praise, immortal Godhead, One in Three; O grant us endless length of days in our true native land with thee. Amen.',
    latin:
      'O salutaris Hostia, quae caeli pandis ostium, bella premunt hostilia, da robur, fer auxilium.\n\nUni trinoque Domino sit sempiterna gloria, qui vitam sine termino nobis donet in patria. Amen.',
    note: 'Final two stanzas of St. Thomas Aquinas’s hymn Verbum Supernum Prodiens, sung at Exposition.',
    tags: 'benediction latin eucharist adoration exposition',
  },
  {
    id: 'tantum-ergo',
    title: 'Tantum Ergo & Benediction Collect',
    latinTitle: 'Tantum Ergo Sacramentum',
    category: 'Eucharistic & Benediction',
    occasion: 'Benediction of the Most Blessed Sacrament',
    english:
      'Down in adoration falling, lo, the sacred Host we hail; lo, o’er ancient forms departing, newer rites of grace prevail; faith for all defects supplying, where the feeble senses fail.\n\nTo the everlasting Father, and the Son who reigns on high, with the Holy Spirit proceeding forth from each eternally, be salvation, honor, blessing, might, and endless majesty. Amen.\n\nV. You have given them bread from heaven.\nR. Having within it all sweetness.\n\nLet us pray: O God, who in this wonderful Sacrament have left us a memorial of your Passion, grant us, we pray, so to revere the sacred mysteries of your Body and Blood that we may always experience in ourselves the fruits of your redemption. Who live and reign for ever and ever. Amen.',
    latin:
      'Tantum ergo Sacramentum veneremur cernui, et antiquum documentum novo cedat ritui; praestet fides supplementum sensuum defectui.\n\nGenitori, Genitoque laus et iubilatio, salus, honor, virtus quoque sit et benedictio; procedenti ab utroque compar sit laudatio. Amen.\n\nV. Panem de caelo praestitisti eis.\nR. Omne delectamentum in se habentem.\n\nOremus: Deus, qui nobis sub Sacramento mirabili Passionis tuae memoriam reliquisti: tribue, quaesumus, ita nos Corporis et Sanguinis tui sacra mysteria venerari, ut redemptionis tuae fructum in nobis iugiter sentiamus. Qui vivis et regnas in saecula saeculorum. Amen.',
    note: 'Core Latin liturgical sequence chanted immediately prior to Eucharistic Blessing.',
    tags: 'benediction latin tantum ergo panem de caelo',
  },
  {
    id: 'divine-praises',
    title: 'The Divine Praises (After Benediction)',
    latinTitle: 'Laudes Divinae',
    category: 'Eucharistic & Benediction',
    occasion: 'Immediately following Eucharistic Benediction',
    english:
      'Blessed be God.\nBlessed be his Holy Name.\nBlessed be Jesus Christ, true God and true Man.\nBlessed be the Name of Jesus.\nBlessed be his Most Sacred Heart.\nBlessed be his Most Precious Blood.\nBlessed be Jesus in the Most Holy Sacrament of the Altar.\nBlessed be the Holy Spirit, the Paraclete.\nBlessed be the great Mother of God, Mary most Holy.\nBlessed be her Holy and Immaculate Conception.\nBlessed be her Glorious Assumption.\nBlessed be the name of Mary, Virgin and Mother.\nBlessed be Saint Joseph, her most chaste spouse.\nBlessed be God in his Angels and in his Saints.',
    latin:
      'Benedictus Deus.\nBenedictum Nomen Sanctum eius.\nBenedictus Iesus Christus, verus Deus et verus homo.\nBenedictum Nomen Iesu.\nBenedictum Cor eius sacratissimum.\nBenedictus Sanguis eius pretiosissimus.\nBenedictus Iesus in sanctissimo altaris Sacramento.\nBenedictus Sanctus Spiritus Paraclitus.\nBenedicta excelsa Mater Dei, Maria sanctissima.\nBenedicta sancta eius et immaculata Conceptio.\nBenedicta eius gloriosa Assumptio.\nBenedictum Nomen Mariae, Virginis et Matris.\nBenedictus Sanctus Ioseph, eius castissimus Sponsus.\nBenedictus Deus in Angelis suis et in Sanctis suis.',
    note: 'Composed in 1797 in reparation for blasphemy and recited after Eucharistic Benediction.',
    tags: 'benediction latin divine praises laudes divinae',
  },
  {
    id: 'adoremus-in-aeternum',
    title: 'Adoremus in Aeternum (Reposition Hymn)',
    latinTitle: 'Adoremus in Aeternum Sanctissimum Sacramentum',
    category: 'Eucharistic & Benediction',
    occasion: 'Reposition of the Blessed Sacrament after Benediction',
    english:
      'Antiphon: Let us adore for ever the Most Holy Sacrament.\n\nPraise the Lord, all you nations; praise him, all you peoples. For steadfast is his kindness toward us, and the fidelity of the Lord endures for ever. Glory be to the Father, and to the Son, and to the Holy Spirit...\n\nAntiphon: Let us adore for ever the Most Holy Sacrament.',
    latin:
      'Antiphona: Adoremus in aeternum sanctissimum Sacramentum.\n\nLaudate Dominum, omnes gentes; laudate eum, omnes populi. Quoniam confirmata est super nos misericordia eius, et veritas Domini manet in aeternum. Gloria Patri, et Filio, et Spiritui Sancto...\n\nAntiphona: Adoremus in aeternum sanctissimum Sacramentum.',
    note: 'Psalm 117 with traditional Eucharistic antiphon sung during Reposition after Benediction.',
    tags: 'benediction latin adoremus psalm 117 laudate dominum',
  },
  {
    id: 'adoro-te-devote',
    title: 'Adoro Te Devote (Devoutly I Adore Thee)',
    latinTitle: 'Adoro Te Devote',
    category: 'Eucharistic & Benediction',
    occasion: 'Eucharistic Adoration & Thanksgiving after Communion',
    english:
      'Godhead here in hiding, whom I do adore masked by these bare shadows, shape and nothing more, see, Lord, at thy service low lies here a heart lost, all lost in wonder at the God thou art.\n\nSight, touch, taste are failing in their judgment of thee; hearing only gives us safe certainty. I believe whatever God’s own Son has told; nothing can be truer than this word of truth.',
    latin:
      'Adoro te devote, latens Deitas, quae sub his figuris vere latitas; tibi se cor meum totum subicit, quia te contemplans totum deficit.\n\nVisus, tactus, gustus in te fallitur, sed auditu solo tuto creditur; credo quidquid dixit Dei Filius: nil hoc verbo veritatis verius.',
    note: 'Eucharistic hymn of St. Thomas Aquinas for quiet adoration before the tabernacle.',
    tags: 'benediction latin adoration aquinas eucharist',
  },
  {
    id: 'panis-angelicus',
    title: 'Panis Angelicus (Bread of Angels)',
    latinTitle: 'Panis Angelicus',
    category: 'Eucharistic & Benediction',
    occasion: 'Holy Communion & Eucharistic Benediction',
    english:
      'Thus Angels’ Bread is made the Bread of mortals today; the heavenly Bread puts an end to ancient symbols: O wondrous thing! The poor, the humble, and the servant feed upon their Lord.',
    latin:
      'Panis angelicus fit panis hominum; dat panis caelicus figuris terminum: O res mirabilis! Manducat Dominum pauper, servus et humilis.',
    note: 'Penultimate stanza of Sacris Solemniis by St. Thomas Aquinas for Corpus Christi.',
    tags: 'benediction latin corpus christi eucharist',
  },
  {
    id: 'anima-christi',
    title: 'Anima Christi (Soul of Christ)',
    latinTitle: 'Anima Christi',
    category: 'Eucharistic & Benediction',
    occasion: 'Thanksgiving after Holy Communion',
    english:
      'Soul of Christ, sanctify me. Body of Christ, save me. Blood of Christ, inebriate me. Water from the side of Christ, wash me. Passion of Christ, strengthen me. O good Jesus, hear me. Within your wounds hide me. Permit me not to be separated from you. From the wicked foe defend me. At the hour of my death call me, and bid me come to you, that with your saints I may praise you for ever and ever. Amen.',
    latin:
      'Anima Christi, sanctifica me. Corpus Christi, salva me. Sanguis Christi, inebria me. Aqua lateris Christi, lava me. Passio Christi, conforta me. O bone Iesu, exaudi me. Intra tua vulnera absconde me. Ne permittas me separari a te. Ab hoste maligno defende me. In hora mortis meae voca me, et iube me venire ad te, ut cum Sanctis tuis laudem te in saecula saeculorum. Amen.',
    note: 'Fourteenth-century Eucharistic thanksgiving prayer cherished by St. Ignatius of Loyola.',
  },
  {
    id: 'aquinas-before-mass',
    title: 'Prayer Before Holy Mass',
    latinTitle: 'Oratio Ante Missam (S. Thomae Aquinatis)',
    category: 'Eucharistic & Benediction',
    occasion: 'Preparation before Holy Mass',
    english:
      'Almighty and ever-living God, I approach the sacrament of your only-begotten Son, our Lord Jesus Christ. I come sick to the physician of life, unclean to the fountain of mercy, blind to the light of eternal splendor, poor and needy to the Lord of heaven and earth. Grant that I may receive not only the sacrament of the Lord’s Body and Blood, but also the grace and power of the sacrament. Amen.',
    latin:
      'Omnipotens sempiterne Deus, ecce accedo ad sacramentum unigeniti Filii tui Domini nostri Iesu Christi: accedo tamquam infirmus ad medicum vitae, immundus ad fontem misericordiae, caecus ad lumen claritatis aeternae, pauper et egenus ad Dominum caeli et terrae. Da mihi non solum suscipere sacramentum Corporis et Sanguinis Domini, sed etiam rem et virtutem sacramenti. Amen.',
    note: 'Classic preparation prayer composed by St. Thomas Aquinas.',
  },
  {
    id: 'spiritual-communion',
    title: 'Act of Spiritual Communion',
    latinTitle: 'Communio Spiritualis',
    category: 'Eucharistic & Benediction',
    occasion: 'When unable to receive sacramentally',
    english:
      'My Jesus, I believe that you are present in the Most Holy Sacrament. I love you above all things, and I desire to receive you into my soul. Since I cannot at this moment receive you sacramentally, come at least spiritually into my heart. I embrace you as if you were already there and unite myself wholly to you. Never permit me to be separated from you. Amen.',
    latin:
      'Iesu mi, credo te esse vere praesentem in Sanctissimo Sacramento. Diligo te super omnia, et desidero te recipere in animam meam. Cum autem nunc te sacramentaliter recipere non possim, veni saltem spiritualiter in cor meum. Quasi iam adveneris, amplector te et totum me tibi unio; ne permittas me umquam a te separari. Amen.',
    note: 'Traditional devotional act in the spirit of St. Alphonsus Liguori.',
  },
  {
    id: 'litany-sacred-heart',
    title: 'Litany of the Most Sacred Heart of Jesus',
    latinTitle: 'Litaniae Sacratissimi Cordis Iesu',
    category: 'Eucharistic & Benediction',
    occasion: 'First Fridays & Solemnity of the Sacred Heart',
    english:
      'Lord, have mercy. Christ, have mercy.\nHeart of Jesus, Son of the Eternal Father, have mercy on us.\nHeart of Jesus, temple of God, have mercy on us.\nHeart of Jesus, burning furnace of charity, have mercy on us.\nHeart of Jesus, full of goodness and love, have mercy on us.\nHeart of Jesus, fountain of life and holiness, have mercy on us.\nHeart of Jesus, pierced by a lance, have mercy on us.\nHeart of Jesus, patient and most merciful, have mercy on us.\nHeart of Jesus, salvation of those who trust in you, have mercy on us.\nHeart of Jesus, peace and reconciliation for us, have mercy on us.\nJesus, meek and humble of heart, make our hearts like unto thine.',
    latin:
      'Kyrie, eleison. Christe, eleison.\nCor Iesu, Filii Patris aeterni, miserere nobis.\nCor Iesu, templum Dei sanctum, miserere nobis.\nCor Iesu, fornax ardens caritatis, miserere nobis.\nCor Iesu, bonitate et amore plenum, miserere nobis.\nCor Iesu, fons vitae et sanctitatis, miserere nobis.\nCor Iesu, lancea perforatum, miserere nobis.\nCor Iesu, patiens et multae misericordiae, miserere nobis.\nCor Iesu, salus in te sperantium, miserere nobis.\nCor Iesu, pax et reconciliatio nostra, miserere nobis.\nIesu, mitis et humilis corde, fac cor nostrum secundum Cor tuum.',
    note: 'Traditional invocation honoring Christ’s redeeming charity.',
  },

  // ===================== 4. SACRAMENTAL & RECONCILIATION (WITH CONFESSION) =====================
  {
    id: 'act-of-contrition',
    title: 'Act of Contrition',
    latinTitle: 'Actus Contritionis',
    category: 'Sacramental & Reconciliation',
    occasion: 'Sacrament of Penance & nightly examination',
    english:
      'O my God, I am heartily sorry for having offended you, and I detest all my sins because of your just punishments, but most of all because they offend you, my God, who are all good and deserving of all my love. I firmly resolve, with the help of your grace, to sin no more and to avoid the near occasion of sin. Amen.',
    latin:
      'Deus meus, ex toto corde paenitet me omnium meorum peccatorum, eaque detestor, quia peccando non solum poenas a te iuste statutas promeritus sum, sed praesertim quia offendi te, summum bonum ac dignum qui super omnia diligaris. Ideo firmiter propono, adiuvante gratia tua, de cetero me non peccaturum peccandique occasiones proximas fugiturum. Amen.',
    note: 'Traditional Catholic prayer of sorrow for sin and firm purpose of amendment.',
    tags: 'confession reconciliation penance contrition',
  },
  {
    id: 'prayer-before-confession',
    title: 'Prayer Before Confession & Examination',
    latinTitle: 'Oratio Ante Confessionem',
    category: 'Sacramental & Reconciliation',
    occasion: 'Preparing for the Sacrament of Reconciliation',
    english:
      'Come, Holy Spirit, enlighten my mind that I may clearly see every sin in thought, word, deed, and omission. Soften my heart with honest humility so I may confess truthfully without excuse, trust completely in Jesus’ mercy, and step forward into newness of life. Amen.',
    latin:
      'Veni, Sancte Spiritus, illumina mentem meam, ut omnia peccata mea cognoscam, et da mihi cor contritum et humiliatum, ut ea integre confitear et misericordiam tuam consequar. Per Christum Dominum nostrum. Amen.',
    note: 'Prays for light and honesty before entering the confessional.',
    tags: 'confession examination reconciliation penance',
  },
  {
    id: 'prayer-after-confession',
    title: 'Thanksgiving After Sacramental Absolution',
    latinTitle: 'Gratiarum Actio Post Confessionem',
    category: 'Sacramental & Reconciliation',
    occasion: 'After receiving Sacramental Absolution',
    english:
      'Merciful Father, I thank you with all my heart for washing me clean through the Precious Blood of your Son in the Sacrament of Reconciliation. Keep me watchful against old habits, strengthen me to fulfill my penance with love, and teach me to extend the same mercy to every neighbor. Amen.',
    latin:
      'Gratias tibi ago, Pater misericors, qui per sanguinem Filii tui in Sacramento Paenitentiae me mundasti; conserva cor meum purum et firmum in amore tuo. Per Christum Dominum nostrum. Amen.',
    note: 'Recited quietly while fulfilling one’s penance after absolution.',
    tags: 'confession absolution reconciliation penance',
  },
  {
    id: 'baptismal-renewal',
    title: 'Renewal of Baptismal Grace',
    latinTitle: 'Renovatio Promissionum Baptismi',
    category: 'Sacramental & Reconciliation',
    occasion: 'Sunday liturgy, Easter & Baptism anniversaries',
    english:
      'Heavenly Father, who reborn us of water and the Holy Spirit into the Body of Christ, deepen our baptismal promises today: to reject sin and all false allurements, and to live faithfully as sons and daughters of light in communion with your Church. Amen.',
    latin:
      'Deus Pater omnipotens, qui nos ex aqua et Spiritu Sancto regenerasti, renova in nobis gratiam Baptismi, ut abrenuntiantes malo in lumine Christi semper ambulemus. Amen.',
    note: 'Recalls the grace of Baptism, gateway to all the Sacraments.',
  },
  {
    id: 'confirmation-prayer',
    title: 'Prayer for the Grace of Confirmation',
    latinTitle: 'Oratio Pro Gratia Confirmationis',
    category: 'Sacramental & Reconciliation',
    occasion: 'Candidates & renewal of Confirmation seal',
    english:
      'Lord God, who sealed us with the gift of the Holy Spirit in Confirmation, stir up within us wisdom, courage, and filial reverence so we may bear joyful witness to Christ in our families, workplaces, and neighborhoods. Amen.',
    latin:
      'Domine Deus, qui signo Spiritus Sancti nos confirmasti, excita in nobis dona gratiae tuae, ut testes Christi fideles in mundo simus. Amen.',
    note: 'Invokes the strengthening seal of the Sacrament of Confirmation.',
  },
  {
    id: 'matrimony-prayer',
    title: 'Prayer for the Sacrament of Matrimony',
    latinTitle: 'Oratio Pro Matrimonio Christiano',
    category: 'Sacramental & Reconciliation',
    occasion: 'Weddings, anniversaries & married spouses',
    english:
      'Lord God, author of covenant love, bless husbands and wives united in Christian Matrimony. Deepen their patience, fidelity, and forgiveness; let their home reflect Christ’s self-giving love for His Church through seasons of joy and trial alike. Amen.',
    latin:
      'Domine Deus, qui foedus matrimonii benedixisti, custodi coniuges in fide, patientia et caritate, ut domus eorum sit Ecclesia domestica. Per Christum Dominum nostrum. Amen.',
    note: 'Prays for graces proper to the domestic church.',
  },
  {
    id: 'holy-orders-vocations',
    title: 'Prayer for Vocations & Sacred Orders',
    latinTitle: 'Oratio Pro Vocationibus Sacerdotalibus',
    category: 'Sacramental & Reconciliation',
    occasion: 'Thursdays, Ember Days & Ordinations',
    english:
      'Lord Jesus, Good Shepherd, raise up generous priests, deacons, and consecrated men and women rooted in prayer and humble service. Sustain all who already minister at your altar with purity of intention and tireless pastoral charity. Amen.',
    latin:
      'Domine Iesu, Pastor bone, mitte operarios in messem tuam; confirma sacerdotes et ministros altaris in sanctitate et caritate pastorali. Amen.',
    note: 'Intercedes for Holy Orders and consecrated vocations across the diocese.',
  },

  // ===================== 5. DAILY LIFE, WORK & PROVISION =====================
  {
    id: 'morning-offering',
    title: 'Daily Morning Offering',
    latinTitle: 'Oblatio Matutina',
    category: 'Daily Life & Work',
    occasion: 'Upon waking each morning',
    english:
      'O Jesus, through the Immaculate Heart of Mary, I offer you my prayers, works, joys, and sufferings of this day in union with the Holy Sacrifice of the Mass throughout the world. I offer them for all the intentions of your Sacred Heart, for the salvation of souls, reparation for sins, and the unity of Christians. Amen.',
    latin:
      'O Iesu, per Cor Immaculatum Mariae, offero tibi orationes, opera, gaudia et passiones huius diei, in unione cum sanctissimo Missae Sacrificio per orbem terrarum oblato, pro omnibus intentionibus Sacri Cordis tui. Amen.',
    note: 'Consecrates ordinary morning duties, joys, and crosses to Christ.',
  },
  {
    id: 'grace-meals',
    title: 'Grace Before & After Meals',
    latinTitle: 'Benedictio Mensae',
    category: 'Daily Life & Work',
    occasion: 'Before & after eating',
    english:
      'Before Meals: Bless us, O Lord, and these your gifts, which we are about to receive from your bounty, through Christ our Lord. Amen.\n\nAfter Meals: We give you thanks, almighty God, for all your benefits, who live and reign for ever and ever. Amen.',
    latin:
      'Ante Cibum: Benedic, Domine, nos et haec tua dona quae de tua largitate sumus sumpturi. Per Christum Dominum nostrum. Amen.\n\nPost Cibum: Agimus tibi gratias, omnipotens Deus, pro universis beneficiis tuis, qui vivis et regnas in saecula saeculorum. Amen.',
    note: 'Traditional Roman table blessing rooted in monastic hospitality.',
  },
  {
    id: 'prayer-for-work-provision',
    title: 'Prayer for Daily Work & Divine Provision',
    latinTitle: 'Oratio Pro Labore et Providentia',
    category: 'Daily Life & Work',
    occasion: 'Beginning work, seeking employment & stewardship',
    english:
      'Provident Father, by whose wisdom St. Joseph labored faithfully in Nazareth, bless the work of my hands and mind today. Grant diligence, honesty, fair sustenance for my household, open doors for those seeking steady employment, and generosity toward neighbors in need. Amen.',
    latin:
      'Pater providentissime, qui laborem humanum per Sanctum Ioseph sanctificasti, benedic operibus manuum nostrarum, da nobis panem quotidianum, et aperi ianuas laboris omnibus quaerentibus. Per Christum Dominum nostrum. Amen.',
    note: 'Unites human craftsmanship and trust in God’s providence.',
    tags: 'work provision job livelihood money stewardship joseph',
  },
  {
    id: 'prayer-before-study',
    title: 'Prayer Before Study or Important Decisions',
    latinTitle: 'Oratio Ante Studium',
    category: 'Daily Life & Work',
    occasion: 'Students, exams & discernment',
    english:
      'Creator of light and wisdom, clear my mind of distraction and fear as I begin my studies. Grant me sharp understanding, retentive memory, honest humility, and grace to use everything I learn for the glory of your Name and service to others. Amen.',
    latin:
      'Creator ineffabilis, qui fons es totius sapientiae, infunde radio claritatis tuae super tenebras intellectus mei, da mihi intelligendi acumen, retinendi capacitatem, et gratiam discendi ad gloriam tuam. Amen.',
    note: 'Inspired by St. Thomas Aquinas’s classic prayer for students.',
  },
  {
    id: 'night-prayer-nunc',
    title: 'Night Prayer & Canticle of Simeon',
    latinTitle: 'Nunc Dimittis (Completorium)',
    category: 'Daily Life & Work',
    occasion: 'Before sleep (Night Prayer / Compline)',
    english:
      'Into your hands, O Lord, I commend my spirit; you have redeemed me, O Lord, God of truth.\n\nProtect us, Lord, as we stay awake; watch over us as we sleep, that awake we may keep watch with Christ, and asleep, rest in his peace.\n\nNow, Master, you may let your servant go in peace, according to your word, for my eyes have seen your salvation, which you prepared in the sight of all the peoples: a light for revelation to the Gentiles, and glory for your people Israel.',
    latin:
      'In manus tuas, Domine, commendo spiritum meum; redemisti nos, Domine, Deus veritatis.\n\nSalva nos, Domine, vigilantes, custodi nos dormientes, ut vigilemus cum Christo et requiescamus in pace.\n\nNunc dimittis servum tuum, Domine, secundum verbum tuum in pace: quia viderunt oculi mei salutare tuum, quod parasti ante faciem omnium populorum, lumen ad revelationem gentium, et gloriam plebis tuae Israel.',
    note: 'Prayed nightly at Compline (Luke 2:29–32) before retiring to rest.',
  },

  // ===================== 6. FAMILY, COMMUNITY & WORLD (INCLUDING NIGERIA) =====================
  {
    id: 'family-consecration',
    title: 'Family Prayer to the Holy Family',
    latinTitle: 'Oratio Pro Familia Christiana',
    category: 'Family & Community',
    occasion: 'Family prayer around the home altar',
    english:
      'Lord Jesus, Mary, and Joseph, bless and shelter our household in mutual respect, joyful forgiveness, and steady prayer. Protect our elders, guide our children in wisdom, mend every strained bond, and make our home a place of peace and hospitality. Amen.',
    latin:
      'Iesu, Maria et Ioseph, sancta Familia Nazarethana, custodite domum nostram in pace, concordia, pietate et caritate fraterna. Amen.',
    note: 'Invokes the Holy Family of Nazareth as model and guardian of domestic life.',
    tags: 'family parents children home marriage',
  },
  {
    id: 'prayer-for-children-parents',
    title: 'Prayer for Children, Youth & Parents',
    latinTitle: 'Oratio Pro Liberis et Parentibus',
    category: 'Family & Community',
    occasion: 'Blessing children & honoring parents',
    english:
      'Loving Father, hold our children and young people safe beneath your watchful eye; guard their innocence, direct their friendships, and awaken noble purpose in their hearts. Strengthen parents and grandparents with patience, wisdom, and steadfast hope. Amen.',
    latin:
      'Pater caelestis, custodi filios et iuvenes nostros in fide et puritate; da parentibus patientiam, sapientiam et pacem in educandis liberis. Per Christum Dominum nostrum. Amen.',
    note: 'Daily household intercession across generations.',
    tags: 'family parents youth grandparents children',
  },
  {
    id: 'prayer-for-nigeria-distress',
    title: 'Prayer for Nigeria in Distress',
    latinTitle: 'Oratio Pro Patria Nigeria in Tribulatione',
    category: 'Family & Community',
    occasion: 'National intercession, peace & renewal in Nigeria',
    english:
      'All-powerful and merciful Father, we bring before you the nation of Nigeria in this time of trial, economic hardship, and insecurity. Look with compassion upon families grieving violence, displacement, and fear, and stretch out your strong hand to protect every innocent life.\n\nTouch the hearts of leaders, lawmakers, security forces, and citizens alike: root out corruption, greed, and ethnic or religious division, and implant in every breast integrity, justice, and reverence for the common good. Comfort the unemployed, strengthen farmers and workers, shelter the Church across every diocese, and—through the intercession of Our Lady, Queen of Nigeria—restore lasting peace, unity, and hope to our land. Through Christ our Lord. Amen.',
    latin:
      'Omnipotens et misericors Deus, respice propitius super terram Nigeriam in tempore tribulationis et angustiae. Libera populum tuum a violentia, timore, inopia et corruptione; da gubernantibus iustitiam et sapientiam, civibus concordiam et pacem, et per intercessionem Beatae Mariae Virginis, Reginae Nigeriae, restaura spem et prosperitatem in omni regione. Per Christum Dominum nostrum. Amen.',
    note: 'Intercessory prayer for peace, justice, protection, and renewal across Nigeria.',
    tags: 'nigeria distress africa country nation community peace justice',
  },
  {
    id: 'prayer-for-world-peace',
    title: 'Prayer for Peace in the World & Community',
    latinTitle: 'Da Pacem, Domine',
    category: 'Family & Community',
    occasion: 'War-torn regions, community harmony & justice',
    english:
      'Grant peace, O Lord, in our days, for there is none other who fights for us except you, our God. Beat swords into plowshares, rescue refugees and the oppressed, heal hostility among neighbors, and establish your kingdom of truth, justice, and reconciliation across every nation. Amen.',
    latin:
      'Da pacem, Domine, in diebus nostris, quia non est alius qui pugnet pro nobis, nisi tu, Deus noster. Fiat pax in virtute tua et abundantia in turribus tuis. Amen.',
    note: 'Ancient Roman antiphon and collect for civil and international peace.',
    tags: 'world community peace war nations justice',
  },
  {
    id: 'prayer-for-church-leaders',
    title: 'Prayer for the Universal Church & Pope',
    latinTitle: 'Oremus Pro Pontifice et Ecclesia',
    category: 'Family & Community',
    occasion: 'Parish unity & Church intentions',
    english:
      'Let us pray for our Holy Father the Pope, our Bishop, and all clergy and faithful: may the Lord preserve them, give them life and wisdom, protect your Church from division, and make our local parish a courageous beacon of mercy to the poor. Amen.',
    latin:
      'Oremus pro Pontifice nostro: Dominus conservet eum, et vivificet eum, et beatum faciat eum in terra, et non tradat eum in animam inimicorum eius. Tu es Petrus, et super hanc petram aedificabo Ecclesiam meam. Amen.',
    note: 'Traditional Roman invocation for the unity of the Catholic Church.',
  },

  // ===================== 7. SAINTS & ANGELS =====================
  {
    id: 'st-michael',
    title: 'Prayer to St. Michael the Archangel',
    latinTitle: 'Sancte Michael Archangele',
    category: 'Saints & Angels',
    occasion: 'Spiritual protection & after Mass',
    english:
      'Saint Michael the Archangel, defend us in battle. Be our protection against the wickedness and snares of the devil. May God rebuke him, we humbly pray; and do thou, O Prince of the heavenly host, by the power of God, cast into hell Satan and all the evil spirits who prowl about the world seeking the ruin of souls. Amen.',
    latin:
      'Sancte Michael Archangele, defende nos in proelio, contra nequitiam et insidias diaboli esto praesidium. Imperet illi Deus, supplices deprecamur: tuque, Princeps militiae caelestis, Satanam aliosque spiritus malignos, qui ad perditionem animarum pervagantur in mundo, divina virtute, in infernum detrude. Amen.',
    note: 'Composed in 1884 for the spiritual defense of the Church.',
  },
  {
    id: 'guardian-angel',
    title: 'Prayer to One’s Guardian Angel',
    latinTitle: 'Angele Dei',
    category: 'Saints & Angels',
    occasion: 'Morning, travel & night',
    english:
      'Angel of God, my guardian dear, to whom God’s love commits me here, ever this day be at my side, to light and guard, to rule and guide. Amen.',
    latin:
      'Angele Dei, qui custos es mei, me tibi commissum pietate superna, hodie illumina, custodi, rege et guberna. Amen.',
    note: 'Acknowledges the daily care of God’s appointed guardian angel.',
  },
  {
    id: 'prayer-to-st-joseph',
    title: 'Prayer to Saint Joseph (Ad Te Beate Ioseph)',
    latinTitle: 'Ad Te, Beate Ioseph',
    category: 'Saints & Angels',
    occasion: 'Wednesdays, March 19 & October Rosary close',
    english:
      'To you, O blessed Joseph, we have recourse in our affliction, and having implored the help of your most holy Spouse, we now with hearts filled with confidence earnestly beg you also to take us under your protection. Protect with fatherly love the chosen inheritance Jesus Christ purchased by His Blood, and shield our families in every danger. Amen.',
    latin:
      'Ad te, beate Ioseph, in tribulatione nostra confugimus, atque, implorato Sponsae tuae sanctissimae auxilio, patrocinium quoque tuum fidenter exposcimus. Tuere, O Custos providentissime divinae Familiae, Iesu Christi subolem electam. Amen.',
    note: 'Traditional prayer of Pope Leo XIII recommended after the Rosary.',
  },
  {
    id: 'st-francis-peace',
    title: 'Prayer of St. Francis for Peace',
    latinTitle: 'Oratio Pacis Sancti Francisci',
    category: 'Saints & Angels',
    occasion: 'Reconciliation, patience & service',
    english:
      'Lord, make me an instrument of your peace: where there is hatred, let me sow love; where there is injury, pardon; where there is doubt, faith; where there is despair, hope; where there is darkness, light; where there is sadness, joy. Grant that I may not so much seek to be consoled as to console, to be understood as to understand, to be loved as to love. For it is in giving that we receive, it is in pardoning that we are pardoned, and it is in dying that we are born to eternal life. Amen.',
    latin:
      'Domine, fac me instrumentum pacis tuae: ubi est odium, afferam amorem; ubi iniuria, veniam; ubi dubium, fidem; ubi desperatio, spem; ubi tenebrae, lucem; ubi tristitia, gaudium. Da ut non tam quaeram consolari quam consolari, intelligi quam intelligere, diligi quam diligere. Amen.',
    note: 'Beloved Franciscan meditation on selfless charity and peacemaking.',
  },
  {
    id: 'st-teresa-bookmark',
    title: 'Saint Teresa of Avila’s Bookmark',
    latinTitle: 'Nihil Te Turbet (Nada Te Turbe)',
    category: 'Saints & Angels',
    occasion: 'Anxiety, interior stillness & trust',
    english:
      'Let nothing disturb you, let nothing frighten you; all things are passing away; God never changes. Patience obtains all things; whoever has God lacks nothing; God alone suffices.',
    latin:
      'Nihil te turbet, nihil te terreat; omnia transeunt, Deus non mutatur. Patientia omnia obtinet; qui Deum habet nihil ei deest: solus Deus sufficit.',
    note: 'Lines found in St. Teresa of Avila’s breviary after her death.',
  },
  {
    id: 'litany-saints-short',
    title: 'Invocation of the Communion of Saints',
    latinTitle: 'Litaniae Sanctorum (Brevis)',
    category: 'Saints & Angels',
    occasion: 'Easter Vigil, solemn intercession & All Saints',
    english:
      'Holy Mary, Mother of God, pray for us.\nSaint Michael, Saint Gabriel, and Saint Raphael, pray for us.\nSaint John the Baptist and Saint Joseph, pray for us.\nSaints Peter and Paul, Andrew, James, and John, pray for us.\nSaint Mary Magdalene and Saint Stephen, pray for us.\nSaint Augustine, Saint Ambrose, and Saint Thomas Aquinas, pray for us.\nSaint Francis of Assisi, Saint Dominic, and Saint Teresa of Avila, pray for us.\nAll holy men and women, Saints of God, intercede for us before the Lord.',
    latin:
      'Sancta Maria, Mater Dei, ora pro nobis.\nSancti Michael, Gabriel et Raphael, orate pro nobis.\nSancte Ioannes Baptista et Sancte Ioseph, orate pro nobis.\nSancti Petre et Paule, Andrea, Iacobe et Ioannes, orate pro nobis.\nSancta Maria Magdalena et Sancte Stephane, orate pro nobis.\nSancti Augustine, Ambrosi et Thoma Aquinatis, orate pro nobis.\nSancti Francisce, Dominice et Teresia, orate pro nobis.\nOmnes Sancti et Sanctae Dei, intercedite pro nobis.',
    note: 'Calls upon the cloud of witnesses united with us in Christ.',
  },

  // ===================== 8. HOLY SPIRIT & WORD / SCRIPTURE PRAYERS =====================
  {
    id: 'come-holy-spirit',
    title: 'Come, Holy Spirit',
    latinTitle: 'Veni, Sancte Spiritus',
    category: 'Holy Spirit & Scripture',
    occasion: 'Before prayer, study, discernment & Pentecost',
    english:
      'Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love. Send forth your Spirit and they shall be created, and you shall renew the face of the earth.\n\nO God, who by the light of the Holy Spirit instructed the hearts of the faithful, grant that by the same Holy Spirit we may be truly wise and ever enjoy his consolations. Through Christ our Lord. Amen.',
    latin:
      'Veni, Sancte Spiritus, reple tuorum corda fidelium, et tui amoris in eis ignem accende.\nV. Emitte Spiritum tuum et creabuntur.\nR. Et renovabis faciem terrae.\n\nOremus: Deus, qui corda fidelium Sancti Spiritus illustratione docuisti, da nobis in eodem Spiritu recta sapere, et de eius semper consolatione gaudere. Per Christum Dominum nostrum. Amen.',
    note: 'The Church’s classic invocation of the Seven Gifts of the Spirit.',
  },
  {
    id: 'veni-creator-spiritus',
    title: 'Veni Creator Spiritus (Creator Spirit Hymn)',
    latinTitle: 'Veni, Creator Spiritus',
    category: 'Holy Spirit & Scripture',
    occasion: 'Pentecost, Ordinations & major undertakings',
    english:
      'Come, Holy Spirit, Creator blest, and in our souls take up thy rest; come with thy grace and heavenly aid to fill the hearts which thou hast made.\n\nO Comforter, to thee we cry, O heavenly gift of God most high, O fount of life and fire of love, and sweet anointing from above.',
    latin:
      'Veni, Creator Spiritus, mentes tuorum visita, imple superna gratia, quae tu creasti pectora.\n\nQui diceris Paraclitus, altissimi donum Dei, fons vivus, ignis, caritas, et spiritalis unctio.',
    note: 'Ninth-century Latin hymn attributed to Rabanus Maurus.',
  },
  {
    id: 'seven-gifts-spirit',
    title: 'Prayer for the Seven Gifts of the Holy Spirit',
    latinTitle: 'Oratio Pro Septem Donis Spiritus Sancti',
    category: 'Holy Spirit & Scripture',
    occasion: 'Daily sanctification & Pentecost Novena',
    english:
      'Lord Jesus Christ, pour out upon us the sevenfold Spirit of Isaiah 11: Wisdom to prize heaven above earth, Understanding to grasp your saving mysteries, Counsel to choose what is right, Fortitude to endure trials, Knowledge to read creation truthfully, Piety to love God as Father, and Holy Fear to reverence your majesty. Amen.',
    latin:
      'Domine Iesu Christe, effunde super nos septiformem Spiritum tuum: sapientiam, intellectum, consilium, fortitudinem, scientiam, pietatem et timorem Domini, ut in omni opere tibi placeamus. Amen.',
    note: 'Based on the messianic gifts foretold in Isaiah 11:2–3.',
  },
  {
    id: 'lectio-divina-prayer',
    title: 'Word Prayer Before Reading Sacred Scripture',
    latinTitle: 'Oratio Ante Lectionem Sacrae Scripturae',
    category: 'Holy Spirit & Scripture',
    occasion: 'Lectio Divina & daily Bible meditation',
    english:
      'Speak, Lord, for your servant is listening. Open my eyes that I may behold the wonders of your Word, warm my heart as you did for the disciples on the road to Emmaus, and plant your Scripture deeply within me so my life bears quiet fruit in charity. Amen.',
    latin:
      'Loquere, Domine, quia audit servus tuus. Aperi oculos meos, et considerabo mirabilia de lege tua; accende cor meum Verbo tuo, sicut in via Emmaus discipulis fecisti. Amen.',
    note: 'Scriptural prayer drawing on 1 Samuel 3:10, Psalm 119:18, and Luke 24:32.',
    tags: 'scripture word bible lectio divina',
  },
  {
    id: 'psalm-23-prayer',
    title: 'Word Prayer of the Good Shepherd (Psalm 23)',
    latinTitle: 'Dominus Regit Me (Psalmus 22/23)',
    category: 'Holy Spirit & Scripture',
    occasion: 'Trust, rest & comfort in dark valleys',
    english:
      'The Lord is my shepherd; there is nothing I shall want. In verdant pastures he gives me repose; beside restful waters he leads me; he refreshes my soul. Even though I walk in the dark valley I fear no evil; for you are at my side with your rod and your staff that give me courage. Surely goodness and kindness follow me all the days of my life, and I shall dwell in the house of the Lord for years to come.',
    latin:
      'Dominus regit me, et nihil mihi deerit: in loco pascuae ibi me collocavit. Super aquam refectionis educavit me; animam meam convertit. Nam et si ambulavero in medio umbrae mortis, non timebo mala, quoniam tu mecum es: virga tua et baculus tuus, ipsa me consolata sunt. Et misericordia tua subsequetur me omnibus diebus vitae meae, ut inhabitem in domo Domini in longitudinem dierum.',
    note: 'Scriptural prayer of trust prayed across Eucharist, comfort, and funerals.',
    tags: 'scripture word psalm shepherd comfort',
  },
  {
    id: 'psalm-91-protection',
    title: 'Word Prayer of Refuge (Psalm 91)',
    latinTitle: 'Qui Habitat in Adiutorio Altissimi',
    category: 'Holy Spirit & Scripture',
    occasion: 'Protection, fear & Compline Sundays',
    english:
      'You who dwell in the shelter of the Most High, who abide in the shadow of the Almighty, say to the Lord: "My refuge and my fortress, my God, in whom I trust." Under his wings you shall find refuge; his faithfulness is a buckler and a shield. You shall not fear the terror of the night nor the arrow that flies by day, for to his angels he has given command about you, that they guard you in all your ways.',
    latin:
      'Qui habitat in adiutorio Altissimi, in protectione Dei caeli commorabitur. Dicet Domino: Susceptor meus es tu, et refugium meum, Deus meus, sperabo in eum. Sub pennis eius sperabis; scuto circumdabit te veritas eius: non timebis a timore nocturno, quia Angelis suis mandavit de te, ut custodiant te in omnibus viis tuis.',
    note: 'Ancient Scripture prayer of divine shelter prayed during Night Prayer.',
    tags: 'scripture word psalm protection night',
  },

  // ===================== 9. HEALING, HOPE, LIFE & LOSS =====================
  {
    id: 'healing-and-hope',
    title: 'Prayer for Healing & Unshakable Hope',
    latinTitle: 'Oratio Pro Sanatione et Spe',
    category: 'Healing, Life & Loss',
    occasion: 'Illness, anxiety, recovery & caregivers',
    english:
      'Lord Jesus, Divine Physician of body and soul, lay your compassionate hand upon all who carry chronic pain, sickness, weariness, or hidden anxiety today. Breathe courage into discouraged hearts, guide doctors and caregivers with gentle wisdom, and anchor our hope in the dawn of your healing grace. Amen.',
    latin:
      'Domine Iesu, Medice caelestis animarum et corporum, impone manum misericordiae tuae super infirmos et afflictos; da medicis sapientiam, patientibus fortitudinem, et cunctis spem firmam in resurrectione tua. Amen.',
    note: 'Prays for bodily restoration, emotional calm, and medical caregivers.',
    tags: 'healing hope sick illness doctors recovery',
  },
  {
    id: 'sanctity-of-life',
    title: 'Prayer for the Protection of Every Human Life',
    latinTitle: 'Oratio Pro Tutela Vitae Humanae',
    category: 'Healing, Life & Loss',
    occasion: 'Expectant mothers, unborn children & human dignity',
    english:
      'Creator God, who knit every child in the womb and cherish every person from first breath to natural twilight, guard the unborn, uphold expectant mothers in peace and practical support, honor the aged and disabled, and teach our society deep reverence for the sacred gift of human life. Amen.',
    latin:
      'Deus Creator et Dominus vitae, custodi parvulos in utero matrum, confirma parentes in amore, et doce nos omnem vitam humanam a conceptione usque ad naturalem finem venerari. Amen.',
    note: 'Intercession for mothers, unborn children, elders, and vulnerable neighbors.',
    tags: 'life unborn mothers elderly dignity',
  },
  {
    id: 'eternal-rest',
    title: 'Prayer for the Faithful Departed',
    latinTitle: 'Requiem Aeternam',
    category: 'Healing, Life & Loss',
    occasion: 'Remembering loved ones, All Souls & graveside',
    english:
      'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them. May their souls and the souls of all the faithful departed, through the mercy of God, rest in peace. Amen.',
    latin:
      'Requiem aeternam dona eis, Domine, et lux perpetua luceat eis. Fidelium animae per misericordiam Dei requiescant in pace. Amen.',
    note: 'Prayed throughout November, at daily Mass, and whenever remembering the deceased.',
    tags: 'loss death departed souls purgatory bereavement',
  },
  {
    id: 'de-profundis-loss',
    title: 'Out of the Depths (Prayer in Loss & Grief)',
    latinTitle: 'De Profundis (Psalmus 129/130)',
    category: 'Healing, Life & Loss',
    occasion: 'Grief, bereavement & intercession for the dead',
    english:
      'Out of the depths I cry to you, O Lord; Lord, hear my voice! Let your ears be attentive to my voice in supplication: if you, O Lord, mark iniquities, Lord, who can stand? But with you is forgiveness, that you may be revered. I trust in the Lord; my soul trusts in his word. More than sentinels wait for the dawn, let Israel wait for the Lord, for with the Lord is kindness and with him is plenteous redemption. Amen.',
    latin:
      'De profundis clamavi ad te, Domine; Domine, exaudi vocem meam. Fiant aures tuae intendentes in vocem deprecationis meae. Si iniquitates observaveris, Domine, Domine, quis sustinebit? Quia apud te propitiatio est, et propter legem tuam sustinui te, Domine. Sustinuit anima mea in verbo eius; speravit anima mea in Domino, quia apud Dominum misericordia, et copiosa apud eum redemptio. Amen.',
    note: 'Psalm 130, prayed beside the grieving and for those who have gone before us.',
    tags: 'loss grief bereavement funeral psalm 130',
  },
  {
    id: 'happy-death',
    title: 'Prayer for Grace at the Hour of Death',
    latinTitle: 'Oratio Pro Bona Morte',
    category: 'Healing, Life & Loss',
    occasion: 'Preparedness, elderly & dying loved ones',
    english:
      'Lord Jesus, who died upon the Cross between Mary and John, grant us in our final hour a serene faith, honest contrition, the comfort of the Last Sacraments, and a peaceful passage into your Father’s house. Saint Joseph, patron of a happy death, pray for us. Amen.',
    latin:
      'Domine Iesu, qui in cruce pro nobis mortuus es, da nobis in hora mortis nostrae fidem vivam, paenitentiam veram, sacramentorum solatium, et transitum pacificum ad domum Patris. Sancte Ioseph, ora pro nobis. Amen.',
    note: 'Traditional preparation trusting in Christ’s mercy and St. Joseph’s patronage.',
  },

  // ===================== 10. COMMANDMENTS, PRECEPTS & TRADITIONAL =====================
  {
    id: 'ten-commandments',
    title: 'The Ten Commandments (Decalogue)',
    latinTitle: 'Decalogus (Mandata Dei)',
    category: 'Commandments & Traditional',
    occasion: 'Catechesis & Examination of Conscience before Confession',
    english:
      '1. I am the Lord your God: you shall not have strange gods before me.\n2. You shall not take the name of the Lord your God in vain.\n3. Remember to keep holy the Lord’s Day.\n4. Honor your father and your mother.\n5. You shall not kill.\n6. You shall not commit adultery.\n7. You shall not steal.\n8. You shall not bear false witness against your neighbor.\n9. You shall not covet your neighbor’s wife.\n10. You shall not covet your neighbor’s goods.',
    latin:
      '1. Ego sum Dominus Deus tuus: non habebis deos alienos coram me.\n2. Non assumes nomen Domini Dei tui in vanum.\n3. Memento ut diem sanctum Domini sanctifices.\n4. Honora patrem tuum et matrem tuam.\n5. Non occides.\n6. Non moechaberis.\n7. Non furtum facies.\n8. Non loqueris contra proximum tuum falsum testimonium.\n9. Non concupisces uxorem proximi tui.\n10. Non concupisces rem proximi tui.',
    note: 'Traditional catechetical summary of the Moral Law revealed in Exodus 20 and Deuteronomy 5.',
    tags: 'commandments decalogue confession examination moral law',
  },
  {
    id: 'commandments-of-the-church',
    title: 'The Commandments (Precepts) of the Church',
    latinTitle: 'Praecepta Ecclesiae',
    category: 'Commandments & Traditional',
    occasion: 'Catholic Christian life & sacramental fidelity',
    english:
      '1. You shall attend Mass on Sundays and on Holy Days of Obligation and rest from servile labor.\n2. You shall confess your sins at least once a year.\n3. You shall receive the Sacrament of the Eucharist at least during the Easter season.\n4. You shall observe the days of fasting and abstinence established by the Church.\n5. You shall help to provide for the needs of the Church (each according to ability).\n6. (Traditional 6th Precept) You shall observe the Church’s laws concerning Marriage.',
    latin:
      '1. Diebus dominicis et festis de praecepto Missam audire et ab operibus servilibus abstinere.\n2. Peccata sua saltem semel in anno confiteri.\n3. Sanctissimam Eucharistiam saltem in tempore paschali recipere.\n4. Ieiunia et abstinentiam ab Ecclesia statuta servare.\n5. Pro viribus necessitatibus Ecclesiae subvenire.\n6. Leges Ecclesiae de Matrimonio observare.',
    note: 'Indispensable minimum duties anchoring a Catholic’s sacramental life (CCC 2041–2043).',
    tags: 'commandment church precepts sunday mass confession easter duty',
  },
  {
    id: 'te-deum',
    title: 'Te Deum (Great Hymn of Thanksgiving)',
    latinTitle: 'Te Deum Laudamus',
    category: 'Commandments & Traditional',
    occasion: 'Solemn thanksgivings, New Year’s Eve & major feasts',
    english:
      'You are God: we praise you; you are the Lord: we acclaim you; you are the eternal Father: all creation worships you. To you all angels, all the powers of heaven, cherubim and seraphim, sing in endless praise: Holy, holy, holy Lord, God of power and might, heaven and earth are full of your glory. The glorious company of apostles praise you. The noble fellowship of prophets praise you. The white-robed army of martyrs praise you. Throughout the world the holy Church acclaims you: Father, of majesty unbounded, your true and only Son, worthy of all worship, and the Holy Spirit, advocate and guide.',
    latin:
      'Te Deum laudamus: te Dominum confitemur. Te aeternum Patrem omnis terra veneratur. Tibi omnes Angeli, tibi caeli et universae potestates, tibi Cherubim et Seraphim incessabili voce proclamant: Sanctus, Sanctus, Sanctus Dominus Deus Sabaoth. Pleni sunt caeli et terra maiestatis gloriae tuae. Te gloriosus Apostolorum chorus, te Prophetarum laudabilis numerus, te Martyrum candidatus laudat exercitus. Te per orbem terrarum sancta confitetur Ecclesia, Patrem immensae maiestatis, venerandum tuum verum et unicum Filium, Sanctum quoque Paraclitum Spiritum.',
    note: 'Fourth-century liturgical hymn sung at Office of Readings on Sundays and solemn thanksgivings.',
  },
  {
    id: 'works-of-mercy',
    title: 'The Corporal & Spiritual Works of Mercy',
    latinTitle: 'Opera Misericordiae',
    category: 'Commandments & Traditional',
    occasion: 'Active Christian charity & Lenten examination',
    english:
      'Corporal Works of Mercy:\nFeed the hungry · Give drink to the thirsty · Clothe the naked · Shelter the homeless · Visit the sick · Visit the imprisoned · Bury the dead.\n\nSpiritual Works of Mercy:\nInstruct the ignorant · Counsel the doubtful · Admonish sinners · Bear wrongs patiently · Forgive offenses willingly · Comfort the afflicted · Pray for the living and the dead.',
    latin:
      'Opera Misericordiae Corporalia:\nEsurientes cibare · Sitientes potare · Nudos vestire · Peregrinos colligere · Infirmos visitare · Captivos redimere · Mortuos sepelire.\n\nOpera Misericordiae Spiritualia:\nIgnorantes docere · Dubitantibus consulere · Peccantes corripere · Iniurias patienter ferre · Offensas libenter remittere · Afflictos consolari · Pro vivis et defunctis orare.',
    note: 'Traditional fourteen works summarizing Matthew 25 and Christian fraternal charity.',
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

export const CATHOLIC_SAINTS: SaintProfile[] = SAINTS_CATALOG.map((saint) => ({
  id: saint.id,
  name: saint.name,
  title: saint.title,
  feastDate: saint.feastDate,
  feastMonthDay: saint.feastMonthDay,
  era: saint.era,
  patronage: saint.patronage,
  biography: saint.biography,
  shortPrayer: saint.shortPrayer,
}));
