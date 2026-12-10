import type { KyInstance, Options as KyOptions } from "ky";

// ============================================================================
// SDK Configuration
// ============================================================================

export interface SpinwheelConfig {
	apiKey: string;
	sandbox?: boolean;
	/** Default ky retry config applied to every request. Overridable per call. Defaults to ky's default (2 retries). */
	retry?: KyOptions["retry"];
	/** Per-attempt timeout in ms, or `false` to disable. Defaults to ky's default (10000). */
	timeout?: KyOptions["timeout"];
}

/** Per-request options passed as the trailing arg to any API method. */
export interface SpinwheelRequestOptions {
	/** ky retry config for this request. Overrides the client-level `retry`. */
	retry?: KyOptions["retry"];
}

// Internal clients passed to API classes
export interface SpinwheelClients {
	client: KyInstance;
	secureClient: KyInstance;
}

// ============================================================================
// Connect API Types
// ============================================================================

export type VerificationType = "SMS" | "PHONE_CALL" | "KYC" | "CREDIT_REPORT";

export type ConsentType = "WRITTEN" | "VERBAL";

export type TosVersion = "v1.0" | "v1.1";

export type TosLanguage = "en";

/**
 * One of `verificationDate` or `identityVerifiedTimestamp`, and one of
 * `userConsentDate` or `consentTimestamp`, is required.
 */
export type ConnectPreverifiedPhoneAudit = {
	/** The type of verification performed */
	verificationType: VerificationType;
	/** The date the user was verified. Formatted as YYYY-MM-DD */
	verificationDate?: string;
	/** UTC RFC 3339 datetime, not in the future. Takes precedence over `verificationDate`. */
	identityVerifiedTimestamp?: string;
	/** The date the user consented to verification. Formatted as YYYY-MM-DD */
	userConsentDate?: string;
	/** UTC RFC 3339 datetime within the last 24 hours. Takes precedence over `userConsentDate`. */
	consentTimestamp?: string;
	/** Defaults to `WRITTEN` */
	consentType?: ConsentType;
	/** End User Agreement version. Defaults to `v1.1` */
	tosVersion?: TosVersion;
	tosLanguage?: TosLanguage;
} & ({ verificationDate: string } | { identityVerifiedTimestamp: string }) &
	({ userConsentDate: string } | { consentTimestamp: string });

/**
 * At least one is required: `dateOfBirth`, `firstName` + `lastName`, or
 * `ssnLastFourDigits`. The names must always be sent together.
 */
export type ConnectPreverifiedPhoneIdentifier = {
	/** The date of birth. Formatted as YYYY-MM-DD */
	dateOfBirth?: string;
	/** Legal first name as it appears on the credit file */
	firstName?: string;
	/** Legal last name as it appears on the credit file */
	lastName?: string;
	/** Last 4 digits of SSN */
	ssnLastFourDigits?: string;
} & (
	| { firstName: string; lastName: string }
	| { firstName?: never; lastName?: never }
) &
	(
		| { dateOfBirth: string }
		| { firstName: string }
		| { ssnLastFourDigits: string }
	);

export type ConnectPreverifiedPhoneInput = {
	/** The phone number in E.164 format (e.g., +14155552671) */
	phoneNumber: string;
	/** An existing userId to connect with. One of extUserId or userId is required. */
	userId?: string;
	/** A unique external ID for the user. One of extUserId or userId is required. */
	extUserId?: string;
	/** Documentation of your own user verification */
	audit: ConnectPreverifiedPhoneAudit;
} & ConnectPreverifiedPhoneIdentifier;

export interface ConnectNetworkTokenAudit {
	/** The date the user consented to verification. Formatted as YYYY-MM-DD */
	userConsentDate: string;
}

export type ConnectInclude = "CREDIT_REPORT";

export interface ConnectNetworkTokenInput {
	/** A unique external ID for the user */
	extUserId: string;
	/** Network token */
	networkToken: string;
	/** Last 4 digits of SSN (exactly 4 characters) */
	ssnLastFourDigits: string;
	/** The date of birth. Formatted as YYYY-MM-DD */
	dateOfBirth: string;
	/** Documentation of your own user verification */
	audit: ConnectNetworkTokenAudit;
	/**
	 * Additional data to return alongside the user. With `CREDIT_REPORT`, the
	 * response includes credit report and liability data. Must be omitted or
	 * non-empty — an empty array is rejected with a 400.
	 */
	include?: ConnectInclude[];
}

