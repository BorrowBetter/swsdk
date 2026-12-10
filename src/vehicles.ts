import type {
	GetMakesInput,
	GetMakesResponse,
	GetModelsInput,
	GetModelsResponse,
	GetTrimsInput,
	GetTrimsResponse,
	GetYearsResponse,
	ParseLicensePlateInput,
	ParseLicensePlateResponse,
	ParseVinInput,
	ParseVinResponse,
	SpinwheelClients,
	SpinwheelRequestOptions,
} from "./types";

/**
 * Vehicles API — Marketplace Data > Vehicles
 */
export class VehiclesAPI {
	constructor(private clients: SpinwheelClients) {}

	/**
	 * Look up vehicle details (year, make, model, trim, VIN, ...) by license plate and state.
	 *
	 * @see https://docs.spinwheel.io/reference/parse-license-plate
	 */
	async parseLicensePlate(
		input: ParseLicensePlateInput,
		requestOptions?: SpinwheelRequestOptions,
	): Promise<ParseLicensePlateResponse> {
		const licensePlate = encodeURIComponent(input.licensePlate);

		return this.clients.client
			.get(
				`v1/md/vehicles/licensePlate/${licensePlate}/state/${input.state}`,
				requestOptions,
			)
			.json<ParseLicensePlateResponse>();
	}

	/**
	 * Look up vehicle details (year, make, model, trim, MSRP, drivetrain, ...) by VIN.
	 *
	 * @see https://docs.spinwheel.io/reference/parse-vin
	 */
	async parseVin(
		input: ParseVinInput,
		requestOptions?: SpinwheelRequestOptions,
	): Promise<ParseVinResponse> {
		const vin = encodeURIComponent(input.vin);

		return this.clients.client
			.get(`v1/md/vehicles/vin/${vin}`, requestOptions)
			.json<ParseVinResponse>();
	}

	/**
	 * List model years. Step 1 of a manual year → make → model → trim picker.
	 *
	 * @see https://docs.spinwheel.io/reference/get-years
	 */
	async getYears(
		requestOptions?: SpinwheelRequestOptions,
	): Promise<GetYearsResponse> {
		return this.clients.client
			.get("v1/md/vehicles", requestOptions)
			.json<GetYearsResponse>();
	}

	/**
	 * List makes for a year.
	 *
	 * @see https://docs.spinwheel.io/reference/get-makes
	 */
	async getMakes(
		input: GetMakesInput,
		requestOptions?: SpinwheelRequestOptions,
	): Promise<GetMakesResponse> {
		return this.clients.client
			.get(`v1/md/vehicles/year/${input.year}`, requestOptions)
			.json<GetMakesResponse>();
	}

	/**
	 * List models for a year and make.
	 *
	 * @see https://docs.spinwheel.io/reference/get-models
	 */
	async getModels(
		input: GetModelsInput,
		requestOptions?: SpinwheelRequestOptions,
	): Promise<GetModelsResponse> {
		const make = encodeURIComponent(input.make);

		return this.clients.client
			.get(`v1/md/vehicles/year/${input.year}/make/${make}`, requestOptions)
			.json<GetModelsResponse>();
	}

	/**
	 * List trims for a year, make, and model.
	 *
	 * @see https://docs.spinwheel.io/reference/get-trims
	 */
	async getTrims(
		input: GetTrimsInput,
		requestOptions?: SpinwheelRequestOptions,
	): Promise<GetTrimsResponse> {
		const make = encodeURIComponent(input.make);
		const model = encodeURIComponent(input.model);

		return this.clients.client
			.get(
				`v1/md/vehicles/year/${input.year}/make/${make}/model/${model}`,
				requestOptions,
			)
			.json<GetTrimsResponse>();
	}
}
