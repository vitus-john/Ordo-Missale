import { LiturgicalDay } from './liturgicalCalendar';

export type FeastIconType =
  | 'saltire'
  | 'marian'
  | 'martyr_palm'
  | 'chi_rho'
  | 'chalice'
  | 'advent_crown'
  | 'dove'
  | 'keys_sword'
  | 'cross'
  | 'lily';

export interface FeastBiography {
  title: string;
  subtitle: string;
  eraOrContext: string;
  iconType: FeastIconType;
  iconCaption: string;
  patronageOrTheme: string;
  biography: string;
  liturgicalNote: string;
}

const EXACT_TITLE_MATCHES: Array<{
  match: string;
  data: Omit<FeastBiography, 'title'>;
}> = [
  {
    match: 'Saint Andrew',
    data: {
      subtitle: 'First-Called Apostle & Martyr of Patras',
      eraOrContext: '1st Century · Bethsaida & Achaia',
      iconType: 'saltire',
      iconCaption: 'Crux Decussata (Saltire Cross) & Fisherman’s Net',
      patronageOrTheme: 'Scotland, Greece, Fishermen & Christian Unity',
      biography:
        'A Galilean fisherman from Bethsaida and brother of Simon Peter, Andrew first followed St. John the Baptist before recognizing Jesus as the Lamb of God and bringing Peter directly to Christ. Ancient Christian tradition recounts that Andrew preached across Asia Minor and Greece before enduring martyrdom upon a diagonal X-shaped cross at Patras.',
      liturgicalNote:
        'His feast on November 30 anchors the opening of the Church’s Advent season.',
    },
  },
  {
    match: 'Immaculate Conception',
    data: {
      subtitle: 'Patronal Solemnity of the Blessed Virgin Mary',
      eraOrContext: 'Dogma Defined 1854 · Patroness of the United States',
      iconType: 'marian',
      iconCaption: 'Crowned Marian Monogram & Twelve Stars',
      patronageOrTheme: 'Purity of Heart & Grace from Conception',
      biography:
        'Solemnly celebrated on December 8, this feast honors the Church’s teaching that Mary was preserved free from original sin from the very first instant of her conception by the foreseen saving merits of Jesus Christ, preparing her to become the Ark of the New Covenant.',
      liturgicalNote:
        'Celebrated with white and gold vestments even within the penitential season of Advent.',
    },
  },
  {
    match: 'Guadalupe',
    data: {
      subtitle: 'Empress of the Americas · Tepeyac Apparitions',
      eraOrContext: 'December 1531 · Mexico City',
      iconType: 'marian',
      iconCaption: 'Tilma Starry Mantle & Castilian Roses',
      patronageOrTheme: 'The Americas, Indigenous Peoples & Unborn Life',
      biography:
        'Appearing on Tepeyac Hill to St. Juan Diego in December 1531, the Virgin Mary spoke tenderly in Nahuatl and left her miraculous image imprinted upon his cactus-fiber tilma amid out-of-season Castilian roses, sparking peaceful evangelization across the Americas.',
      liturgicalNote:
        'A joyful Marian Feast celebrated across parishes throughout the Western Hemisphere.',
    },
  },
  {
    match: 'Saint Lucy',
    data: {
      subtitle: 'Virgin & Martyr of Syracuse',
      eraOrContext: 'c. 283–304 · Sicily',
      iconType: 'martyr_palm',
      iconCaption: 'Martyr’s Palm & Lamp of Unwavering Light',
      patronageOrTheme: 'Vision, Light in Winter & Fidelity',
      biography:
        'Named in the Roman Canon (Eucharistic Prayer I), Lucy gave away her family wealth to feed the impoverished Christians of Syracuse and refused to renounce Christ during the persecution of Diocletian. Her name means "light," resonating deeply during mid-December Advent.',
      liturgicalNote:
        'When December 13 falls on a Sunday in Advent (as on Gaudete Sunday 2026), Sunday precedence applies while her memorial is remembered in devotion.',
    },
  },
  {
    match: 'Francis Xavier',
    data: {
      subtitle: 'Jesuit Priest & Apostle of the Indies and Japan',
      eraOrContext: '1506–1552 · Navarre to East Asia',
      iconType: 'cross',
      iconCaption: 'Missionary Cross & Eastern Horizon Flame',
      patronageOrTheme: 'Foreign Missions & Evangelization',
      biography:
        'Co-founder of the Society of Jesus alongside St. Ignatius of Loyola, Francis Xavier sailed to Goa, Malacca, the Spice Islands, and Kagoshima in Japan, baptizing tens of thousands and enduring relentless hardship before dying on Shangchuan Island within sight of mainland China.',
      liturgicalNote:
        'Co-patron of all Catholic foreign missions alongside St. Thérèse of Lisieux.',
    },
  },
  {
    match: 'Saint Ambrose',
    data: {
      subtitle: 'Bishop of Milan & Doctor of the Church',
      eraOrContext: 'c. 340–397 · Northern Italy',
      iconType: 'chalice',
      iconCaption: 'Episcopal Crozier & Ambrosian Beehive Emblem',
      patronageOrTheme: 'Sacred Hymnody, Preaching & Courage',
      biography:
        'Serving as Roman governor in Milan before being unanimously acclaimed bishop while still a catechumen, Ambrose mastered theology, defended Church independence against imperial interference, introduced antiphonal hymn singing, and helped guide St. Augustine to baptism.',
      liturgicalNote:
        'Remembered as one of the four great Latin Doctors of the Western Church.',
    },
  },
  {
    match: 'John of the Cross',
    data: {
      subtitle: 'Carmelite Priest, Mystic & Doctor of the Church',
      eraOrContext: '1542–1591 · Spain',
      iconType: 'cross',
      iconCaption: 'Carmelite Cross of Mount Carmel',
      patronageOrTheme: 'Contemplative Prayer & Spiritual Purification',
      biography:
        'Collaborating with St. Teresa of Avila to renew the Carmelite friars, John endured nine months of dark imprisonment where he composed luminous mystical poetry later expanded into Ascent of Mount Carmel and Dark Night of the Soul.',
      liturgicalNote:
        'Honored as the Mystical Doctor of quiet union with God.',
    },
  },
  {
    match: 'Saint Stephen',
    data: {
      subtitle: 'Deacon & Protomartyr of the Church',
      eraOrContext: 'c. 34 AD · Jerusalem',
      iconType: 'martyr_palm',
      iconCaption: 'Red Martyr’s Palm & Crown of Glory',
      patronageOrTheme: 'Deacons, Forgiveness & Steadfast Witness',
      biography:
        'Chosen as the first among the seven deacons to serve Jerusalem’s widows and proclaim the Gospel, Stephen saw the heavens opened and echoed Christ’s own prayer of forgiveness—"Lord, do not hold this sin against them"—while being stoned outside the city gate.',
      liturgicalNote:
        'Placed immediately on December 26 beside Christ’s Nativity to show how witness flows from the Incarnation.',
    },
  },
  {
    match: 'Saint John, Apostle',
    data: {
      subtitle: 'The Beloved Disciple & Evangelist',
      eraOrContext: '1st Century · Galilee & Ephesus',
      iconType: 'chalice',
      iconCaption: 'Evangelist Eagle & Chalice of the Word',
      patronageOrTheme: 'Theology, Friendship & Contemplation',
      biography:
        'Brother of James and son of Zebedee, John leaned upon Jesus’ breast at the Last Supper, stood faithfully beneath the Cross to receive Mary as his mother, and later shepherded the churches of Asia Minor while writing the Fourth Gospel.',
      liturgicalNote:
        'Celebrated in white vestments within the Octave of Christmas.',
    },
  },
  {
    match: 'Nativity of the Lord',
    data: {
      subtitle: 'Solemnity of Christmas · Incarnation of the Word',
      eraOrContext: 'Bethlehem of Judea',
      iconType: 'chi_rho',
      iconCaption: 'Christogram (Chi-Rho) & Star of Bethlehem',
      patronageOrTheme: 'The Word Made Flesh · Emmanuel, God With Us',
      biography:
        'The Church rejoices in the eternal Son of God taking human flesh from the Virgin Mary in Bethlehem’s stillness, uniting heaven and earth and inviting shepherds, sages, and every nation into His peace.',
      liturgicalNote:
        'Celebrated with four distinct Mass formularies (Vigil, Midnight, Dawn, and Day).',
    },
  },
  {
    match: 'Saint Joseph',
    data: {
      subtitle: 'Spouse of the Blessed Virgin Mary',
      eraOrContext: '1st Century · Nazareth',
      iconType: 'lily',
      iconCaption: 'Flowering Lily Staff & Carpenter’s Square',
      patronageOrTheme: 'Universal Church, Fathers, Workers & Families',
      biography:
        'Scripture honors Joseph as a just and faithful protector who obeyed God’s angelic guidance without hesitation, guarded the Holy Family through exile in Egypt, and taught Jesus the quiet craft of carpentry in Nazareth.',
      liturgicalNote:
        'Celebrated with white vestments and the Gloria even during Lent.',
    },
  },
  {
    match: 'Peter and Paul',
    data: {
      subtitle: 'Pillars & Apostles of the Church in Rome',
      eraOrContext: '1st Century · Rome',
      iconType: 'keys_sword',
      iconCaption: 'Keys of the Kingdom & Sword of the Word',
      patronageOrTheme: 'Apostolic Unity, Preaching & Fidelity',
      biography:
        'Simon Peter—the Galilean fisherman entrusted with the keys of the Kingdom—and Paul of Tarsus—the tireless Apostle to the Gentiles—both crowned their ministry with martyrdom in Rome under Emperor Nero.',
      liturgicalNote:
        'Red vestments honor their shared apostolic blood and unity.',
    },
  },
  {
    match: 'Christ, King of the Universe',
    data: {
      subtitle: 'Thirty-Fourth & Final Sunday of Ordinary Time',
      eraOrContext: 'End of the Liturgical Year',
      iconType: 'chi_rho',
      iconCaption: 'Crowned Chi-Rho Alpha & Omega Seal',
      patronageOrTheme: 'Sovereignty of Truth, Mercy & Peace',
      biography:
        'Instituted by Pope Pius XI in 1925, this Solemnity proclaims that Christ’s kingship rests not upon earthly coercion, but upon selfless sacrifice, truth, justice, and reconciliation across all creation.',
      liturgicalNote:
        'Immediately precedes the First Sunday of Advent, closing Cycle A/B/C.',
    },
  },
];