// ============================================================================
// Shared Response Types
// ============================================================================

export type MessageType = "ERROR" | "WARN" | "INFO";

export interface SpinwheelStatusMessage {
	desc: string;
	type?: MessageType;
}

export interface SpinwheelResponseStatus {
	code: number;
	desc: string;
	messages?: SpinwheelStatusMessage[];
}

export interface SpinwheelResponse<T> {
	status: SpinwheelResponseStatus;
	data: T;
}

// ============================================================================
// Shared Enums
// ============================================================================

export type USStateCode =
	| "AL"
	| "AK"
	| "AZ"
	| "AR"
	| "CA"
	| "CO"
	| "CT"
	| "DC"
	| "DE"
	| "FL"
	| "GA"
	| "HI"
	| "ID"
	| "IL"
	| "IN"
	| "IA"
	| "KS"
	| "KY"
	| "LA"
	| "ME"
	| "MD"
	| "MA"
	| "MI"
	| "MN"
	| "MS"
	| "MO"
	| "MT"
	| "NE"
	| "NV"
	| "NH"
	| "NJ"
	| "NM"
	| "NY"
	| "NC"
	| "ND"
	| "OH"
	| "OK"
	| "OR"
	| "PA"
	| "RI"
	| "SC"
	| "SD"
	| "TN"
	| "TX"
	| "UT"
	| "VT"
	| "VA"
	| "WA"
	| "WV"
	| "WI"
	| "WY";

export type CreditBureau = "Equifax" | "Experian" | "TransUnion";
export type CreditReportType = "1_BUREAU.FULL";
export type CreditScoreModel = "VANTAGE_SCORE_3_0";

export type LiabilityStatus = "OPEN" | "CLOSED";
export type DebtType = "SECURED" | "UNSECURED" | "UNKNOWN";
export type AccountType =
	| "CREDIT_LINE"
	| "INSTALLMENT"
	| "MORTGAGE"
	| "OPEN"
	| "REVOLVING"
	| "UNKNOWN";
export type TermsFrequency =
	| "BIWEEKLY"
	| "DEFERRED"
	| "SEMI_MONTHLY"
	| "BI_MONTHLY"
	| "MONTHLY"
	| "SINGLE_PAYMENT_LOAN"
	| "QUARTERLY"
	| "SEMI_ANNUALLY"
	| "TRI_ANNUALLY"
	| "WEEKLY"
	| "ANNUALLY";
export type AccountOwnershipType =
	| "AUTHORIZED_USER"
	| "COMAKER"
	| "INDIVIDUAL"
	| "JOINT_CONTRACTUAL_LIABILITY"
	| "JOINT_PARTICIPATING"
	| "MAKER"
	| "ON_BEHALF_OF"
	| "TERMINATED"
	| "UNDESIGNATED"
	| "DECEASED";
export type EcoaCode = "I" | "J" | "A" | "C" | "M" | "T" | "X";
export type ConsumerDisputeStatus = "DISPUTED" | "NOT_DISPUTED";
export type DerogatoryDataStatus = "DEROGATORY" | "NOT_DEROGATORY";
export type CollectionStatus = "IN_COLLECTION" | "NOT_IN_COLLECTION";
export type ChargeOffStatus = "CHARGED_OFF" | "NOT_CHARGED_OFF";
export type OverduePeriod =
	| "LATE_30_DAYS"
	| "LATE_60_DAYS"
	| "LATE_90_DAYS"
	| "LATE_120_DAYS"
	| "NOT_OVERDUE";
/**
 * MOP-style status of the account itself (6 = collection, 7 = wage earner
 * plan, 8 = repossession, 9 = charge-off). Distinct scale from
 * {@link AdverseRating}. Union covers Spinwheel's documented codes; the
 * string escape hatch remains for undocumented values in bureau data.
 * @see https://docs.spinwheel.io/docs/account-ratings-1
 */
