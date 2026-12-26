import { Fraunces, Nunito, Pacifico } from "next/font/google";

/* Only for the things on the table, so they load with this page and nowhere else. */
export const classic = Fraunces({ subsets: ["latin"], weight: "600", preload: false });
export const soft = Nunito({ subsets: ["latin"], weight: "900", preload: false });
export const script = Pacifico({ subsets: ["latin"], weight: "400", preload: false });
