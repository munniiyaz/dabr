// Core data types for the Dabr basket engine.
// Money is always integer halalas (1 SAR = 100 halalas).

/** Normalized units products are compared in [D24]. */
export type BaseUnit = 'ml' | 'g' | 'piece' | 'sheet' | 'wash';

/** Where a price is valid [D3, D33]. */
export type Channel = 'online' | 'in_store' | 'flyer';

/** How sure we are a store listing is this canonical product [D45]. */
export type MatchConfidence = 'high' | 'medium' | 'low';

/** How the user would buy from a store. */
export type BuyMode = 'online' | 'in_store';

/** One real product, shared across stores. */
export interface Product {
  id: string;
  name: string;
  brand: string;
  /** Product kind key, e.g. "milk.fresh.full_fat". Same kind = comparable [D7]. */
  kind: string;
  /** Size of one pack in base units (e.g. 1000 for 1L). */
  size: number;
  unit: BaseUnit;
  isFresh: boolean;
  isStoreBrand?: boolean;
}

/** Multi-buy offers [D27]. */
export type Offer =
  /** Buy `buy` packs, pay for `pay` (e.g. buy 3 pay 2). */
  | { type: 'multi_buy'; buy: number; pay: number; memberOnly?: boolean }
  /** `qty` packs for a fixed price in halalas (e.g. 2 for SAR 15). */
  | { type: 'bundle_price'; qty: number; price: number; memberOnly?: boolean };

/** One collected price for one product at one store. */
export interface PriceRecord {
  storeId: string;
  productId: string;
  /** What the user pays for ONE pack, in halalas. */
  price: number;
  regularPrice?: number;
  /** True if `price` itself is a member-only price [D27 rule 4]. */
  priceIsMemberOnly?: boolean;
  offer?: Offer;
  channel: Channel;
  /** ISO timestamp when collected. */
  collectedAt: string;
  /** Flyer validity window (ISO). */
  validFrom?: string;
  validTo?: string;
  inStock: boolean;
  match: MatchConfidence;
}

export interface Store {
  id: string;
  name: string;
  /** Present if the store has its own online store with delivery. */
  online?: {
    deliveryFee: number;
    freeDeliveryOver?: number;
    minOrder?: number;
  };
  /** Physical branches the user can visit. */
  inStore?: boolean;
  /** Store states online prices equal shelf prices (e.g. Danube) [D33]. */
  onlinePriceEqualsShelf?: boolean;
}

/** Reference data per product kind [D24, D37]. */
export interface KindReference {
  kind: string;
  unit: BaseUnit;
  isFresh: boolean;
  /** Normal household size range for one pack, in base units. */
  minSize: number;
  maxSize: number;
  /** The common pack size (carried by most stores). */
  commonSize: number;
}

/** One resolved item the user wants. */
export interface ItemRequest {
  id: string;
  /** What the user typed, for display. */
  label: string;
  kind: string;
  /** Named brand: only this brand is compared [D7, D26]. */
  brand?: string;
  /** Either of these brands is fine ("تاج او مراعي"); the better value wins [D50]. */
  brands?: string[];
  /** Only this store for this item [D39]. */
  storeId?: string;
  /** "big"/"small" size words [D24]. */
  sizeWord?: 'big' | 'small';
  /** A specific pack size (stated by the user or learned) [D18, D24]. */
  targetSize?: number;
  /** Occasion quantity: total base units needed; allows bulk sizes [D38]. */
  totalQuantity?: number;
}

export interface UserContext {
  /** Current time (ISO). The engine never reads the clock itself. */
  now: string;
  /** Store ids where the user has free delivery [D2]. */
  freeDeliveryStoreIds?: string[];
  /** Store ids where the user is a loyalty member [D27]. */
  memberStoreIds?: string[];
  /** Drive time in minutes from the saved location to each store [D17]. */
  driveMinutes?: Record<string, number>;
  /** Which ways of buying to consider. Default: both [D1]. */
  modes?: BuyMode[];
  /** Restrict everything to these stores [D39]. */
  onlyStoreIds?: string[];
}

export type PriceTier = 'fresh' | 'aging' | 'too_old';

/** The engine's pick for one item at one store/mode. */
export interface ItemChoice {
  itemId: string;
  storeId: string;
  mode: BuyMode;
  productId: string;
  productName: string;
  /** Number of packs to buy. */
  packs: number;
  /** Base units obtained. */
  units: number;
  /** What the user actually pays, halalas. */
  cost: number;
  /** Halalas per base unit. */
  unitPrice: number;
  /** Reference quantity used for value comparison (base units). */
  referenceQuantity: number;
  /** unitPrice × referenceQuantity, halalas (rounded). */
  valueCost: number;
  /** Offer used, if any. */
  offerUsed?: Offer;
  priceTier: PriceTier;
  match: MatchConfidence;
  channel: Channel;
  collectedAt: string;
}

/** A tip the friend may mention (the AI picks at most 1–2) [D24, D42]. */
export interface TipCandidate {
  type: 'bigger_size';
  itemId: string;
  storeId: string;
  mode: BuyMode;
  productId: string;
  productName: string;
  cost: number;
  unitPrice: number;
  /** How much lower the per-unit price is, 0–1. */
  unitSaving: number;
}

export interface Caveat {
  type: 'aging_price' | 'medium_match' | 'below_min_order' | 'far_store';
  itemId?: string;
  storeId: string;
  detail?: string;
}

/** One way of buying: one store or a split. */
export interface BasketOption {
  /** e.g. "carrefour:online" or "carrefour:online+lulu:online". */
  key: string;
  parts: Array<{
    storeId: string;
    mode: BuyMode;
    lines: ItemChoice[];
    subtotal: number;
    fee: number;
  }>;
  /** Item ids no store in this option has. */
  missingItemIds: string[];
  /** What the user actually pays: lines + fees, halalas. */
  realTotal: number;
  /** Ranking value: same quantity per item + fees + missing items at their best price elsewhere [D25, D28]. */
  valueTotal: number;
  caveats: Caveat[];
}

export interface BasketResult {
  /** Items not found in any store [D36]. */
  notFoundItemIds: string[];
  /** Items found in only one store [D36]. */
  singleStoreItemIds: string[];
  /** All single-store options, best first. */
  singleOptions: BasketOption[];
  bestSingle: BasketOption | null;
  /** Best 2-store split, if any passes the "no tiny splits" rule [D32]. */
  bestSplit: BasketOption | null;
  /** Why no split is proposed, when relevant. */
  splitNote?: 'no_cheaper_split' | 'tiny_split';
  /** A 3-store split, only when the gap over the best 2-option is really large [D32]. */
  threeStoreMention: BasketOption | null;
  tips: TipCandidate[];
}

export interface EngineInput {
  items: ItemRequest[];
  products: Product[];
  prices: PriceRecord[];
  stores: Store[];
  kinds: KindReference[];
  context: UserContext;
}