export function getFeastBiographyForDay(day: LiturgicalDay): FeastBiography {
  for (const entry of EXACT_TITLE_MATCHES) {
    if (day.title.includes(entry.match)) {
      return {
        title: day.title,
        ...entry.data,
      };
    }
  }

  if (day.season === 'Advent') {
    return {
      title: day.title,
      subtitle: `${day.rank} · Season of Advent`,
      eraOrContext: `${day.weekLabel} · ${day.cycleLabel}`,
      iconType: 'advent_crown',
      iconCaption: 'Advent Wreath & Watchful Vigil Flame',
      patronageOrTheme: 'Watchful Hope, Preparation & The Coming of Christ',
      biography:
        'Advent opens the Church’s liturgical year in twofold expectation: remembering Christ’s humble first coming in Bethlehem while preparing every heart for His promised return in glory. Violet vestments invite quiet vigilance and renewal.',
      liturgicalNote: day.sacristyNote,
    };
  }

  if (day.season === 'Lent' || day.season === 'Holy Week') {
    return {
      title: day.title,
      subtitle: `${day.rank} · ${day.season}`,
      eraOrContext: `${day.weekLabel} · ${day.cycleLabel}`,
      iconType: 'cross',
      iconCaption: 'Penitential Cross of Prayer, Fasting & Almsgiving',
      patronageOrTheme: 'Repentance, Charity & Journey to Easter',
      biography:
        'Rooted in Christ’s forty days in the wilderness and the ancient preparation of catechumens for Easter Baptism, this day calls the Church to prayer, fasting, and generous works of mercy.',
      liturgicalNote: day.sacristyNote,
    };
  }

  if (day.season === 'Easter' || day.season === 'Christmas') {
    return {
      title: day.title,
      subtitle: `${day.rank} · ${day.season} Season`,
      eraOrContext: `${day.weekLabel} · ${day.cycleLabel}`,
      iconType: 'dove',
      iconCaption: 'Radiant Light & Peace of the Risen Lord',
      patronageOrTheme: 'Joyful Thanksgiving & New Life in Grace',
      biography:
        'Throughout this festal season, the Church lingers in contemplation of God’s saving mystery—singing the Gloria and Alleluia in celebration of Christ’s victory and abiding presence.',
      liturgicalNote: day.sacristyNote,
    };
  }

  if (day.prescribedColor === 'red') {
    return {
      title: day.title,
      subtitle: `${day.rank} · Witness of Martyrdom`,
      eraOrContext: `${day.weekLabel} · ${day.cycleLabel}`,
      iconType: 'martyr_palm',
      iconCaption: 'Martyr’s Palm & Steadfast Crown',
      patronageOrTheme: 'Courageous Fidelity & Witness of Love',
      biography:
        'Today’s liturgical celebration honors Christian witness sealed by fidelity and sacrifice, reminding the Church that love stronger than fear bears enduring fruit.',
      liturgicalNote: day.sacristyNote,
    };
  }

  return {
    title: day.title,
    subtitle: `${day.rank} · ${day.season}`,
    eraOrContext: `${day.weekLabel} · ${day.cycleLabel}`,
    iconType: 'chalice',
    iconCaption: 'Liturgical Chalice & Bread of Life Emblem',
    patronageOrTheme: 'Growth in Daily Holiness & Sacred Scripture',
    biography:
      'In the steady cadence of the liturgical year, today’s celebration invites believers to contemplate Christ’s public ministry, listen attentively to the daily Lectionary, and sanctify ordinary work with charity.',
    liturgicalNote: day.sacristyNote,
  };
}
