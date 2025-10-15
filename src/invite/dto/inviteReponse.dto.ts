import { UserRole } from "@prisma/client";

export class InviteValidationResponse {
  readonly isValid: boolean;
  readonly email: string;
  readonly role: UserRole;
  readonly corporationId: string;
}