export type AccountRating =
	| "0"
	| "1"
	| "2"
	| "3"
	| "4"
	| "5"
	| "6"
	| "7"
	| "8"
	| "9"
	| "A"
	| "B"
	| "C"
	| "D"
	| "E"
	| "F"
	| "G"
	| "H"
	| "J"
	| "M"
	| "S"
	| "U"
	| "Z"
	| "#"
	| "$"
	| (string & {});
/**
 * Delinquency-event rating carried by the *AdverseRating fields. Not
 * enumerated in Spinwheel's docs; observed subset in prod: 1-6, G, H, J, L.
 */
export type AdverseRating =
	| "0"
	| "1"
	| "2"
	| "3"
	| "4"
	| "5"
	| "6"
	| "G"
	| "H"
	| "J"
	| "R"
	| "L"
	| "E"
	| "B"
	| "D";
export type InquiryPurposeType = "HARD" | "SOFT" | "OTHER";
export type BankruptcyType = "INDIVIDUAL" | "BUSINESS";
export type BankruptcyFiler = "INDIVIDUAL" | "JOINT";
export type BankruptcyDisposition =
	| "FILED_CH_7"
	| "FILED_CH_11"
	| "FILED_CH_12"
	| "FILED_CH_13"
	| "DISCHARGED_CH_7"
	| "DISCHARGED_CH_11"
	| "DISCHARGED_CH_12"
	| "DISCHARGED_CH_13"
	| "DISMISSED_OR_CLOSED_CH_7"
	| "DISMISSED_OR_CLOSED_CH_11"
	| "DISMISSED_OR_CLOSED_CH_12"
	| "DISMISSED_OR_CLOSED_CH_13"
	| "INVOLUNTARY_CH_7"
	| "VOLUNTARY_CH_7"
	| "WAGE_EARNER";
export type AprType =
	| "PURCHASE"
	| "BALANCE_TRANSFER"
	| "PENALTY"
	| "CASH_ADVANCE"
	| "INTRO";
export type DataStatusType = "IN_PROGRESS" | "COMPLETED" | "ERROR";
export type CapabilityStatus =
	| "SUPPORTED"
	| "NOT_SUPPORTED"
	| "INSTITUTION_NOT_SUPPORTED"
	| "INSTITUTION_DISABLED"
	| "REFRESH_EXHAUSTED"
	| "NOT_PRIMARY_ACCOUNT_HOLDER"
	| "ACCOUNT_TERMINATED"
	| "CLOSED_ACCOUNT_NO_BALANCE"
	| "CLOSED_ACCOUNT"
	| "ACCOUNT_NUMBER_VERIFICATION_FAILED"
	| "FIELD_ERROR";
export type NarrativeCode =
	| "UNPAID"
	| "FINANCIAL_COUNSELOR"
	| "ADJUSTMENT"
	| "WAGE_EARNER"
	| "NEW_LISTING"
	| "PAID"
	| "ACCOUNT_DISPUTED"
	| "PAYMENT"
	| "UNKNOWN"
	| "CHECKED"
	| "IN_BANKRUPTCY";
export type CollectionAccountStatus = NarrativeCode;
export type LimitType = "FLEXIBLE" | "REGULAR";
export type StudentLoanType = "PUBLIC" | "PRIVATE" | "UNVERIFIED";
export type ResidencyType = "CURRENT" | "PREVIOUS";
export type AddressOwnership = "OWN" | "RENT" | "BUY";
export type AddressSource =
	| "EQUIFAX"
	| "TRANSUNION"
	| "OTHER"
	| "AUTOMATED_UPDATE";
export type EmploymentStatusType = "CURRENT" | "PREVIOUS";
export type LiabilityType =
	| "STUDENT_LOAN"
	| "CREDIT_CARD"
	| "HOME_LOAN"
	| "AUTO_LOAN"
	| "PERSONAL_LOAN"
	| "MISCELLANEOUS_LIABILITY";

// ============================================================================
// Shared Structural Types
// ============================================================================

export interface DateWithFormat {
	value: string;
	format: string;
}

export interface SpinwheelAddress {
	addressLine1: string;
	addressLine2?: string;
	city: string;
	state: USStateCode;
	zip: string;
	zipExtension?: string;
}

