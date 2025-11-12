import { UserRole } from "@prisma/client";

export class InviteValidationByEmailResponse {
  readonly isValid: boolean;
  readonly email: string;
  readonly role: UserRole;
  readonly corporationId: string;
}
export class InviteValidationByWhatsappResponse{
  readonly isValid: boolean;
  readonly role: UserRole;
  readonly corporationId: string;
}