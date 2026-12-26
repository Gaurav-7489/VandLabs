/* One made-up week of a made-up shop: sixty orders. The opening scene counts them three ways, and the reader then asks them questions.
   Every number on the page is counted from this list. */
export type Order = { day: number; from: number; again: boolean; paid: boolean; left: boolean };
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const CHANNELS = ["Website", "Shop", "Phone", "Email"];

// day, channel (Website, Shop, Phone, Email), New or Returning customer, paid, has left
export const ORDERS: Order[] = "0SN11 0WR11 0WN11 0WR11 0WR11 0WN01 0SR01 1WN11 1ER11 1WR11 1PR11 1WR11 1SN11 1SR10 1WR10 2WR11 2PR11 2SR11 2ER11 2WN11 2ER11 2SR11 2ER01 2PN01 2EN01 3WR11 3SR11 3EN11 3WR11 3SN11 3SR11 3SR11 3WR11 3WN11 3WR11 3SR11 3WR10 3PR01 4PN11 4SR11 4WR11 4WN11 4SR11 4SN11 4SR11 4WN11 4WN11 4PR00 4PN00 4WN01 4PR00 5SN11 5WN11 5WN11 5WN11 5PR01 5PR00 6WR11 6SR11 6PR00"
  .split(" ")
  .map((s) => ({ day: Number(s[0]), from: "WSPE".indexOf(s[1]), again: s[2] === "R", paid: s[3] === "1", left: s[4] === "1" }));

export const count = (f: (o: Order) => boolean) => ORDERS.filter(f).length;