export interface UserProfile {
	firstName: string;
	middleName?: string;
	lastName: string;
	phoneNumber?: string;
	emailAddress?: string;
	ssnLastFourDigits?: string;
	dob?: string;
	ssn?: string;
	creditScore?: number;
	model?: CreditScoreModel;
	addresses?: SpinwheelAddress[];
}

// ============================================================================
// Liability Summary Types
// ============================================================================

export interface LoanSummary {
	noOfLoans: number;
	currentOutstandingBalance: number;
	minimumPaymentAmount: number;
	interestRate?: number;
	interestRateDerived?: number;
	updatedOn?: number;
	createdOn?: number;
}

export interface CreditCardSummary {
	noOfCreditCards: number;
	currentOutstandingBalance: number;
	availableCredit: number;
	/** Null when utilization can't be derived (e.g. zero available credit) */
	creditUtilization: number | null;
	updatedOn: number;
}

export interface LiabilityGroupPayoffQuote {
	studentLoanIds: string[];
	liabilityGroupId: string;
	payoffAmount: number;
	payoffGoodThroughDate: string;
	updatedOn: number;
}

export interface StudentLoanSummary extends LoanSummary {
	liabilityGroupPayoffQuotes?: LiabilityGroupPayoffQuote[];
}

// ============================================================================
// Liability Profile Types
// ============================================================================

export interface Narrative {
	code: NarrativeCode;
	description: string;
}

export interface LiabilityTransfers {
	transferredFrom?: { creditorName: string };
	transferredTo?: { creditorName: string };
}

export interface PaymentHistoryDetail {
	date: string;
	description: string;
	code: string;
}

export interface PaymentHistory {
	lastAssessedStatementDate?: string;
	details?: PaymentHistoryDetail[];
}

export interface LiabilityProfile {
	accountOriginationDate?: string;
	status?: LiabilityStatus;
	interestRateDerived?: number;
	loanOriginationAmount?: number;
	highCreditAmount?: number;
	accountRating?: AccountRating;
	liabilitySubtype?: string;
	debtType?: DebtType;
	pendingLoanTermInMonthsDerived?: number;
	loanTermInMonths?: number;
	termsFrequency?: TermsFrequency;
	accountOwnershipType?: AccountOwnershipType;
	ecoaCode?: EcoaCode;
	reviewedInMonths?: number;
	accountType?: AccountType;
	consumerDisputeStatus?: ConsumerDisputeStatus;
	derogatoryDataStatus?: DerogatoryDataStatus;
	collectionStatus?: CollectionStatus;
	chargeOffStatus?: ChargeOffStatus;
	chargeOffAmount?: number;
	accountTypeCode?: string;
	accountNumberLastFour?: string;
	adverseRatingCount?: number;
	highestAdverseRating?: AdverseRating;
	mostRecentAdverseRating?: AdverseRating;
	secondMostRecentAdverseRating?: AdverseRating;
	closedDateWithFormat?: DateWithFormat;
	reportedDateWithFormat?: DateWithFormat;
	chargeOffDateWithFormat?: DateWithFormat;
	firstDelinquencyDateWithFormat?: DateWithFormat;
	lastActivityDateWithFormat?: DateWithFormat;
	highestAdverseRatingDateWithFormat?: DateWithFormat;
	mostRecentAdverseRatingDateWithFormat?: DateWithFormat;
	secondMostRecentAdverseRatingDateWithFormat?: DateWithFormat;
	liabilityTransfers?: LiabilityTransfers;
	narratives?: Narrative[];
	paymentHistory?: PaymentHistory;
	loanType?: StudentLoanType;
	collectionAccountStatus?: CollectionAccountStatus;
}

export interface CardProfile
	extends Omit<LiabilityProfile, "loanTermInMonths"> {
	creditLimit?: number;
	creditUtilization?: number;
	creditCardNumberMasked?: string;
	availableCreditDerived?: number;
	limitType?: LimitType;
}

// ============================================================================
// Balance, Statement & Creditor Types
// ============================================================================

export interface BalanceDetails {
	outstandingBalance: number;
	updatedOn?: number;
}

