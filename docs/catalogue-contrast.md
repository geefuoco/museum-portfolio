# Catalogue and Plaque contrast

Colours come from `src/styles/tokens.css`. Ratios were computed from the colours Chromium rendered on the Catalogue, an Exhibit page, a Plaque and the introduction at the root. A Plaque shows an Exhibit with the same styles as the Catalogue (`src/styles/exhibit.css`), so the pairs for its details are the ones listed for Exhibits. WCAG AA asks for 4.5:1 for text and 3:1 for focus outlines. Check the pairs again when a token changes.

| Where                                            | Foreground          | Background                | Ratio |
| ------------------------------------------------ | ------------------- | ------------------------- | ----- |
| Page title in the header                         | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Author's name, header and footer links           | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Header and footer text                           | parchment `#eee0c0` | midnight `#161626`        | 13.65 |
| Header and footer links, hover                   | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Museum entrance heading                          | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Museum entrance text                             | parchment `#eee0c0` | midnight `#161626`        | 13.65 |
| Museum entrance preview mark                     | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Enter the Museum link                            | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Enter the Museum link, hover                     | midnight `#161626`  | candle `#ffe9b8`          | 14.95 |
| Headings and body text                           | night `#1a110d`     | parchment `#eee0c0`       | 14.21 |
| Taglines                                         | walnut `#57291d`    | parchment `#eee0c0`       | 9.23  |
| Links, including Exhibit titles                  | carpet `#7c1f22`    | parchment `#eee0c0`       | 7.74  |
| Links, hover                                     | parchment `#eee0c0` | carpet `#7c1f22`          | 7.74  |
| Technology labels                                | night `#1a110d`     | parchment shade `#dcc79c` | 11.23 |
| Exhibit numbers                                  | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Focus outline on links and videos                | midnight `#161626`  | parchment `#eee0c0`       | 13.65 |
| Focus outline in the header, entrance and footer | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Plaque title                                     | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Plaque Close button                              | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Plaque Close button, hover                       | midnight `#161626`  | candle `#ffe9b8`          | 14.95 |
| Focus outline on the Plaque Close button         | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Run it here and Open live site                   | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Run it here and Open live site, hover            | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Run it here and Open live site, against Plaque   | midnight `#161626`  | parchment `#eee0c0`       | 13.65 |
| Live Exhibit loading text                        | parchment `#eee0c0` | midnight `#161626`        | 13.65 |
| See it in the Museum button                      | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| See it in the Museum button, hover               | midnight `#161626`  | candle `#ffe9b8`          | 14.95 |
| Focus outline on See it in the Museum            | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Read as a page and Catalogue, over white art     | lamplight `#f8e070` | shaded white `#39393e`    | 8.69  |
| Author's name at the root                        | candle `#ffe9b8`    | night `#1a110d`           | 15.58 |
| Introduction text at the root                    | parchment `#eee0c0` | night `#1a110d`           | 14.21 |
| Email link at the root                           | lamplight `#f8e070` | night `#1a110d`           | 14.06 |
| Catalogue link at the root                       | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Catalogue link at the root, hover                | midnight `#161626`  | candle `#ffe9b8`          | 14.95 |
| Focus outline in the introduction at the root    | candle `#ffe9b8`    | night `#1a110d`           | 15.58 |

Links are underlined, hovered links gain a filled background (or a thicker underline on the Enter the Museum link), and focused links and videos gain a 3px outline, so none of them relies on colour alone.
