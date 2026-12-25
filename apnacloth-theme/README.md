# apnaCloth theme

The Shopify theme for apnaCloth, an online clothing store. It is written in Liquid, CSS and plain JavaScript, and started from Shopify's Skeleton theme. There is no build step: the files you edit are the files Shopify uses.

**New to the code?** Read [CODE_GUIDE.md](CODE_GUIDE.md). It explains every file, how the code works and how to make common changes.

- [Run the theme](#run-the-theme)
- [Folders](#folders)
- [How a page is built](#how-a-page-is-built)
- [Pages and their files](#pages-and-their-files)
- [How each feature works](#how-each-feature-works)
- [CSS files](#css-files)
- [Snippets](#snippets)
- [Where to change things](#where-to-change-things)
- [Code rules](#code-rules)
- [Before the store opens](#before-the-store-opens)

## Run the theme

You need [Shopify CLI](https://shopify.dev/docs/api/shopify-cli) and access to the store. Run these commands inside the `apnacloth-theme` folder:

```bash
shopify theme dev      # preview at http://127.0.0.1:9292
shopify theme check    # find mistakes in the code
```

If the preview shows "Upload Errors" or a 502 page, reload it. If that does not help, stop `shopify theme dev` and start it again.

## Folders

| Folder | What is inside |
| --- | --- |
| `layout/` | The frame around every page: `<head>`, header, footer, CSS and JavaScript |
| `templates/` | One file for each type of page. It lists the sections on that page |
| `sections/` | The large parts of a page, for example the hero or the product page |
| `snippets/` | Small parts used in many places, for example the product card and icons |
| `blocks/` | Two simple blocks (group, text) for the "Custom section" in the theme editor |
| `assets/` | CSS and JavaScript files |
| `locales/` | All text: `en.default.json` for the website, `en.default.schema.json` for the theme editor |
| `config/` | Theme settings: `settings_schema.json` is the list, `settings_data.json` holds the saved values |

## How a page is built

This example shows the home page. Every other page works the same way.

```mermaid
flowchart TD
  A[Customer opens the home page] --> B[templates/index.json<br>lists the sections]
  B --> C[sections/hero.liquid, bestsellers.liquid ...]
  C --> D[snippets/product-card.liquid]
  D --> E[snippets/price, rating, add-to-bag, icon-wishlist]
  C --> F[layout/theme.liquid<br>adds header, footer, CSS and JavaScript]
  F --> G[Finished page]
```

`layout/theme.liquid` loads these on every page:

- **CSS:** `common.css` first and `responsive.css` last
- **JavaScript:** `locomotive-scroll.min.js`, `common.js`, `bag.js`, `wishlist.js`, `search.js`
- **Page parts:** header, footer, the "added to bag" box (`bag-notice`) and the mobile bottom menu (`bottom-nav`)

The password page uses its own smaller frame, `layout/password.liquid`. The gift card page, `templates/gift_card.liquid`, is a complete page without a frame.

## Pages and their files

| Page | Template | Section | Own CSS and JavaScript |
| --- | --- | --- | --- |
| Home | `index.json` | See the next table | See the next table |
| Category | `collection.json` | `collection` | `section-collection.css`, `section-collection.js` |
| Product | `product.json` | `product`, `related-products` | `section-product.css`, `section-product.js`, `section-related-products.js` |
| Bag | `cart.json` | `cart` | `section-cart.css`, `section-cart.js` |
| Search results | `search.json` | `search` | `section-search.css` |
| Wishlist | `search.wishlist.json` | `wishlist` | `section-search.css` |
| Track order | `search.track-order.json` | `track-order` | `section-page.css` |
| All categories | `list-collections.json` | `collections` | `section-search.css` |
| Normal page | `page.json` | `page` | `section-page.css` |
| Contact | `page.contact.json` | `contact` | `section-page.css`, `section-contact.css` |
| Festive Sale | `page.festive-sale.json` | `hero`, `category-tiles`, `offer-cards`, `countdown`, `faq` | `section-offer-cards.css`, `section-offer-cards.js`, `section-countdown.css`, `section-countdown.js`, `section-faq.css` |
| Blog | `blog.json` | `blog` | `section-page.css` |
| Blog article | `article.json` | `article` | `section-page.css` |
| Password | `password.json` | `password` | `section-page.css` |
| Page not found | `404.json` | `404` | None (uses `common.css`) |

The home page has these sections, from the `sections/` folder:

| Section | What it shows | CSS |
| --- | --- | --- |
| `hero` | Large first banner | `section-hero.css` |
| `category-tiles` | Links to categories | `section-category-tiles.css` |
| `price-boxes` | Links by price | `section-price-boxes.css` |
| `bestsellers` | Product cards from one collection | `common.css` |
| `promo-banners` | Men and women banners | `section-promo-banners.css` |
| `trust-bar` | Short delivery and payment facts | `section-trust-bar.css` |

The header (`header.liquid`, `section-header.css`) and footer (`footer.liquid`, `section-footer.css`) are added by `header-group.json` and `footer-group.json`.

## How each feature works

JavaScript finds HTML by `data-` attributes, such as `data-bag-form`. If you remove or rename one in Liquid, change it in the JavaScript file too.

### Add to bag

Files: `snippets/add-to-bag.liquid` → `assets/bag.js` → `snippets/bag-notice.liquid`

1. The customer clicks **Add to bag**.
2. `bag.js` sends the product to Shopify (`/cart/add.js`).
3. It reads the bag again. If the bag holds more than the stock, it lowers the quantity.
4. It updates the number on the bag icon and shows the "added" box for 6 seconds.

Without JavaScript, the button opens the bag page.

### Bag page

Files: `sections/cart.liquid`, `assets/section-cart.js`

1. The customer presses + or −, types a quantity, or presses **Remove**.
2. The script waits 350 ms, so several fast clicks become one request.
3. It sends the new quantity to Shopify (`/cart/change.js`).
4. It loads the section again and replaces the old HTML, so prices always come from Shopify.

### Filter, sort and load more

Files: `sections/collection.liquid`, `snippets/filter-sidebar.liquid`, `snippets/sort-menu.liquid`, `assets/section-collection.js`

1. The customer picks a filter or a sort order, or presses **Load more**.
2. The script asks Shopify for only this section, with the new choice in the link.
3. It replaces the parts marked `data-update`.
4. It changes the page address, so the Back button and shared links work.

On mobile, the filters open as a full-screen pop-up. The list of filters comes from Shopify's Search & Discovery app.

### Size and colour on the product page

Files: `snippets/product-options.liquid`, `assets/section-product.js`

1. The customer chooses a size or colour.
2. The script loads the product section for that choice.
3. It replaces the photos, price, options and buttons.
4. It adds `?variant=` to the page address, so the link opens the same choice.

### Buy now

File: `snippets/add-to-bag.liquid`, with `show_buy_now: true` on the product page

Shopify makes this button (`payment_button`). It opens the checkout with only this product, and the bag stays the same. It is not shown when the product is sold out.

### You may also like

Files: `sections/related-products.liquid`, `assets/section-related-products.js`

1. The product page opens with this section empty.
2. The script asks Shopify for up to 4 similar products.
3. It puts the product cards on the page. If Shopify has no suggestions, nothing is shown.

To choose the products yourself, use Shopify's Search & Discovery app.

### Search

Files: `assets/search.js`, `sections/predictive-search.liquid`, `sections/search.liquid`

1. The customer types 2 or more letters.
2. The script waits 250 ms, then shows up to 4 products under the search box.
3. Pressing Enter opens the results page, with 12 products on each page.

### Wishlist

Files: `assets/wishlist.js`, `sections/wishlist.liquid`, `templates/search.wishlist.json`

1. Pressing a heart saves the product id in the browser (`localStorage`, key `apnacloth-wishlist`).
2. The wishlist page asks Shopify's search for those ids and shows the products.

It keeps up to 50 products, newest first. The list stays in one browser: it does not follow the customer to another phone or computer.

### Track order

Files: `sections/track-order.liquid`, `templates/search.track-order.json`

The page opens at `/search?view=track-order`. It tells the customer to log in or to use the link in the order email, and gives contact buttons. Shopify keeps the order status, so the theme does not show it.

### Menus and dropdowns

Files: `snippets/header-menu-links.liquid`, `snippets/menu-category.liquid`, `snippets/account-menu.liquid`, `assets/common.js`

- A button with `data-dropdown-toggle` opens the box named in its `aria-controls`.
- Escape or a click outside closes it.
- A menu link with more links under it becomes a dropdown. A link named "Sale" is red.

`common.js` also starts smooth scrolling (Locomotive Scroll).

### Festive Sale page

Files: `templates/page.festive-sale.json`, `sections/offer-cards.liquid`, `sections/countdown.liquid`, `sections/faq.liquid`

- Make a page in **Online Store > Pages** and choose the `festive-sale` template. Until this theme is live, open it with `?view=festive-sale`.
- **Offer cards:** "Copy code" puts the code on the clipboard. Every code must also be made in **Discounts**, or checkout says it is not valid.
- **Countdown:** write the end like `2026-12-31 23:59`. Liquid adds the store time zone, so every visitor counts to the same moment. After the end it shows the "sale has ended" text. A wrong date hides the section.
- **Questions:** `<details>` opens and closes each answer, without JavaScript.
- Category tiles have an optional title. Empty means "Shop by category".

## CSS files

| File | What it holds |
| --- | --- |
| `common.css` | Variables, basic styles and parts used on many pages, such as buttons and product cards |
| `section-*.css` | Styles for one section or a small group of pages. Loaded only where needed |
| `responsive.css` | All screen-size rules: tablet (1024px and smaller), mobile (767px and smaller) and touch screens |

## Snippets

| Snippet | What it does | Used in |
| --- | --- | --- |
| `product-card` | Photo, rating, heart, name, price and sizes | Bestsellers, category, search, wishlist |
| `price` | Price, MRP and discount | Product card, product, bag |
| `rating` | Star rating. Hidden until a reviews app saves ratings | Product card, product |
| `add-to-bag` | "Add to bag" or "Sold out" button | Product card, product |
| `product-options` | Size and colour choices | Product |
| `breadcrumb` | Home › Men › T-shirts | Category, product |
| `filter-sidebar`, `filter-chip`, `sort-menu` | Filters, filters in use, sort menu | Category |
| `header-menu-links`, `menu-category` | Main menu and its dropdowns | Header |
| `account-menu` | Log in, orders, wishlist and help | Header |
| `bag-notice` | "Added to bag" box | Every page with the main frame |
| `bottom-nav` | Mobile bottom menu | Every page with the main frame |
| `css-variables` | Loads the font picked in Theme settings | Layouts, gift card |
| `meta-tags` | Page title, description and sharing information | Layouts, gift card |
| `icon-*` | One icon in each file | Many places |

## Where to change things

### In the theme editor, without code

| To change | Go to |
| --- | --- |
| Font | Theme settings > Typography |
| Browser tab icon | Theme settings > Browser tab |
| WhatsApp number and email | Theme settings > Contact |
| Delivery days and free delivery amount | Theme settings > Delivery |
| Main menu | Header > Menu |
| Footer links | Footer |
| Home banners: photos, text and links | Home page > Hero, Promo banners |
| Category tiles and bestsellers | Home page > that section |
| Category shortcuts above the products | Category page > Collection |
| Size chart | Product page > Product |

The delivery settings only change the text on the website. Set the real delivery charges in Shopify admin under **Settings > Shipping and delivery**.

If a home page link is empty, it opens the collection with the handle `men` or `women`. If there is no such collection, it opens all products.

### In Shopify admin

| To show | Add |
| --- | --- |
| Fabric, fit, sleeve and wash care | Product metafields `custom.fabric`, `custom.fit`, `custom.sleeve`, `custom.wash_care` |
| Star ratings | A reviews app that saves `reviews.rating` and `reviews.rating_count` |
| Policy links in the footer | Policies in **Settings > Policies** |
| Filters | Filters in the Search & Discovery app |
| Codes on the Festive Sale page | The same codes in **Discounts** |

### In the code

| To change | File |
| --- | --- |
| Colours, text sizes, spacing, round corners | `:root` at the top of `assets/common.css` |
| Sizes on tablet and mobile | `assets/responsive.css` |
| Any text on the website | `locales/en.default.json` |

Main colours: black `#121212`, grey text `#595959`, white `#ffffff`, light box `#f5f5f4`, green `#147a45` for discounts, red `#d0121f` for sale and sold out.

## Code rules

- Use the variables in `common.css`. Do not write colours or sizes by hand.
- Look for an existing snippet or class before making a new one.
- Put all screen-size rules in `responsive.css`.
- Name classes in BEM style: `product-card__name`, `btn--primary`.
- No inline styles, and no `!important` unless there is no other way.
- Put website text in `locales/en.default.json`, not in Liquid.
- Start every snippet with a `{% doc %}` comment that says what it does.
- Make buttons and links at least 44px high on touch screens, and usable with a keyboard.
- Run `shopify theme check` before you commit.

## Before the store opens

**Products and menus**

- [ ] Set sample products to draft: snowboards, ski wax, gift card and the first test product
- [ ] Correct the Hoodie, Cardigan, coat and jacket photos
- [ ] Create the Men, Women, Sale and category collections
- [ ] Correct the misspelled links in the main menu, then pick the menu in Header

**Text and settings**

- [ ] Fill in the Delivery and Contact settings
- [ ] Write the refund, shipping and terms policies
- [ ] Add the store description in **Online Store > Preferences**

**Payment and delivery**

- [ ] Turn on cash on delivery and set the delivery charges

**Still to test**

- [ ] A full test order, including checkout and payment
- [ ] Customer log in
- [ ] Sending the contact form
- [ ] Opening the store with its password
- [ ] Page speed on the live store