export interface StatementSummary {
	statementBalance?: number;
	principalBalance?: number;
	minimumPaymentAmount?: number;
	dueDate?: string;
	overduePeriod?: OverduePeriod;
	amountPastDue?: number;
	updatedOn?: number;
	statementDateWithFormat?: DateWithFormat;
	lastPaymentDateWithFormat?: DateWithFormat;
	refreshedFields?: {
		lastPaymentDate?: DateWithFormat & { updatedOn: number };
		dueDay?: DateWithFormat & { updatedOn: number };
		lastPaymentAmount?: { value: number; updatedOn: number };
	};
}

export interface PayoffSummary {
	payoffAmount: number;
	payoffGoodThroughDate: string;
	updatedOn: number;
}

export interface CreditorAddress extends SpinwheelAddress {
	addressType?: ResidencyType;
	reportedDate?: string;
	reportedDateWithFormat?: DateWithFormat;
}

export interface Creditor {
	originalName?: string;
	industryType?: string;
	industryCode?: string;
	phoneNumber?: string;
	bureauSubscriberCode?: string;
	address?: SpinwheelAddress;
	billingAddresses?: CreditorAddress[];
}

// ============================================================================
// Capabilities Types
// ============================================================================

export interface CapabilityAvailability {
	availability: CapabilityStatus;
	description?: string;
	liabilityGroupId?: string;
	fieldErrors?: {
		field: string;
		error: CapabilityStatus;
		description?: string;
	}[];
}

export interface Capabilities {
	payments?: { billPayment?: CapabilityAvailability };
	data?: {
		realtimeBalance?: CapabilityAvailability;
		statementSummary?: CapabilityAvailability;
		payoffSummary?: CapabilityAvailability;
		liabilityGroupPayoffQuote?: CapabilityAvailability;
	};
}

// ============================================================================
// Liability Types
// ============================================================================

interface BaseLiability {
	displayName?: string;
	logoUrl: string;
	balanceDetails: BalanceDetails;
	statementSummary: StatementSummary;
	creditor?: Creditor;
	capabilities: Capabilities;
	updatedOn?: number;
	createdOn?: number;
}

export interface HomeLoan extends BaseLiability {
	homeLoanId: string;
	liabilityProfile: LiabilityProfile;
}

export interface AutoLoan extends BaseLiability {
	autoLoanId: string;
	liabilityProfile: LiabilityProfile;
	payoffSummary?: PayoffSummary;
}

export interface PersonalLoan extends BaseLiability {
	personalLoanId: string;
	liabilityProfile: LiabilityProfile;
}

export interface StudentLoan extends BaseLiability {
	studentLoanId: string;
	liabilityProfile: LiabilityProfile;
}

export interface MiscellaneousLiability extends BaseLiability {
	miscellaneousLiabilityId: string;
	liabilityProfile: LiabilityProfile;
}

export interface Apr {
	rate: number;
	type: AprType;
	applicableBalance?: number;
	expirationDate?: string;
	updatedOn: number;
}

export interface CreditCard extends BaseLiability {
	creditCardId: string;
	cardProfile: CardProfile;
	aprs?: Apr[];
}

// ============================================================================
// Credit Report Types
// ============================================================================

export interface CreditReportAddress extends SpinwheelAddress {
	residencyType?: ResidencyType;
	addressOwnership?: AddressOwnership;
	addressSource?: AddressSource;
	residencyDurationInMonths?: number;
	reportedDate?: string;
	reportedDateWithFormat?: DateWithFormat;
	firstReportedDateWithFormat?: DateWithFormat;
}

export interface FormerName {
	firstName?: string;
	middleName?: string;
	lastName?: string;
}

export interface EmploymentHistory {
	employerName?: string;
	position?: string;
	startDateWithFormat?: DateWithFormat;
	reportedDateWithFormat?: DateWithFormat;
	employmentStatus?: EmploymentStatusType;
}

export interface CreditReportProfile {
	firstName?: string;
	middleName?: string;
	lastName?: string;
	creditScore?: number;
	model?: CreditScoreModel;
	dateOfBirth?: string;
	ssn?: string;
	formerNames?: FormerName[];
	addresses?: CreditReportAddress[];
	employmentHistory?: EmploymentHistory[];
	updatedOn?: number;
	createdOn?: number;
}

