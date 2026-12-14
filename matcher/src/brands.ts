// Brand dictionary with English spellings, store variants and Arabic names.
// Longest alias wins, so "Fine Baby" beats "Fine" and "Danube Bakery" beats "Danube".

import { normalize } from './normalize.ts';

const RAW: Record<string, string[]> = {
  'Almarai': ['almarai', 'al marai', 'المراعي', 'مراعي', 'مرعي'],
  'Nadec': ['nadec', 'نادك'],
  'Al Safi': ['al safi', 'alsafi', 'al safi danone', 'الصافي'],
  'Nada': ['nada', 'ندى'],
  'Activia': ['activia', 'اكتيفيا'],
  'Alqariah': ['alqariah', 'al qariah', 'القريه'],
  'Saha': ['saha', 'صحه'],
  'Al Watania': ['al watania', 'al watania poultry', 'watania', 'الوطنيه'],
  'Fakieh': ['fakieh', 'فقيه'],
  'Entaj': ['entaj', 'انتاج'],
  'Golden Chicken': ['golden chicken', 'الدجاج الذهبي'],
  'Tanmiah': ['tanmiah', 'تنميه'],
  'Alyoum': ['alyoum', 'al youm', 'اليوم'],
  'Doux': ['doux', 'دوكس'],
  'Dari': ['dari', 'داري'],
  'Radwa': ['radwa', 'رضوي'],
  'Sadia': ['sadia', 'ساديا'],
  'Algharbia Farms': ['algharbia farms', 'algharbia'],
  'Al-Amri': ['al amri', 'العمري'],
  'Al Tashilat': ['al tashilat', 'التسهيلات'],
  'Natureland': ['natureland'],
  'Al Talebiya Farm': ['al talebiya farm', 'al talebiya'],
  'Puck': ['puck', 'بوك'],
  'Abu Kass': ['abu kass', 'ابو كاس'],
  'Al Shaalan': ['al shaalan', 'al shalan', 'alshalan', 'الشعلان'],
  'Tilda': ['tilda', 'تيلدا'],
  'Al Walimah': ['al walimah', 'walimah', 'الوليمه'],
  'Sunwhite': ['sunwhite', 'صن وايت'],
  'Abu Sumbulatein': ['abu sumbulatein', 'ابو سنبلتين'],
  'Abu Bint': ['abu bint', 'ابو بنت'],
  'Taj Al-Hind': ['taj al hind'],
  'Albasha': ['albasha', 'al basha'],
  'Al Aila': ['al aila', 'العائله'],
  'Green Farms': ['green farms'],
  'India Gate': ['india gate'],
  'Al Muhaidib': ['al muhaidib', 'muhaidib'],
  'Albayt': ['albayt', 'al bayt', 'البيت'],
  'Royal Umbrella': ['royal umbrella'],
  'Bundi': ['bundi', 'bondi'],
  'Al Safeer': ['al safeer', 'السفير'],
  'Almas': ['almas', 'الماس'],
  'Aloha': ['aloha'],
  'Al-Taie': ['al taie', 'altaie', 'الطائي'],
  'Al Maha': ['al maha', 'almaha'],
  'White Swan': ['white swan'],
  'Orlanda': ['orlanda'],
  'Al Mudyaf': ['al mudyaf'],
  'Meera': ['meera'],
  'Bint Al Khaleej': ['bint al khaleej'],
  'Abu Kharoof': ['abu kharoof', 'abukharoof'],
  'Al Khair': ['al khair'],
  'Dirat Alkhair': ['dirat alkhair'],
  'Zaiqa': ['zaiqa'],
  'Carrefour': ['carrefour', 'كارفور'],
  'LuLu': ['lulu', 'لولو'],
  'Danube Bakery': ['danube bakery'],
  'Danube': ['danube'],
  'Al Osra': ['al osra', 'الاسره'],
  'Sis': ['sis'],
  'Alnahla': ['alnahla'],
  'Afia': ['afia', 'عافيه'],
  'Al Arabi': ['al arabi', 'العربي'],
  'Noor': ['noor'],
  'Shams': ['shams'],
  'Sunny': ['sunny'],
  'Lesieur': ['lesieur'],
  'Shurooq': ['shurooq'],
  'Halah': ['halah'],
  'Arma': ['arma'],
  'Abu Zahra': ['abu zahra'],
  'Goody': ['goody', 'قودي'],
  'Lipton': ['lipton', 'ليبتون'],
  'Rabea': ['rabea', 'ربيع'],
  'Tetley': ['tetley'],
  'Ahmad Tea': ['ahmad tea'],
  'Al Suman': ['al suman'],
  'Baja': ['baja'],
  'Dilmah': ['dilmah'],
  'Twinings': ['twinings'],
  'Nova': ['nova', 'نوفا'],
  'Berain': ['berain', 'بيرين'],
  'Evian': ['evian', 'ايفيان'],
  'Voss': ['voss'],
  'Fiji': ['fiji'],
  'Volvic': ['volvic'],
  'Perrier': ['perrier', 'بيرييه'],
  'Spada': ['spada'],
  'Kinza': ['kinza', 'كينزا'],
  'Souroti': ['souroti'],
  'Beypazari': ['beypazari'],
  'Nestle Pure Life': ['nestle pure life', 'nestlé pure life'],
  'Aquafina': ['aquafina'],
  'Safa Makkah': ['safa makkah'],
  'Al Bayan': ['al bayan'],
  'Oska': ['oska'],
  'Arwa': ['arwa'],
  'Zamzam': ['zamzam'],
  "L'usine": ['lusine', 'l usine', 'لوزين'],
  'Kako': ['kako'],
  'Fonte': ['fonte'],
  'Mekhbaz': ['mekhbaz'],
  'Yaumi': ['yaumi'],
  'Fairy': ['fairy', 'فيري'],
  'Pril': ['pril', 'بريل'],
  'Gento': ['gento'],
  'Lux': ['lux'],
  'Jif': ['jif'],
  'Dac': ['dac'],
  'Finish': ['finish'],
  'Tide': ['tide', 'تايد'],
  'Ariel': ['ariel', 'اريال'],
  'Persil': ['persil'],
  'OMO': ['omo'],
  'Bonux': ['bonux'],
  'Oxi Brite': ['oxi brite'],
  'Fine Baby': ['fine baby'],
  'Fine': ['fine', 'فاين'],
  'Kleenex': ['kleenex'],
  'Sanita': ['sanita'],
  'Mouchoir': ['mouchoir'],
  'Softy': ['softy'],
  'Uno': ['uno'],
  'Glance': ['glance'],
  'Pampers': ['pampers', 'بامبرز'],
  'Molfix': ['molfix', 'مولفكس'],
  'Huggies': ['huggies'],
  'BabyJoy': ['babyjoy', 'baby joy'],
  'Bambi': ['bambi'],
  'Teemo': ['teemo'],
};

interface Alias {
  brand: string;
  alias: string;
}

const ALIASES: Alias[] = Object.entries(RAW)
  .flatMap(([brand, list]) => list.map((a) => ({ brand, alias: normalize(a) })))
  .sort((a, b) => b.alias.length - a.alias.length);

export interface BrandHit {
  brand: string;
  alias: string;
}

/** Find the brand in a normalized name (whole-word match, longest alias first). */
export function findBrand(normName: string): BrandHit | null {
  const padded = ` ${normName} `;
  for (const a of ALIASES) {
    // Arabic: allow the definite article and attached prefixes (و، ب) before the alias.
    const re = new RegExp(`[\\s](?:ال|و|ب)?${a.alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[\\s])`);
    if (re.test(padded)) return { brand: a.brand, alias: a.alias };
  }
  return null;
}

export const KNOWN_BRANDS = Object.keys(RAW);
