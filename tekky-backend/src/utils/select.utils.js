// The only user fields that other people may see. Never return a whole user row:
// it holds the password hash and the email address.
export const publicUser = { id: true, name: true, username: true, avatarUrl: true };

export function pageSize(value) {
  const limit = parseInt(value, 10) || 10;
  return Math.min(Math.max(limit, 1), 50);
}