export interface Inquiry {
	inquirerName?: string;
	phoneNumber?: string;
	inquiryDate?: string;
	inquirerIndustryCode?: string;
	purposeType?: InquiryPurposeType;
	sourceBureau?: CreditBureau;
	bureauSubscriberCode?: string;
	address?: SpinwheelAddress;
}

export interface BankruptcyCourt {
	industryType?: string;
	industryCode?: string;
	bureauSubscriberCode?: string;
}

export interface Bankruptcy {
	caseNumber?: string;
	type?: BankruptcyType;
	filer?: BankruptcyFiler;
	disposition?: BankruptcyDisposition;
	priorDisposition?: BankruptcyDisposition;
	liabilityAmount?: number;
	assetAmount?: number;
	exemptAmount?: number;
	court?: BankruptcyCourt;
	narratives?: Narrative[];
	filedDateWithFormat?: DateWithFormat;
	dispositionDateWithFormat?: DateWithFormat;
	verifiedDateWithFormat?: DateWithFormat;
	reportedDateWithFormat?: DateWithFormat;
}

export interface CreditScoreFactor {
	code: string;
	description: string;
}

export interface CreditScoreDetail {
	reportedDate?: string;
	creditScore?: number;
	model?: CreditScoreModel;
	sourceBureau?: CreditBureau;
	riskBasedPricingPercentage?: number;
	riskBasedPricingMin?: number;
	riskBasedPricingMax?: number;
	factors?: CreditScoreFactor[];
}

export interface CreditAttribute {
	description: string;
	value: string;
}

export interface CreditReportSummary {
	totalSecuredDebtAmount?: number;
	securedDebtLiabilitiesCount?: number;
	totalUnsecuredDebtAmount?: number;
	unsecuredDebtLiabilitiesCount?: number;
	totalUnsecuredDebtExcludingStudent?: number;
	unsecuredDebtExcludingStudentCount?: number;
	totalUnknownDebtAmount?: number;
	unknownDebtLiabilitiesCount?: number;
}

export interface DataStatus {
	status: DataStatusType;
	updatedOn: number;
}

export interface ConnectionStatus {
	statusCode: number;
	description: string;
	lastAuthAttemptOn?: number;
	isAuthSuccessful?: boolean;
	isValid?: boolean;
	isSecurityStepPending?: boolean;
	lastSuccessfulAuthOn?: number;
	dataStatus?: DataStatus;
}

export interface CreditReport {
	id: string;
	sourceBureau: CreditBureau;
	type: CreditReportType;
	profile?: CreditReportProfile;
	inquiries?: Inquiry[];
	bankruptcies?: Bankruptcy[];
	creditScoreDetails?: CreditScoreDetail[];
	creditAttributes?: CreditAttribute[];
	summary?: CreditReportSummary;
	connectionStatus?: ConnectionStatus;
	updatedOn?: number;
	createdOn?: number;
}

// ============================================================================
// User Data Types
// ============================================================================

export interface UserData {
	userId: string;
	extUserId?: string;
	connectionId?: string;
	connectionStatus?: string;
	networkToken?: string;
	profile: UserProfile;
}

export type ConnectDataStatusType = "SUCCESS" | "ERROR";

export interface ConnectDataStatus {
	status: ConnectDataStatusType;
	/**
	 * 2000 — success, credit report and liability data returned
	 * 4040 — user connected, but no existing credit report was found
	 * 4030 — user connected, but no data returned (account not configured)
	 * 5000 — user connected, but credit report retrieval failed
	 */
	statusCode: number;
}

/** Credit report and liability data, shared by hydrated reads and connect snapshots. */
export interface UserDebtProfileData {
	autoLoanSummary?: LoanSummary;
	homeLoanSummary?: LoanSummary;
	personalLoanSummary?: LoanSummary;
	miscellaneousLiabilitySummary?: LoanSummary;
	creditCardSummary?: CreditCardSummary;
	studentLoanSummary?: StudentLoanSummary;
	creditReports?: CreditReport[];
	homeLoans?: HomeLoan[];
	autoLoans?: AutoLoan[];
	personalLoans?: PersonalLoan[];
	studentLoans?: StudentLoan[];
	miscellaneousLiabilities?: MiscellaneousLiability[];
	creditCards?: CreditCard[];
}

