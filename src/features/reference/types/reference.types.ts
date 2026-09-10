export enum WorldRegion {
  AFRICA = 'AFRICA',
  EUROPE = 'EUROPE',
  NORTH_AMERICA = 'NORTH_AMERICA',
  SOUTH_AMERICA = 'SOUTH_AMERICA',
  ASIA = 'ASIA',
  OCEANIA = 'OCEANIA',
}

export interface CurrencyDefinition {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  region: WorldRegion;
  symbolPosition: 'prefix' | 'suffix';
}

export interface CountryDefinition {
  code: string;
  name: string;
  region: WorldRegion;
  defaultCurrency: string;
  allowedCurrencies: string[];
  locale: string;
  callingCode: string;
  flagEmoji: string;
}

export interface RegionsResponse {
  activeRegions: WorldRegion[];
  allRegions: WorldRegion[];
}
