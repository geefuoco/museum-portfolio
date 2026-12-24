# Catalogue and Plaque contrast

Colours come from `src/styles/tokens.css`. Ratios were computed from the colours Chromium rendered on the Catalogue, an Exhibit page, a Plaque and the introduction at the root. A Plaque shows an Exhibit with the same styles as the Catalogue (`src/styles/exhibit.css`), so the pairs for its details are the ones listed for Exhibits. WCAG AA asks for 4.5:1 for text and 3:1 for focus outlines. The header and footer boards add seams within a few shades of timber, and the lightest, `#42241a`, still gives the header and footer text 10.60. Check the pairs again when a token changes.

| Where                                            | Foreground          | Background                | Ratio |
| ------------------------------------------------ | ------------------- | ------------------------- | ----- |
| Page title in the header                         | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Author's name, header and footer links           | lamplight `#f8e070` | timber `#3a1e12`          | 11.56 |
| Header and footer text                           | parchment `#eee0c0` | timber `#3a1e12`          | 11.68 |
| Header and footer links, hover                   | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| Museum entrance heading                          | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Museum entrance text                             | parchment `#eee0c0` | timber `#3a1e12`          | 11.68 |
| Museum entrance preview mark                     | lamplight `#f8e070` | timber `#3a1e12`          | 11.56 |
| Enter the Museum link                            | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| Enter the Museum link, hover                     | timber `#3a1e12`    | candle `#ffe9b8`          | 12.81 |
| Headings and body text                           | night `#1a110d`     | parchment `#eee0c0`       | 14.21 |
| Taglines                                         | walnut `#57291d`    | parchment `#eee0c0`       | 9.23  |
| Links, including Exhibit titles                  | carpet `#7c1f22`    | parchment `#eee0c0`       | 7.74  |
| Links, hover                                     | parchment `#eee0c0` | carpet `#7c1f22`          | 7.74  |
| Technology labels                                | night `#1a110d`     | parchment shade `#dcc79c` | 11.23 |
| Exhibit numbers                                  | lamplight `#f8e070` | timber `#3a1e12`          | 11.56 |
| Focus outline on links and videos                | timber `#3a1e12`    | parchment `#eee0c0`       | 11.68 |
| Focus outline in the header, entrance and footer | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Plaque title                                     | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Plaque Close button                              | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| Plaque Close button, hover                       | timber `#3a1e12`    | candle `#ffe9b8`          | 12.81 |
| Focus outline on the Plaque Close button         | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Run it here and Open live site                   | lamplight `#f8e070` | timber `#3a1e12`          | 11.56 |
| Run it here and Open live site, hover            | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| Run it here and Open live site, against Plaque   | timber `#3a1e12`    | parchment `#eee0c0`       | 11.68 |
| Live Exhibit loading text                        | parchment `#eee0c0` | timber `#3a1e12`          | 11.68 |
| See it in the Museum button                      | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| See it in the Museum button, hover               | timber `#3a1e12`    | candle `#ffe9b8`          | 12.81 |
| Focus outline on See it in the Museum            | candle `#ffe9b8`    | timber `#3a1e12`          | 12.81 |
| Read as a page and Catalogue, over white art     | lamplight `#f8e070` | shaded white `#48413d`    | 7.57  |
| Author's name at the root                        | candle `#ffe9b8`    | night `#1a110d`           | 15.58 |
| Introduction text at the root                    | parchment `#eee0c0` | night `#1a110d`           | 14.21 |
| Email link at the root                           | lamplight `#f8e070` | night `#1a110d`           | 14.06 |
| Catalogue link at the root                       | timber `#3a1e12`    | lamplight `#f8e070`       | 11.56 |
| Catalogue link at the root, hover                | timber `#3a1e12`    | candle `#ffe9b8`          | 12.81 |
| Focus outline in the introduction at the root    | candle `#ffe9b8`    | night `#1a110d`           | 15.58 |

Links are underlined, hovered links gain a filled background (or a thicker underline on the Enter the Museum link), and focused links and videos gain a 3px outline, so none of them relies on colour alone.