/** User data returned by `connect.networkToken`, hydrated when `include` is used. */
export interface ConnectNetworkTokenData extends UserData, UserDebtProfileData {
	createdOn?: number;
	updatedOn?: number;
	/** Present when `include: ["CREDIT_REPORT"]` — outcome of the snapshot lookup */
	dataStatus?: ConnectDataStatus;
}

export interface HydratedUserData extends UserDebtProfileData {
	userId: string;
	extUserId?: string;
	isBorrower?: boolean;
	isChampion?: boolean;
	networkToken?: string;
	updatedOn: number;
	createdOn: number;
	profile: UserProfile;
}

// ============================================================================
// User Management API Types
// ============================================================================

export type UnmaskField = "accountNumber" | "ssn";

export type GetUserInput = ({ userId: string } | { extUserId: string }) & {
	/** Sensitive fields to return unmasked. Masked unless listed. */
	unmask?: UnmaskField[];
};

// ============================================================================
// Response Convenience Types
// ============================================================================

export type ConnectPreverifiedPhoneResponse = SpinwheelResponse<UserData>;
export type ConnectNetworkTokenResponse =
	SpinwheelResponse<ConnectNetworkTokenData>;
export type GetUserResponse = SpinwheelResponse<HydratedUserData>;

// ============================================================================
// Debt Profile API Types
// ============================================================================

export interface FetchDebtProfileOptions {
	/** Filter by liability type */
	liabilityType?: LiabilityType;
	/** Credit report configuration */
	creditReport?: {
		/** Credit bureau source. Defaults to bureau configured during onboarding. */
		sourceBureau?: CreditBureau;
		/** Type of credit report requested */
		type: CreditReportType;
	};
	/** Credit score configuration */
	creditScore?: {
		/** Credit bureau source. Defaults to bureau configured during onboarding. */
		sourceBureau?: CreditBureau;
		/** Scoring model to use */
		model: CreditScoreModel;
	};
}

// ============================================================================
// Vehicles API Types
// ============================================================================

export interface ParseLicensePlateInput {
	/** 5–8 characters */
	licensePlate: string;
	/** State that issued the plate */
	state: USStateCode;
}

export interface LicensePlateLookup {
	year: string;
	make: string;
	model: string;
	trim: string;
	vin: string;
	fuel: string;
	/** e.g. "2019 Ford Focus" */
	name: string;
	color: string;
	style: string;
	engine: string;
	driveType: string;
	transmission: string;
}

export type ParseLicensePlateResponse = SpinwheelResponse<LicensePlateLookup>;

export interface ParseVinInput {
	/** 11–17 characters */
	vin: string;
}

/** Free text — Spinwheel defines no enums and casing varies. */
export interface VinLookupEngineDriveTrain {
	engineType: string;
	driveTrain: string;
	transmission: string;
}

export interface VinLookup {
	vin: string;
	year: string;
	make: string;
	model: string;
	trim: string;
	/** e.g. "SE 4dr Sedan" */
	trimDescription: string;
	bodyType: string;
	msrp: number;
	/** e.g. "Import" */
	domesticOrImport: string;
	engineDriveTrain: VinLookupEngineDriveTrain;
}

export type ParseVinResponse = SpinwheelResponse<VinLookup>;

export interface GetMakesInput {
	/** A year from `getYears()`, converted to a number */
	year: number;
}

export interface GetModelsInput extends GetMakesInput {
	make: string;
}

export interface GetTrimsInput extends GetModelsInput {
	model: string;
}

/** A single entry mapping trim ID to trim name, e.g. `{ "1234567": "SE 4dr Sedan" }`. */
export type VehicleTrim = Record<`${number}`, string>;

export type GetYearsResponse = SpinwheelResponse<string[]>;
export type GetMakesResponse = SpinwheelResponse<string[]>;
export type GetModelsResponse = SpinwheelResponse<string[]>;
export type GetTrimsResponse = SpinwheelResponse<VehicleTrim[]>;
