import type { ILoginUserPayloadExample } from "./example.interface.js";

// business logic and database queries live here
const createExample = async (payload: ILoginUserPayloadExample) => {
	return { email: payload.email };
};

export const ExampleService = {
	createExample,
};
