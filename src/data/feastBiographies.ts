import { LiturgicalDay } from './liturgicalCalendar';
import {
  FeastIconType,
  findSaintForLiturgicalDay,
  SaintPortraitCategory,
} from './saintsCatalog';

export type { FeastIconType };

export interface FeastBiography {
  title: string;
  subtitle: string;
  eraOrContext: string;
  iconType: FeastIconType;
  iconCaption: string;
  portraitCategory?: SaintPortraitCategory;
  portraitCaption?: string;
  patronageOrTheme: string;
  biography: string;
  liturgicalNote: string;
}

const EXACT_TITLE_MATCHES: Array<{
  match: string;
  data: Omit<FeastBiography, 'title'>;
}> = [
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
  {
    match: 'Mother of the Church',
    data: {
      subtitle: 'Memorial · Monday After Pentecost',
      eraOrContext: 'Upper Room & Calvary (John 19:25–27)',
      iconType: 'marian',
      iconCaption: 'Crowned Marian Monogram & Twelve Stars',
      portraitCategory: 'marian',
      portraitCaption: 'Mary, Mother of the Disciples & the Church',
      patronageOrTheme: 'Maternal Care for the Universal Church',
      biography:
        'From the Cross Jesus entrusted Mary and the Beloved Disciple to one another, and on Pentecost morning Mary prayed in the Upper Room with the Apostles as the Church was born in the Holy Spirit.',
      liturgicalNote:
        'Celebrated in white vestments on the Monday following Pentecost Sunday.',
    },
  },
  {
    match: 'Immaculate Heart',
    data: {
      subtitle: 'Memorial · Saturday After Sacred Heart',
      eraOrContext: 'Luke 2:19, 51 · Nazareth & Fatima',
      iconType: 'marian',
      iconCaption: 'Marian Crown & Lily of Pure Love',
      portraitCategory: 'marian',
      portraitCaption: 'Virgin Mary Treasuring All Things in Her Heart',
      patronageOrTheme: 'Interior Fidelity, Mercy & Peace',
      biography:
        'St. Luke twice notes that Mary kept and pondered all God’s wondrous works in her heart. This memorial honors her undivided love for God and tender maternal intercession for humanity.',
      liturgicalNote:
        'Celebrated in white vestments the day after the Solemnity of the Most Sacred Heart.',
    },
  },
];

export function getFeastBiographyForDay(day: LiturgicalDay): FeastBiography {
  const catalogMatch = findSaintForLiturgicalDay(day);
  if (catalogMatch) {
    return {
      title: day.title,
      subtitle: catalogMatch.title,
      eraOrContext: catalogMatch.era,
      iconType: catalogMatch.iconType,
      iconCaption: catalogMatch.iconCaption,
      portraitCategory: catalogMatch.portraitCategory,
      portraitCaption: catalogMatch.portraitCaption,
      patronageOrTheme: catalogMatch.patronage,
      biography: catalogMatch.biography,
      liturgicalNote: catalogMatch.liturgicalNote,
    };
  }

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
      portraitCategory: 'martyr',
      portraitCaption: 'Witness of Faithful Martyrdom',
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
