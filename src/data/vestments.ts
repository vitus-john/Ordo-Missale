export type LiturgicalColor = 'green' | 'white' | 'violet' | 'red' | 'rose';

export interface VestmentProfile {
  id: LiturgicalColor;
  name: string;
  latinName: string;
  garmentTitle: string;
  fabricNote: string;
  imageUrl: string;
  swatchHex: string;
  accentHex: string;
  softBg: string;
  softBorder: string;
  textHex: string;
  occasions: string;
  symbolism: string;
}

export const VESTMENTS: Record<LiturgicalColor, VestmentProfile> = {
  green: {
    id: 'green',
    name: 'Green',
    latinName: 'Viridis',
    garmentTitle: 'Gothic Silk Chasuble & Matching Stole',
    fabricNote: 'Forest silk weave with antique gold orphrey band over white linen alb',
    imageUrl: '/src/assets/images/vestment_green_ordinary_1795720734983.jpg',
    swatchHex: '#166534',
    accentHex: '#14532D',
    softBg: '#F0F7F2',
    softBorder: '#C6DEC9',
    textHex: '#14532D',
    occasions: 'Sundays and ferias of Ordinary Time',
    symbolism: 'Signifies spiritual growth, perseverance, and the living hope of the pilgrim Church.',
  },
  white: {
    id: 'white',
    name: 'White / Gold',
    latinName: 'Albus',
    garmentTitle: 'Ivory Damask Festive Chasuble & Gold Orphrey',
    fabricNote: 'Luminous ivory brocade silk with woven gold Latin cross orphrey',
    imageUrl: '/src/assets/images/vestment_white_gold_1795720735254.jpg',
    swatchHex: '#B4831D',
    accentHex: '#9A6B11',
    softBg: '#FAF5E8',
    softBorder: '#E5D5AE',
    textHex: '#78500B',
    occasions: 'Christmas, Easter, Solemnities of the Lord, Marian feasts, and Confessor Saints',
    symbolism: 'Signifies the radiant joy of the Resurrection, purity of heart, and eternal glory.',
  },
  violet: {
    id: 'violet',
    name: 'Violet',
    latinName: 'Violaceus',
    garmentTitle: 'Royal Violet Wool-Silk Chasuble',
    fabricNote: 'Deep plum-violet wool-silk blend with silver-gold embroidered band',
    imageUrl: '/src/assets/images/vestment_violet_penitential_1795720735168.jpg',
    swatchHex: '#5B21B6',
    accentHex: '#4C1D95',
    softBg: '#F4F1FA',
    softBorder: '#D5C9EE',
    textHex: '#4C1D95',
    occasions: 'Advent, Lent, Reconciliation, and Masses for the Dead',
    symbolism: 'Signifies expectant vigil, penance, interior conversion, and serene prayer for the faithful departed.',
  },
  red: {
    id: 'red',
    name: 'Red',
    latinName: 'Ruber',
    garmentTitle: 'Crimson Damask Martyr Chasuble',
    fabricNote: 'Deep crimson patterned silk with antique gold pillar orphrey',
    imageUrl: '/src/assets/images/vestment_red_feast_1795720735430.jpg',
    swatchHex: '#991B1B',
    accentHex: '#881313',
    softBg: '#FAF0F0',
    softBorder: '#E6C5C5',
    textHex: '#881313',
    occasions: 'Palm Sunday, Good Friday, Pentecost, Exaltation of the Cross, Apostles, and Martyrs',
    symbolism: 'Signifies the tongues of fire of the Holy Spirit and the sacrificial blood of Christ and His martyrs.',
  },
  rose: {
    id: 'rose',
    name: 'Rose',
    latinName: 'Rosaceus',
    garmentTitle: 'Dusty Rose Silk Chasuble',
    fabricNote: 'Muted roseate silk with restrained gold-thread woven orphrey',
    imageUrl: '/src/assets/images/vestment_rose_joy_1795720736010.jpg',
    swatchHex: '#9D174D',
    accentHex: '#831843',
    softBg: '#FAF0F5',
    softBorder: '#E5C6D4',
    textHex: '#831843',
    occasions: 'Gaudete Sunday (3rd Sunday of Advent) and Laetare Sunday (4th Sunday of Lent)',
    symbolism: 'Signifies joyful anticipation and spiritual refreshment mid-way through a penitential season.',
  },
};

export const VESTMENT_ORDER: LiturgicalColor[] = ['green', 'white', 'violet', 'red', 'rose'];

export interface VestingPrayer {
  piece: string;
  latinTitle: string;
  rubric: string;
  prayer: string;
  latinPrayer: string;
}

export const VESTING_PRAYERS: VestingPrayer[] = [
  {
    piece: 'Amice',
    latinTitle: 'Ad Amictum',
    rubric: 'Kissing the cross in the center, the priest places the amice over his head and around his shoulders.',
    prayer: 'Place upon my head, O Lord, the helmet of salvation, that I may overcome all the assaults of the evil one.',
    latinPrayer: 'Impone, Domine, capiti meo galeam salutis, ad expugnandos diabolicos incursus.',
  },
  {
    piece: 'Alb',
    latinTitle: 'Ad Albam',
    rubric: 'Putting on the white linen tunic covering the body from neck to ankles.',
    prayer: 'Make me white, O Lord, and cleanse my heart; that being made white in the Blood of the Lamb, I may deserve an eternal reward.',
    latinPrayer: 'Dealba me, Domine, et munda cor meum; ut, in sanguine Agni dealbatus, gaudiis perfruar sempiternis.',
  },
  {
    piece: 'Cincture',
    latinTitle: 'Ad Cingulum',
    rubric: 'Girding the alb securely around the waist.',
    prayer: 'Gird me, O Lord, with the cincture of purity, and extinguish in my loins the desire of lust; that the virtue of continence and chastity may remain in me.',
    latinPrayer: 'Praecinge me, Domine, cingulo puritatis, et exstingue in lumbis meis humorem libidinis; ut maneat in me virtus continentiae et castitatis.',
  },
  {
    piece: 'Stole',
    latinTitle: 'Ad Stolam',
    rubric: 'Kissing the cross on the liturgical stole of the day’s color and draping it around the neck.',
    prayer: 'Restore to me, O Lord, the stole of immortality, which I lost in the transgression of our first parents; and, although I am unworthy to approach Thy sacred mysteries, may I merit nevertheless eternal joy.',
    latinPrayer: 'Redde mihi, Domine, stolam immortalitatis, quam perdidi in praevaricatione primi parentis; et, quamvis indignus accedo ad tuum sacrum mysterium, merear tamen gaudium sempiternum.',
  },
  {
    piece: 'Chasuble',
    latinTitle: 'Ad Casulam',
    rubric: 'Putting on the outer chasuble, emblem of charity covering all things.',
    prayer: 'O Lord, Who hast said: My yoke is sweet and My burden light: grant that I may so carry it as to merit Thy grace. Amen.',
    latinPrayer: 'Domine, qui dixisti: Iugum meum suave est et onus meum leve: fac, ut istud portare sic valeam, quod consequar tuam gratiam. Amen.',
  },
];
