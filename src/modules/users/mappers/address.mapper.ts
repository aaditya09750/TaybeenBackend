import { AddressInputDto } from "../dto";

export function mapAddressInputToSchema(input: AddressInputDto) {
  return {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    street: input.streetAddress.trim(),
    city: input.city.trim(),
    state: input.stateProvince.trim(),
    postalCode: input.postalCode.trim(),
    country: input.country.trim(),
    phone: input.phone.trim(),
    email: input.email.toLowerCase().trim(),
  };
}
