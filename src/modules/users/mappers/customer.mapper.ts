import { Address } from "../../../shared/schemas/address.schema";
import { formatJoinedDate, getInitials } from "../../../shared/utils/name.util";
import { UserDocument } from "../../auth/schemas/user.schema";
import { CustomerAddressResponseDto, CustomerResponseDto } from "../dto";

function mapAddress(address?: Address): CustomerAddressResponseDto | undefined {
  if (!address) {
    return undefined;
  }

  return {
    firstName: address.firstName,
    lastName: address.lastName,
    street: address.street,
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: address.country,
    phone: address.phone,
    email: address.email,
  };
}

export function mapCustomerResponse(user: UserDocument): CustomerResponseDto {
  const address = user.shippingAddress ?? user.billingAddress;

  return {
    id: user._id.toString(),
    name: user.name,
    initial: getInitials(user.name),
    email: user.email,
    phone: user.phone ?? "",
    avatarUrl: user.avatarUrl,
    ordersCount: user.ordersCount ?? 0,
    totalSpent: user.totalSpent ?? 0,
    joinedDate: formatJoinedDate(user.createdAt),
    address: mapAddress(address),
    billingAddress: mapAddress(user.billingAddress),
    shippingAddress: mapAddress(user.shippingAddress),
    segment: user.segment,
    isActive: user.isActive,
  };
}
