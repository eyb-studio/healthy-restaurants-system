/**
 * The super key gates the `/demos` control panel. Set via
 * `NEXT_PUBLIC_SUPER_KEY` in `.env.local`. If unset, `/demos` stays blank.
 */
export const SUPER_KEY: string | undefined =
  process.env.NEXT_PUBLIC_SUPER_KEY || undefined
