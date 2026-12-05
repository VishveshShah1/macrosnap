// What Settings needs from publik.ts. account.web.ts stands in on the web build, which has no publik sign-in.
export { countUseOn, setCountUse, signOut } from './publik';

/** Settings shows its publik card only where the gate runs. */
export const PUBLIK_ON = true;
