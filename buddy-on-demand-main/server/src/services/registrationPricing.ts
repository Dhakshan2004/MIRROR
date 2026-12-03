export const REGISTRATION_FEE_INR = 150;

export function calculateRegistrationAmount(
  events: readonly { members: readonly { name: string }[] }[],
): number {
  const participants = new Set<string>();
  for (const event of events) {
    for (const member of event.members) {
      const normalizedName = member.name.trim().replace(/\s+/g, ' ').toLowerCase();
      if (normalizedName) participants.add(normalizedName);
    }
  }

  return participants.size * REGISTRATION_FEE_INR;
}
