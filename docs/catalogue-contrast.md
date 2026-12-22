# Catalogue contrast

Colours come from `src/styles/tokens.css`. Ratios were computed from the colours Chromium rendered on the Catalogue and an Exhibit page. WCAG AA asks for 4.5:1 for text and 3:1 for focus outlines. Check the pairs again when a token changes.

| Where                                  | Foreground          | Background                | Ratio |
| -------------------------------------- | ------------------- | ------------------------- | ----- |
| Page title in the header               | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |
| Author's name, header and footer links | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Header and footer text                 | parchment `#eee0c0` | midnight `#161626`        | 13.65 |
| Header and footer links, hover         | midnight `#161626`  | lamplight `#f8e070`       | 13.50 |
| Headings and body text                 | night `#1a110d`     | parchment `#eee0c0`       | 14.21 |
| Taglines                               | walnut `#57291d`    | parchment `#eee0c0`       | 9.23  |
| Links, including Exhibit titles        | carpet `#7c1f22`    | parchment `#eee0c0`       | 7.74  |
| Links, hover                           | parchment `#eee0c0` | carpet `#7c1f22`          | 7.74  |
| Technology labels                      | night `#1a110d`     | parchment shade `#dcc79c` | 11.23 |
| Exhibit numbers                        | lamplight `#f8e070` | midnight `#161626`        | 13.50 |
| Focus outline on links and videos      | midnight `#161626`  | parchment `#eee0c0`       | 13.65 |
| Focus outline in the header and footer | candle `#ffe9b8`    | midnight `#161626`        | 14.95 |

Links are underlined, hovered links gain a filled background, and focused links and videos gain a 3px outline, so none of them relies on colour alone.
