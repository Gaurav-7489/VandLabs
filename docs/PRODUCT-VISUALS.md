# Pictures on the product pages

Everything in `public/images/products/`, and what the pages claim with it. The older screens in
`public/images/automotive/` (home page and Work page) are described in [AUTOMOTIVE-VISUALS.md](AUTOMOTIVE-VISUALS.md).

## Screens (`screen-*`, `card-*`)

Captures of the three products running locally on 26 December 2026, from these versions:

| Folder | Repository | Commit |
| --- | --- | --- |
| `automotive/` | Gaurav-7489/automobile_engine_used_cars | `e7e5a71` |
| `organizational/` | Gaurav-7489/vandlabs-intelligence | `8a2d6eb` |
| `sales-buddy/` | Gaurav-7489/sales_ai | `1f64161` |

`-light` and `-dark` are the product's own themes; Sales Buddy has one look. `card-*` files are pieces of a screen.

- **Every record is sample data.** The dealership is "VLuce Motor House (sample)". The company in Organizational
  Intelligence and Sales Buddy is "Northwind", which does not exist. People, cars, prices and dates are invented.
- **Every figure on them was worked out by the product** from that sample data (cost, minimum price, profit, risks,
  scores). None of them is a result of a real customer.
- **Dates:** the cards that tell the car's story were captured with the clock set to each of its days.
- **Northwind has its own brochure** because the one that ships with Sales Buddy lists VandLabs services and prices.
- **Masked:** the middle digits of the sample phone numbers in Sales Buddy. Nothing else was changed.

To renew a picture, run the product with sample data, capture it at 1600 × 1000 (screens) or at double size (cards),
save it as WebP under the same name, and check the words around it in `lib/content.ts`. Red underlines on
`/products` are placed in percent of the picture (`productRules`), so they need measuring again.

## The car and its places (`automotive/`)

| Files | Made from |
| --- | --- |
| `car-*`, `rim-*`, `spin-*`, `street-*`, `road-*` | One photograph, [Unsplash 1502877338535-766e1452684a](https://images.unsplash.com/photo-1502877338535-766e1452684a). The car was cut out, its wheels were made to turn, and the street behind it was filled in. Number plate not visible. |
| `place-workshop-*` | Unsplash 1530046339160-ce3e530c7d2f (day), 1486006920555-c77dcf18193c (night) |
| `place-city-*` | Unsplash 1480714378408-67cf0d13bc1b (day), 1444723121867-7a241cacace9 (night) |
| `place-road-*` | Unsplash 1464822759023-fed622ff2c3b (day), 1506905925346-21bda4d32df4 (night) |
| `place-dawn-*` | Unsplash 1507525428034-b723cf961d3e (day), 1495616811223-4d98c6e9c869 (night) |
| `brick`, `moon`, and `organizational/linen` | Drawn by a script from noise, no photograph |

The cars on the sample dealership's screens are Unsplash photographs too: 1494976388531-d1058494cdd8,
1503376780353-7e6692767b70, 1511919884226-fd3cad34687c, 1519641471654-76ce0107ad1b, 1542362567-b07e54358753,
1555215695-3004980ad54e, 1568605117036-5fe5e7bab0b7, 1580273916550-e323be2ae537, 1603584173870-7f23fdae1b7a,
1606664515524-ed2f786a0bd6, 1614162692292-7ac56d7f7f1e, 1618843479313-40f8afb4b4d8.

All are used under the [Unsplash license](https://unsplash.com/license) as illustration. They do not show
VandLabs, its customers or their cars.

## The parts a visitor can try

These follow each product's own rules, copied from its code, and run in the browser. Nothing is sent anywhere.

| Page | File | Rules in the product |
| --- | --- | --- |
| Automotive: "What if it doesn’t sell?" | `lib/products-stock.ts` | stock ageing and review prompts (`stock-model.ts`) |
| Organizational: "Move a date" | `lib/products-rules.ts` | risk rules (`rules.py`) |
| Sales Buddy: "Now you be the customer" | `lib/products-aria.ts` | offline answers (`agent.py`, `knowledge.py`, `compliance.py`) |

If the rules change in a product, change them here as well. `tests/unit/products.test.ts` holds a few known cases.

## What is not claimed

What each product can and cannot do today is in `carDarkRooms`, `carPlanned`, `orgStand`, `callStand` and
`productStand` in `lib/content.ts`: accounts that are still needed, parts that are planned, and that
Organizational Intelligence is not hosted for customers. Update those lines when that changes.
