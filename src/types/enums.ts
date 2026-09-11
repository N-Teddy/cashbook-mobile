export enum AccountType {
  WALLET = 'wallet',
  MOMO = 'momo',
  BANK = 'bank',
  CASH = 'cash',
  SAVINGS = 'savings',
  CREDIT_CARD = 'credit_card',
  INVESTMENT = 'investment',
}

export enum AuthProviderType {
  EMAIL_PASSWORD = 'email_password',
  GOOGLE = 'google',
}

export enum CategoryType {
  FIXED = 'fixed',
  OPTIONAL = 'optional',
}

export enum CollectionStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

export enum FundType {
  PERSONAL = 'personal',
  RESTRICTED = 'restricted',
  SHARED = 'shared',
  PROJECT = 'project',
  TRAVEL = 'travel',
  BUSINESS = 'business',
  CUSTOM = 'custom',
}

export enum GiftDirection {
  GIVEN = 'GIVEN',
  RECEIVED = 'RECEIVED',
}

export enum RepaymentDirection {
  RECEIVED = 'RECEIVED',
  PAID = 'PAID',
}

export enum SharedFundStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed',
  CANCELLED = 'cancelled',
}

export enum TransactionType {
  EXPENSE = 'expense',
  INCOME = 'income',
  TRANSFER = 'transfer',
  DEBT = 'debt',
  GIFT = 'gift',
  CONTRIBUTION = 'contribution',
  ADJUSTMENT = 'adjustment',
  WRITE_OFF = 'write_off',
}

export enum PlaceType {
  HOME = 'home',
  WORK = 'work',
  TRAVEL = 'travel',
  CUSTOM = 'custom',
}

export enum OtpType {
  EMAIL_VERIFICATION = 'email_verification',
  PASSWORD_RESET = 'password_reset',
  ACCOUNT_LINKING = 'account_linking',
  PIN_RESET = 'pin_reset',
}
