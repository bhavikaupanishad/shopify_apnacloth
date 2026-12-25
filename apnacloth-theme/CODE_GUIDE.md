# ApnaCloth code guide

This guide explains every file in the theme, how the files work together, and where to make a change. You do not need to have read the code before. You only need basic HTML, CSS and JavaScript.

For a short overview, read [README.md](README.md).

**Parts of this guide**

1. [The main idea](#1-the-main-idea)
2. [Liquid in 5 minutes](#2-liquid-in-5-minutes)
3. [What happens when a page opens](#3-what-happens-when-a-page-opens)
4. [I want to change something](#4-i-want-to-change-something)
5. [Every file, folder by folder](#5-every-file-folder-by-folder)
6. [How the JavaScript works](#6-how-the-javascript-works)
7. [Change the code safely](#7-change-the-code-safely)
8. [When something is wrong](#8-when-something-is-wrong)
9. [Words used in this guide](#9-words-used-in-this-guide)

**Where to start:** read parts 1 to 3 once. After that, use part 4 when you want to change something, and part 5 when you open a file you do not know.

## 1. The main idea

Four things work together:

| Thing          | Its job                                                      | Example                                                   |
| -------------- | ------------------------------------------------------------ | --------------------------------------------------------- |
| **Shopify**    | Keeps the products, prices, stock, bag, orders and customers | The price ₹799 is saved in Shopify admin, not in the code |
| **Liquid**     | Takes that data and makes the HTML                           | `{{ product.title }}` becomes `Navy hoodie`               |
| **CSS**        | Makes the HTML look right                                    | Colours, spacing, mobile layout                           |
| **JavaScript** | Changes the page without opening it again                    | Add to bag, filters, search                               |

Liquid runs on Shopify's computer, **before** the page reaches the customer. JavaScript runs in the customer's browser, **after** the page has opened.

So the theme never calculates stock or the bag total. It asks Shopify and shows the answer.

## 2. Liquid in 5 minutes

| Code                                                        | Meaning                                                        |
| ----------------------------------------------------------- | -------------------------------------------------------------- |
| `{{ product.title }}`                                       | Print a value                                                  |
| `{% if product.available %} ... {% endif %}`                | Show this only when it is true                                 |
| `{% for product in collection.products %} ... {% endfor %}` | Repeat this for every product                                  |
| `{% assign sort_by = collection.sort_by %}`                 | Save a value with a name                                       |
| `{% render 'price', price: product.price %}`                | Put the file `snippets/price.liquid` here and give it a price  |
| `{{ 'cart.title' \| t }}`                                   | Print text from `locales/en.default.json`                      |
| `{{ price \| money_without_trailing_zeros }}`               | Change how a value looks: `79900` becomes `₹799`               |
| `{{ 'common.css' \| asset_url }}`                           | Link to a file in `assets/`                                    |
| `{% comment %} ... {% endcomment %}`                        | A note for developers. Customers never see it                  |
| `{% doc %} ... {% enddoc %}`                                | A note at the top of a snippet: what it does and what it needs |
| `{% schema %} ... {% endschema %}`                          | The settings this section shows in the theme editor            |

The sign `|` is called a filter. It takes the value on its left and changes it.

Shopify saves prices without a decimal point: ₹799.00 is saved as `79900`. This is why you see `times: 100` and `divided_by: 100` in some files.

**Real example: `snippets/price.liquid`**

```liquid
{% liquid
  assign discount = 0
  if compare_at_price > price
    assign discount = compare_at_price | minus: price | times: 100 | divided_by: compare_at_price
  endif
%}
```

In words: start with no discount. If the old price is higher than the price now, calculate the percentage. For example, old price ₹1000 and price ₹800 gives 20. The HTML below this code shows "20% off" only when the discount is more than 0.

## 3. What happens when a page opens

Example: a customer opens a product.

| Step | File                                                                       | What it does                                                                     |
| ---- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1    | `templates/product.json`                                                  | Shopify opens this file. It says: show the section `product`                     |
| 2    | `sections/product.liquid`                                                  | Makes the main part: photos, title, price, sizes, buttons                        |
| 3    | `snippets/price.liquid`, `product-options.liquid`, `add-to-bag.liquid` ... | The section uses these for its small parts                                       |
| 4    | `layout/theme.liquid`                                                      | Puts the result between the header and the footer, at `{{ content_for_layout }}` |
| 5    | `assets/common.css`, `section-product.css`, `responsive.css`               | Style the page                                                                   |
| 6    | `assets/section-product.js`                                                | Waits for the customer to choose a size or colour                                |

Every page follows the same path: **template → section → snippets → layout → CSS → JavaScript**.

To find the file for any page:

1. Look at the page type. A product page uses `templates/product.json`.
2. Open that template and read `"type"`. That is the section name.
3. Open `sections/` + that name + `.liquid`.

## 4. I want to change something

First check the theme editor (**Online Store > Themes > Customize**). Photos, banner text, links, font, WhatsApp number, email and delivery days are there, so you do not need code.

For the rest, open the file and search for the words in the second column.

### Look

| I want to change                        | File and what to search for                    | What to do                                                                         |
| --------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| Colour of buttons                       | `assets/common.css`, `--color-primary:`        | Change `#121212`. It changes on the whole website                                  |
| Colour of a black button on mouse over  | `assets/common.css`, `--color-primary-hover:`  | Change the colour code                                                             |
| Movement on mouse over                  | `assets/common.css`, `--hover-`                | `lift` moves buttons, `zoom` grows photos, `slide` moves arrows                    |
| Colour of text                          | `assets/common.css`, `--color-text:`           | Change the colour code                                                             |
| Colour of sale and sold out             | `assets/common.css`, `--color-danger:`         | Change the colour code                                                             |
| Text size                               | `assets/common.css`, `--font-size-`            | `base` is normal text, `heading` is section titles, `hero` is the large home title |
| Text size on mobile                     | `assets/responsive.css`, `--font-size-`        | Change it inside the 767px part                                                    |
| Round corners                           | `assets/common.css`, `--radius-`               | Smaller number means less round                                                    |
| Width of the website                    | `assets/common.css`, `--container-width:`      | Now 1200px                                                                         |
| Products in one row on a laptop         | `assets/common.css`, `.grid--4` and `.grid--3` | Category uses 3. Search, wishlist and bestsellers use 4                            |
| Products in one row on tablet or mobile | `assets/responsive.css`, `.grid--`             | Change the columns there                                                           |
| Look of the policy pages                | `assets/common.css`, `.shopify-policy`         | Width, title and heading sizes. The policy text is in **Settings > Policies**      |

### Text

| I want to change                             | File and what to search for                                        | What to do                                                          |
| -------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| "Add to bag"                                 | `locales/en.default.json`, `add_to_bag`                            | Change only the right side: `"add_to_bag": "Add to bag"`            |
| Top line about delivery                      | `locales/en.default.json`, `top_bar`                               | Keep `{{ amount }}`. Shopify puts the number there                  |
| "Easy 7-day return & exchange"               | `locales/en.default.json`, `easy_returns`                          | Also change `returns` and `top_bar`, so all three say the same days |
| Short text in the footer                     | `locales/en.default.json`, `"about"`                               | Change the sentence                                                 |
| Any other text                               | `locales/en.default.json`                                          | Search for the words you see on the website                         |
| Logo text                                    | `sections/header.liquid` and `sections/footer.liquid`, `apnaCloth` | Change it in both files. The copyright line is in the text file     |
| Home, Categories, Account in the mobile menu | `snippets/bottom-nav.liquid`                                       | These three words are written in the file                           |

### Numbers

| I want to change                | File and what to search for                                                   | Now                                      |
| ------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------- |
| Products before "Load more"     | `sections/collection.liquid`, `paginate collection.products by 12`            | 12                                       |
| Products on each search page    | `sections/search.liquid`, `paginate search.results by 12`                     | 12                                       |
| Products in Bestsellers         | `sections/bestsellers.liquid`, `limit: 4`                                     | 4                                        |
| Products under the search box   | `assets/search.js`, `resources[limit]`                                        | 4                                        |
| "Only 3 left" message           | `sections/product.liquid`, `inventory_quantity <= 5`                          | Shown at 5 or fewer                      |
| Time the "added" box stays open | `assets/bag.js`, `6000`                                                       | 6000 means 6 seconds                     |
| Most products in a wishlist     | `assets/wishlist.js`, `MAX_PRODUCTS`, and `sections/wishlist.liquid`, `by 50` | 50. Keep both the same, and not above 50 |

### Change a price box on the home page

Open `sections/price-boxes.liquid`. Each box has the price in **two** places. Change both:

```liquid
<a class="price-box" href="{{ routes.all_products_collection_url }}?filter.v.price.lte=499">
  <span class="price-box__label">{{ 'home.under' | t }}</span>
  <span class="price-box__amount">₹499</span>
```

`filter.v.price.lte=499` means "price is 499 or less". It only works when the Price filter is on in the Search & Discovery app.

### Add a new product detail, for example "Neck"

1. In Shopify admin, open **Settings > Custom data** (it may be called **Metafields and metaobjects**), then **Products**. Add a "Single line text" definition with the key `custom.neck`.
2. In `sections/product.liquid`, find `detail_keys` and add the new name:

   ```liquid
   assign detail_keys = 'fabric,fit,sleeve,wash_care,neck' | split: ','
   ```

3. In `locales/en.default.json`, find `product_details` and add `"neck": "Neck"`. Put a comma after the line above it.
4. Open a product in Shopify admin and fill in the new field.

### Add a new colour dot in the filters, for example beige

1. In `assets/common.css`, next to the other swatches, add `--swatch-beige: #d9c7a3;`
2. In the same file, after `.swatch--maroon`, add:

   ```css
   .swatch--beige {
     background-color: var(--swatch-beige);
   }
   ```

3. In `snippets/filter-sidebar.liquid`, find `dot_colours` and add `beige` to the list.

The name must be the same as the colour name in Shopify, in small letters.

### Hide or move a part of the home page

In the theme editor, drag a section to move it, or press the eye to hide it. Use the eye and not **Remove section**: the home sections cannot be added again from the editor. If one was removed, take `templates/index.json` back from git.

## 5. Every file, folder by folder

How to read the "Change it?" column:

- **Yes**: normal to edit
- **Careful**: other files depend on it, so test after the change
- **No**: leave it alone

### layout/

| File              | What is inside                                                                                                                    | Change it?    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `theme.liquid`    | The frame of every page. Loads the CSS and JavaScript, then the header, the page, the footer, the "added" box and the mobile menu | Careful       |
| `password.liquid` | A smaller frame for the password page: no header and no footer                                                                    | Rarely needed |

In `theme.liquid`, never delete `{{ content_for_header }}` or `{{ content_for_layout }}`. Shopify needs both. The order of the files also matters: `common.css` is first and `responsive.css` is last, so the mobile rules win.

### templates/

A template is only a list of sections. The real HTML is in `sections/`.

| File                    | Page                                               | Section it shows                                                                     |
| ----------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `index.json`            | Home                                               | `hero`, `category-tiles`, `price-boxes`, `bestsellers`, `promo-banners`, `trust-bar` |
| `collection.json`       | Category, for example Men                          | `collection`                                                                         |
| `product.json`          | Product                                            | `product`, `related-products`                                                                         |
| `cart.json`             | Bag                                                | `cart`                                                                               |
| `search.json`           | Search results                                     | `search`                                                                             |
| `search.wishlist.json`  | Wishlist, at `/search?view=wishlist`               | `wishlist`                                                                           |
| `search.track-order.json` | Track order, at `/search?view=track-order`         | `track-order`                                                                        |
| `list-collections.json` | All categories, at `/collections`                  | `collections`                                                                        |
| `page.json`             | Any normal page, for example About us              | `page`                                                                               |
| `page.contact.json`     | Contact page                                       | `contact`                                                                            |
| `page.festive-sale.json` | Festive Sale page                                  | `hero`, `category-tiles`, `offer-cards`, `countdown`, `faq`                          |
| `blog.json`             | List of blog articles                              | `blog`                                                                               |
| `article.json`          | One blog article                                   | `article`                                                                            |
| `password.json`         | Password page, while the store is closed           | `password`                                                                           |
| `404.json`              | Page not found                                     | `404`                                                                                |
| `gift_card.liquid`      | Gift card. It is a complete page with its own HTML | None                                                                                 |

`index.json` also keeps the photos, text and links chosen in the theme editor. Change those in the editor, not in the file.

### sections/

**Header and footer**

| File                                     | What is inside                                                           | Uses                                                             | Change it?                                              |
| ---------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------------------------------- |
| `header.liquid`                          | Top delivery line, logo, search box, account, wishlist, bag, main menu   | `section-header.css`, `header-menu-links`, `account-menu`, icons | Careful: `search.js`, `bag.js` and `wishlist.js` use it |
| `footer.liquid`                          | Short text, WhatsApp, email, shop links, help links, policies, copyright | `section-footer.css`                                             | Yes                                                     |
| `header-group.json`, `footer-group.json` | Say which sections are in the header and footer area                     | `header`, `footer`                                               | No: use the theme editor                                |

**Home page**

| File                    | What is inside                                                                                     | Uses                                         | Change it? |
| ----------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------- |
| `hero.liquid`           | Large first banner: label, title, text, two buttons, two photos                                    | `section-hero.css`                           | Yes        |
| `category-tiles.liquid` | Row of categories. Each tile is a block. Optional title, empty: "Shop by category"                 | `section-category-tiles.css`, `icon-clothes` | Yes        |
| `price-boxes.liquid`    | Under ₹499, ₹799, ₹999 and ₹1,499                                                                  | `section-price-boxes.css`                    | Yes        |
| `bestsellers.liquid`    | 4 products from the collection you pick. If none is picked, from all products                      | `product-card`                               | Yes        |
| `promo-banners.liquid`  | One banner for men and one for women                                                               | `section-promo-banners.css`                  | Yes        |
| `trust-bar.liquid`      | Free delivery, cash on delivery, returns, payment                                                  | `section-trust-bar.css`                      | Yes        |

**Shop pages**

| File                       | What is inside                                                                                        | Uses                                                                                                                                 | Change it? |
| -------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| `collection.liquid`        | Title, quick links, filters, sort, products, "Load more", mobile Sort and Filter bar                  | `section-collection.css`, `section-collection.js`, `filter-sidebar`, `filter-chip`, `sort-menu`, `product-card`, `breadcrumb`, icons | Careful    |
| `product.liquid`           | Photos, title, price, options, buttons, delivery box, product details                                 | `section-product.css`, `section-product.js`, `price`, `rating`, `product-options`, `add-to-bag`, `breadcrumb`, icons                 | Careful    |
| `related-products.liquid`  | "You may also like". Empty at first, then JavaScript adds the products                                | `section-related-products.js`, `product-card`                                                                                        | Yes        |
| `cart.liquid`              | Products in the bag, quantity buttons, totals, checkout button. Shows a message when the bag is empty | `section-cart.css`, `section-cart.js`, `price`                                                                                       | Careful    |
| `search.liquid`            | Search results, "no results" message and page links                                                   | `section-search.css`, `product-card`                                                                                                 | Yes        |
| `predictive-search.liquid` | The small product list under the search box. Only `search.js` asks for it                             | Styles in `common.css`                                                                                                               | Careful    |
| `wishlist.liquid`          | Wishlist page. It is empty at first, then `wishlist.js` adds the products                             | `section-search.css`, `product-card`                                                                                                 | Careful    |
| `collections.liquid`       | A card for every collection                                                                           | `section-search.css`                                                                                                                 | Yes        |

**Other pages**

| File                    | What is inside                                                                                       | Uses                          | Change it?                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------- |
| `page.liquid`           | Title and text from **Online Store > Pages**                                                         | `section-page.css`            | Yes                                   |
| `contact.liquid`        | "How can we help?": WhatsApp, email, order link, form with topics. Shopify emails the message        | `section-contact.css`         | Yes. Keep every `name="contact[...]"` |
| `track-order.liquid`    | How to find an order: log in, order email, or contact us                                             | `section-page.css`            | Yes                                   |
| `blog.liquid`           | Article titles with the first 30 words                                                               | `section-page.css`            | Yes                                   |
| `article.liquid`        | One article: title, date, photo, text                                                                | `section-page.css`            | Yes                                   |
| `password.liquid`       | Store name, message and password box                                                                 | `section-page.css`            | Yes                                   |
| `404.liquid`            | "Page not found" and a button to the shop                                                            | Styles in `common.css`        | Yes                                   |

**Festive Sale page**

| File                    | What is inside                                                                                       | Uses                          | Change it?                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------- |
| `offer-cards.liquid`    | Discount codes with a "Copy code" button. Each card is a block                                       | `section-offer-cards.css`, `section-offer-cards.js` | Yes. Make the same codes in Discounts |
| `countdown.liquid`      | Days, hours, minutes and seconds until the sale ends, then the "ended" text                          | `section-countdown.css`, `section-countdown.js` | Yes. Keep the date like 2026-12-31 23:59 |
| `faq.liquid`            | Questions that open and close. Each question is a block                                              | `section-faq.css`, `icon-chevron` | Yes                                   |
| `custom-section.liquid` | An empty section from Shopify's starter theme. You can add it in the theme editor and put text in it | `blocks/group`, `blocks/text` | Not used now                          |

### snippets/

A snippet is a small part used in more than one place. **If you change a snippet, it changes everywhere it is used.** The comment at the top of each file says what it needs.

| File                       | What is inside                                                                                                      | Used in                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `product-card.liquid`      | One product: photo, rating, heart, name, price, sizes. With `is_home_card: true` it also gets a border and a button | `bestsellers`, `collection`, `search`, `wishlist` |
| `price.liquid`             | Price, old price and discount                                                                                       | `product-card`, `product`, `cart`                 |
| `rating.liquid`            | Star rating. Shows nothing until a reviews app is added                                                             | `product-card`, `product`                         |
| `add-to-bag.liquid`        | The form and button that add a product. Says "Sold out" when there is no stock. Can also show Buy now                                      | `product-card`, `product`                         |
| `product-options.liquid`   | Size and colour buttons. A colour shows a photo when it has one                                                     | `product`                                         |
| `breadcrumb.liquid`        | Home › Men › T-shirts                                                                                               | `collection`, `product`                           |
| `filter-sidebar.liquid`    | All filters. On mobile it is a sheet from the bottom                                                                 | `collection`                                      |
| `filter-chip.liquid`       | One filter in use, with ✕ to remove it                                                                              | `collection`                                      |
| `sort-menu.liquid`         | Sort button and its list                                                                                            | `collection`                                      |
| `header-menu-links.liquid` | Main menu. Shows sample links until you pick a menu in the theme editor                                             | `header` (laptop and mobile menu)                 |
| `menu-category.liquid`     | One menu item that opens, for example Men                                                                           | `header-menu-links`                               |
| `account-menu.liquid`      | Account button: log in, orders, wishlist, help. After log in: "Hi, name", profile and log out                       | `header`                                          |
| `bag-notice.liquid`        | The "Added to your bag" box. `bag.js` fills it in                                                                   | `theme.liquid`                                    |
| `bottom-nav.liquid`        | Mobile bottom menu                                                                                                  | `theme.liquid`                                    |
| `css-variables.liquid`     | Loads the font picked in Theme settings                                                                             | Both layouts, `gift_card.liquid`                  |
| `meta-tags.liquid`         | Page title and description for Google, and the preview when a link is shared                                        | Both layouts, `gift_card.liquid`                  |

**Icons.** Every icon is one small file with an SVG drawing. CSS sets the size and colour (`.icon` in `common.css`). To change a drawing, replace the code inside `<svg>`.

| Where              | Icon files                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Header             | `icon-menu`, `icon-search`, `icon-account`, `icon-wishlist`, `icon-bag`                                             |
| Account menu       | `icon-login`, `icon-orders`, `icon-wishlist`, `icon-help`                                                           |
| Mobile bottom menu | `icon-home`, `icon-categories`, `icon-wishlist`, `icon-account`                                                     |
| Sort and filter    | `icon-sort`, `icon-filter`, `icon-star`, `icon-clock`, `icon-arrow-up`, `icon-arrow-down`, `icon-tag`, `icon-check` |
| Menus and pop-ups  | `icon-chevron` (small arrow), `icon-close` (✕)                                                                      |
| Category tiles     | `icon-clothes` (8 drawings: T-shirt, shirt, jeans, trousers, kurta, dress, top, hoodie)                             |
| Contact page       | `icon-whatsapp`, `icon-email`                                                                                       |

### assets/: CSS

| File                         | What it styles                                                                                                           | Loaded on                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| `common.css`                 | Variables (colours, sizes), then parts used everywhere: buttons, search box, product card, price, dropdowns, "added" box | Every page                             |
| `responsive.css`             | Every change for tablet, mobile and touch screens                                                                        | Every page, last                       |
| `section-header.css`         | Top line, header, main menu, mobile menu                                                                                 | Every page with a header               |
| `section-footer.css`         | Footer                                                                                                                   | Every page with a footer               |
| `section-hero.css`           | Large home banner                                                                                                        | Home                                   |
| `section-category-tiles.css` | Category tiles                                                                                                           | Home                                   |
| `section-price-boxes.css`    | Price boxes                                                                                                              | Home                                   |
| `section-promo-banners.css`  | Men and women banners                                                                                                    | Home                                   |
| `section-trust-bar.css`      | Delivery and payment facts                                                                                               | Home                                   |
| `section-collection.css`     | Category page and filters                                                                                                | Category                               |
| `section-product.css`        | Product page                                                                                                             | Product                                |
| `section-cart.css`           | Bag page                                                                                                                 | Bag                                    |
| `section-search.css`         | Search, wishlist and all-categories pages                                                                                | Those three pages                      |
| `section-page.css`           | Simple text pages and forms                                                                                              | Page, contact, track order, blog, article, password |
| `section-contact.css`        | Contact page                                                                                                             | Contact                                             |
| `section-offer-cards.css`    | Offer cards on the sale page                                                                                             | Festive Sale                           |
| `section-countdown.css`      | Countdown box                                                                                                            | Festive Sale                           |
| `section-faq.css`            | Questions and answers                                                                                                    | Festive Sale                           |

**How class names work.** `product-card__name` means: the `name` part inside `product-card`. `btn--primary` means: the `primary` kind of `btn`. So when you see a class in the browser, the first word tells you which CSS file or part to search.

### assets/: JavaScript

| File                       | Its job                                                 | Loaded on  | Change it? |
| -------------------------- | ------------------------------------------------------- | ---------- | ---------- |
| `common.js`                | Dropdowns, mobile menu sidebar, smooth scrolling        | Every page | Careful    |
| `bag.js`                   | Add to bag, the number on the bag icon, the "added" box | Every page | Careful    |
| `search.js`                | Products under the search box while typing              | Every page | Careful    |
| `wishlist.js`              | Hearts and the wishlist page                            | Every page | Careful    |
| `section-collection.js`    | Filters, sort, "Load more"                              | Category   | Careful    |
| `section-product.js`       | Choosing a size or colour                               | Product    | Careful    |
| `section-related-products.js` | Gets the "You may also like" products                   | Product    | Careful    |
| `section-cart.js`          | Changing a quantity and removing a product              | Bag        | Careful    |
| `section-offer-cards.js`   | "Copy code" button on the offer cards                   | Sale page  | Yes        |
| `section-countdown.js`     | Counts down to the sale end every second                | Sale page  | Yes        |
| `locomotive-scroll.min.js` | Smooth scrolling. Made by other developers              | Every page | No         |

Part 6 explains each of these step by step.

### locales/, config/ and blocks/

| File                                        | What is inside                                                              | Change it?                |
| ------------------------------------------- | --------------------------------------------------------------------------- | ------------------------- |
| `locales/en.default.json`                   | All text that customers read, in groups such as `cart`, `product`, `search` | Yes                       |
| `locales/en.default.schema.json`            | The names of settings in the theme editor. Only you see them                | Rarely needed             |
| `config/settings_schema.json`               | The list of Theme settings: font, tab icon, contact, delivery               | Only to add a new setting |
| `config/settings_data.json`                 | The values chosen in Theme settings                                         | No: use the theme editor  |
| `blocks/group.liquid`, `blocks/text.liquid` | Two small parts for `custom-section`                                        | Not used now              |

### Files that do not change the website

| File                                                  | What it is for                                      |
| ----------------------------------------------------- | --------------------------------------------------- |
| `README.md`, `CODE_GUIDE.md`                          | Documents about the theme                           |
| `AGENTS.md`, `CLAUDE.md`, `copilot-instructions.md`   | Rules for AI coding tools                           |
| `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `LICENSE.md` | Came with Shopify's starter theme. Keep the licence |
| `.theme-check.yml`                                    | Settings for `shopify theme check`                  |
| `.shopifyignore`                                      | Files that Shopify CLI should not upload            |
| `.gitignore`, `.gitattributes`                        | Settings for git                                    |
| `.shopify/`                                           | Files that Shopify CLI makes on your computer       |

## 6. How the JavaScript works

### The pattern used in most files

1. **Listen:** wait for a click, a choice or typing.
2. **Ask:** send a request to Shopify with `fetch`.
3. **Replace:** put the new HTML or number on the page.
4. **If it fails:** open the normal page or stop, so the customer is never stuck.

Shopify can send the HTML of **one section** instead of the whole page. You add `section_id` to the address. This is how filters, product options, the bag, search and the wishlist get new HTML. The price rules stay in Liquid, in one place.

### How HTML and JavaScript are connected

They are connected by `data-` names. Liquid writes the name, and JavaScript searches for it:

```liquid
<button data-wishlist-id="{{ product.id }}">
```

```js
const button = event.target.closest("[data-wishlist-id]");
```

**You can change a class or text, but if you remove a `data-` name, that feature stops working.**

| Name in HTML                                      | Used by                                       | Meaning                                               |
| ------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| `data-dropdown-toggle`                            | `common.js`                                   | This button opens a menu                              |
| `data-mobile-menu`                                | `common.js`                                   | The mobile menu sidebar                               |
| `data-menu-open`, `data-menu-close`               | `common.js`                                   | Buttons that open and close the sidebar               |
| `data-bag-form`                                   | `bag.js`                                      | This form adds a product to the bag                   |
| `data-bag-count`                                  | `bag.js`                                      | Show the number of products in the bag here           |
| `data-notice-...`                                 | `bag.js`                                      | Parts of the "added" box                              |
| `data-search`, `data-search-panel`                | `search.js`                                   | The search form, and the box for its products         |
| `data-wishlist-id`                                | `wishlist.js`                                 | A heart, with the product id                          |
| `data-wishlist-count`                             | `wishlist.js`                                 | Show the number of saved products here                |
| `data-update`                                     | `section-collection.js`, `section-product.js` | Replace this part with new HTML                       |
| `data-filter-link`, `data-load-more`, `data-sort` | `section-collection.js`                       | Links and buttons on the category page                |
| `data-option`                                     | `section-product.js`                          | A size or colour                                      |
| `data-step`, `data-remove`, `data-line`           | `section-cart.js`                             | + and − buttons, Remove, and which product line it is |

### common.js: dropdowns

| Part                          | What it does                                                  |
| ----------------------------- | ------------------------------------------------------------- |
| `setDropdown(button, isOpen)` | Shows or hides the menu named in the button's `aria-controls` |
| First listener (`click`)      | Closes the open menu, then opens the clicked one              |
| Second listener (`keydown`)   | Escape closes the menu                                        |
| `mobileMenu`                  | Opens the sidebar. Closes it with ✕, a link or a tap outside  |
| `new LocomotiveScroll`        | Starts smooth scrolling. Pop-ups keep normal scrolling        |

To make a new dropdown you do not need new JavaScript. Give the button `data-dropdown-toggle` and `aria-controls="my-menu"`. Give the menu `class="dropdown__panel"`, `id="my-menu"` and `hidden`.

### bag.js: add to bag

When the customer clicks **Add to bag**:

```js
const form = event.target.closest("[data-bag-form]");
if (!form) return;
event.preventDefault();
```

In words: was it one of our bag forms? If not, do nothing. If yes, stop the browser from opening the bag page.

| Part                      | What it does                                                                                                      |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Listener for `submit`     | The main part. Sends the form to `/cart/add.js`, then uses the functions below                                    |
| `getCart()`               | Asks Shopify what is in the bag now                                                                               |
| `checkStock(line)`        | If there are 2 or more of a product, asks Shopify to check the stock. Shopify lowers the number if it is too high |
| `updateBagCount(count)`   | Changes the number on the bag icon. `section-cart.js` uses it too                                                 |
| `showNotice(title, item)` | Fills in and opens the "added" box                                                                                |
| `hideNotice()`            | Closes it after 6 seconds, but waits while the mouse is on it                                                     |

While the product is being added, the button has `aria-busy`, so a second click does not add it twice. If the request fails, `form.submit()` opens the normal bag page.

### section-cart.js: bag page

| Part              | What it does                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Click listener    | Finds +, − or **Remove** and calculates the new quantity. Remove means 0                  |
| `saveSoon(input)` | Waits 350 ms. Five fast clicks on + become one request                                    |
| `save()`          | Sends the quantity to `/cart/change.js`, asks for the section again and replaces the HTML |

If the customer asks for more than the stock, Shopify sends a message and the page shows it under the title.

### section-collection.js: category page

| Part                | What it does                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `getUrl(sortBy)`    | Makes an address from the chosen filters and sort, for example `?filter.v.price.lte=999&sort_by=price-ascending` |
| `openUrl(url)`      | Puts that address in the browser, so the Back button works. Then calls `showProducts`                            |
| `getSection(url)`   | Asks Shopify for this section with those filters                                                                 |
| `showProducts(url)` | Replaces every part that has `data-update`                                                                       |
| `loadMore(link)`    | Gets the next 12 products and adds them at the end                                                               |
| Click listener      | Decides which function to use, and opens or closes the mobile filters                                            |

`lastRequest` is a counter. If the customer clicks three filters fast, three answers come back. Only the newest one is shown.

### section-product.js: size and colour

1. The customer chooses, for example, Navy and M.
2. The file collects the ids of the chosen options and asks for `?option_values=id,id`.
3. Shopify sends the section for that choice.
4. The parts with `data-update` are replaced: `gallery`, `price`, `options`, `buttons`.
5. The address becomes `?variant=...`, so the customer can share that exact size and colour.

### search.js: search box

| Part                     | What it does                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------- |
| `searchSoon()`           | With fewer than 2 letters, closes the list. Otherwise waits 250 ms after the last letter |
| `showSuggestions(words)` | Asks Shopify for products. `predictive-search.liquid` makes the HTML                     |
| `closePanel()`           | Closes the list                                                                          |
| Other listeners          | Close the list after Escape, a click outside, or the Tab key leaving the box             |

### wishlist.js: hearts

The browser keeps a small list of product ids. Shopify does not know about it. For example:

```
apnacloth-wishlist = ["8123456", "8123999"]
```

| Part                          | What it does                                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| `getIds()` and `saveIds(ids)` | Read and save the list in the browser (`localStorage`)                                              |
| `showHearts()`                | Fills the hearts of saved products and updates the number in the header                             |
| Click listener                | Adds the product, or removes it if it was saved                                                     |
| `showProducts()`              | On the wishlist page: asks Shopify's search for `id:8123456 OR id:8123999` and shows those products |
| `showCount()`                 | Shows the total, or the "empty" message                                                             |
| `MutationObserver`            | When filters or "Load more" add new products, their hearts are updated too                          |

Because the list is in the browser, it is lost if the customer clears the browser data, and it is not on their other devices.

## 7. Change the code safely

1. Start the preview: `shopify theme dev`, then open http://127.0.0.1:9292
2. Change **one** thing and save. The preview updates.
3. Look at the page on a laptop size and a mobile size. In Chrome, press F12, then Ctrl + Shift + M.
4. Run `shopify theme check`. It should say "no offenses found".
5. Save your work in git:

   ```bash
   git add -A
   git commit -m "fix: change delivery text"
   ```

If you made a mistake and have not committed it, `git restore path/to/file` brings back the last saved version of that file. Your changes in that file are then lost.

**Be careful with `shopify theme push` and `shopify theme pull`.** Text and photos chosen in the theme editor are saved inside `templates/*.json`, `sections/*-group.json` and `config/settings_data.json`. A push can replace the store's version with yours, and a pull can replace your files with the store's version. Commit your work before you use either one.

## 8. When something is wrong

| Problem                                                | What to check                                                                                                           |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Preview shows "Upload Errors" or 502                   | Reload. If it stays, stop `shopify theme dev` and start it again                                                        |
| `Translation missing` on the page                      | The name in `{{ '...' \| t }}` is not in `locales/en.default.json`                                                      |
| The text file does not save or upload                  | A comma is missing between two lines, or there is one after the last line                                               |
| CSS change does nothing                                | Another rule wins. In Chrome, right-click the part and choose Inspect. Also look in `responsive.css`                    |
| It looks right on a laptop but wrong on mobile         | The rule is in `responsive.css`                                                                                         |
| A button does nothing                                  | Press F12 and open Console. Red text shows the file and line. Then check that the `data-` name is still in the HTML     |
| No filters on the category page                        | Add them in the Search & Discovery app. Very large collections may not show filters                                     |
| No stars on products                                   | There is no reviews app yet. This is normal                                                                             |
| `[AMOUNT]`, `[NUMBER]`, `[EMAIL]` or `[X]` on the page | Fill in **Theme settings > Delivery** and **Contact**. The `[X]` in the large banner is changed in **Home page > Hero** |
| Men, Women or Sale opens all products                  | The collection does not exist yet, or no menu is picked in **Header > Menu**                                            |

## 9. Words used in this guide

| Word         | Meaning                                                                    |
| ------------ | -------------------------------------------------------------------------- |
| Collection   | Shopify's name for a category, for example Men                             |
| Variant      | One exact version of a product, for example Navy, size M                   |
| Handle       | The name in the address. "T-shirts" has the handle `t-shirts`              |
| Metafield    | An extra field on a product, for example fabric                            |
| Section      | A large part of a page                                                     |
| Block        | A small part inside a section that you can add or move in the theme editor |
| Snippet      | A small piece of code used in many places                                  |
| Theme editor | The **Customize** screen in Shopify admin                                  |
| Request      | The browser asks Shopify for something, and Shopify answers                |
| `fetch`      | The JavaScript command that sends a request                                |
