# Phase 6 classification review

Review document for the 208 analytical classifications added in Phase 6.

> **Outcome (2026-12-21):** the owner reviewed the judgement calls and approved all 208 classifications as proposed; their status is now `reviewed`.
 The 34 pilot classifications reviewed in Phase 2 are not repeated here.

Generated on 2026-12-21 from `src/data/classifications/analytical.json` and the evidence table `docs/reviews/classification-evidence.csv` (`npm run data:evidence`).

**How to read the evidence column.** Shares of merchandise exports (fuel, ores/metals, food, agricultural raw materials, manufactures), tourism receipts as a share of total exports (the higher of 2019 and the latest year), and resource rents, remittances, net aid (ODA, % of GNI), manufacturing value added and financial services as a share of service exports. Only values above the thresholds that matter for the archetype criteria are shown. The source and year of every value are in the CSV.

**Owner decisions taken in this phase (MASTER_SPEC v1.2):** archetype 04 renamed *Tourism-Dependent Economy* and widened to small non-island economies; archetype 11 renamed *Aid- and Remittance-Dependent Economy*.

## 1. Judgement calls (58)

The evidence supports more than one archetype. Each row shows the choice made and the main alternative.

| Entity | Primary | Secondary | Evidence | Alternative considered |
|---|---|---|---|---|
| Albania | **Tourism-Dependent** | Emerging Industrializing | Upper middle income · manuf. 54% · tourism 51% of exports · remittances 8% | Emerging Industrializing as primary |
| American Samoa | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | High income · Factbook exports: animal meal, aluminum, refined petroleum, gas turbines, broadcasting e | Aid- and Remittance-Dependent as primary |
| Armenia | **Commodity and Agro-Export** | Emerging Industrializing | Upper middle income · tourism 27% of exports | Emerging Industrializing as primary (IT services) |
| Austria | **Advanced Industrial** | Advanced Service | High income · manuf. 78% · mfg 15% | Advanced Service Economy as primary |
| Belarus | **State Capitalism** | Commodity and Agro-Export | Upper middle income · mfg 20% | Emerging Industrializing or Commodity and Agro-Export as primary |
| Belize | **Commodity and Agro-Export** | Tourism-Dependent | Upper middle income · food 95% | Tourism-Dependent as primary (World Bank tourism data missing) |
| Bhutan | **Resource-Rentier** | — | Lower middle income · ores/metals 26% · manuf. 59% · aid 6% | Commodity and Agro-Export; hydropower is unusual for a rentier |
| Botswana | **Resource-Rentier** | — | Upper middle income · ores/metals 20% · manuf. 76% | Commodity and Agro-Export (diamonds as a commodity rather than a state-captured rent) |
| Burkina Faso | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · rents 20% · aid 8% | Aid- and Remittance-Dependent as primary (aid, conflict, military rule) |
| Chad | **Resource-Rentier** | Aid- and Remittance-Dependent | Low income · rents 21% · aid 7% | Aid- and Remittance-Dependent as primary (humanitarian needs) |
| Comoros | **Aid- and Remittance-Dependent** | Tourism-Dependent | Lower middle income · food 81% · tourism 51% of exports · remittances 21% · aid 11% | Tourism-Dependent as primary (tourism share of exports is high, but much is diaspora travel) |
| Croatia | **Advanced Service** | Tourism-Dependent | High income · manuf. 64% · tourism 38% of exports | Tourism-Dependent as primary (kept as secondary: larger, more diversified economy) |
| Cyprus | **Advanced Service** | Financial and Trade Hub | High income · fuel 63% | Financial and Trade Hub or Tourism-Dependent as primary |
| Democratic Republic of the Congo | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · ores/metals 84% · rents 39% · aid 6% | Resource-Rentier, or Aid- and Remittance-Dependent as primary |
| Djibouti | **Financial and Trade Hub** | — | Lower middle income · food 42% · manuf. 57% · aid 6% | Aid- and Remittance-Dependent; Djibouti fits no archetype perfectly |
| Dominican Republic | **Tourism-Dependent** | Emerging Industrializing | Upper middle income · manuf. 54% · tourism 38% of exports · remittances 10% | Emerging Industrializing as primary |
| Egypt | **Emerging Industrializing** | — | Lower middle income · tourism 27% of exports · remittances 11% | Economic system State capitalism (large military-owned business sector) |
| Eritrea | **Centralized Authoritarian** | Commodity and Agro-Export | Low income · Factbook exports: copper ore, zinc ore, gold, garments, liquor | Commodity and Agro-Export as primary; economic system is a judgement given scarce data |
| Eswatini | **Emerging Industrializing** | Commodity and Agro-Export | Lower middle income · manuf. 60% · mfg 29% | Commodity and Agro-Export as primary (sugar) |
| Ethiopia | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · food 80% · tourism 46% of exports | Emerging Industrializing (industrial parks) or Aid- and Remittance-Dependent as primary |
| Faroe Islands | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | High income · food 92% | Aid- and Remittance-Dependent as primary (Danish block grant) |
| Georgia | **Emerging Industrializing** | — | Upper middle income · food 45% · tourism 37% of exports · remittances 11% | Weak fit for every archetype; alternatives Tourism-Dependent (small economy) or Aid- and Remittance-Dependent |
| Greenland | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | High income · food 92% | Aid- and Remittance-Dependent as primary (Danish block grant) |
| Guatemala | **Aid- and Remittance-Dependent** | Commodity and Agro-Export | Upper middle income · food 47% · remittances 21% | Commodity and Agro-Export as primary |
| Guinea-Bissau | **Aid- and Remittance-Dependent** | Commodity and Agro-Export | Low income · food 68% · agri raw 32% · rents 10% · remittances 10% · aid 9% · fin. services 21% | Commodity and Agro-Export as primary (cashew nuts) |
| Iceland | **Commodity and Agro-Export** | Tourism-Dependent | High income · ores/metals 36% · food 47% | Tourism-Dependent as primary (World Bank tourism data missing) |
| Iran | **Resource-Rentier** | State Capitalism | Upper middle income · fuel 68% · rents 30% · mfg 21% | State Capitalism as primary |
| Ireland | **Financial and Trade Hub** | Advanced Industrial | High income · manuf. 91% · mfg 36% | Advanced Industrial or Advanced Service Economy as primary |
| Jamaica | **Tourism-Dependent** | Commodity and Agro-Export | Upper middle income · fuel 24% · ores/metals 42% · remittances 16% | Aid- and Remittance-Dependent as primary (remittances) |
| Jordan | **Emerging Industrializing** | Aid- and Remittance-Dependent | Upper middle income · manuf. 72% · tourism 42% of exports · remittances 9% · aid 5% · mfg 17% | Aid- and Remittance-Dependent as primary |
| Kenya | **Emerging Industrializing** | Commodity and Agro-Export | Lower middle income · food 51% | Commodity and Agro-Export as primary (tea, flowers) |
| Kosovo | **Aid- and Remittance-Dependent** | — | Upper middle income · remittances 17% | Emerging Industrializing as primary |
| Latvia | **Advanced Service** | Commodity and Agro-Export | High income · manuf. 56% | Emerging Industrializing as primary |
| Lebanon | **Aid- and Remittance-Dependent** | — | Lower middle income · manuf. 56% · tourism 48% of exports · remittances 18% · aid 7% | Financial and Trade Hub (its role before the 2019 collapse) |
| Lithuania | **Advanced Service** | Advanced Industrial | High income · manuf. 60% | Emerging Industrializing as primary |
| Mali | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · rents 18% · aid 5% | Aid- and Remittance-Dependent as primary |
| Malta | **Advanced Service** | Financial and Trade Hub | High income · manuf. 80% | Financial and Trade Hub or Tourism-Dependent as primary |
| Mauritius | **Financial and Trade Hub** | Tourism-Dependent | Upper middle income · food 52% · tourism 33% of exports | Tourism-Dependent as primary |
| Moldova | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Upper middle income · food 58% · remittances 9% · aid 6% | Aid- and Remittance-Dependent as primary |
| Mozambique | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · fuel 54% · ores/metals 28% · rents 15% · aid 15% | Aid- and Remittance-Dependent as primary |
| Myanmar | **Commodity and Agro-Export** | Emerging Industrializing | Lower middle income · fuel 22% · mfg 25% | Aid- and Remittance-Dependent as primary (civil war), economic system Other documented hybrid |
| Niger | **Aid- and Remittance-Dependent** | Commodity and Agro-Export | Low income · fuel 93% · aid 8% | Commodity and Agro-Export as primary (uranium, gold, oil) |
| Nigeria | **Resource-Rentier** | — | Lower middle income · fuel 86% · fin. services 23% | Economic system Rentier state |
| Niue | **Aid- and Remittance-Dependent** | Tourism-Dependent | Factbook exports: abrasive powder, coin | Tourism-Dependent as primary; New Zealand support is not quantified in the atlas sources |
| Norway | **Advanced Service** | Resource-Rentier | High income · fuel 62% · rents 10% | Resource-Rentier or Commodity and Agro-Export as primary |
| Papua New Guinea | **Commodity and Agro-Export** | Resource-Rentier | Lower middle income · fuel 46% · ores/metals 32% · rents 27% | Resource-Rentier as primary |
| Poland | **Advanced Industrial** | Emerging Industrializing | High income · manuf. 78% | Emerging Industrializing as primary (manufacturing share at the threshold) |
| Puerto Rico | **Advanced Industrial** | — | High income · mfg 44% | Aid- and Remittance-Dependent (federal transfers) |
| Russia | **Resource-Rentier** | State Capitalism | High income · fuel 43% · rents 18% | Commodity and Agro-Export or State Capitalism as primary |
| Rwanda | **Commodity and Agro-Export** | Aid- and Remittance-Dependent | Low income · ores/metals 23% · food 33% · tourism 28% of exports · aid 10% | Aid- and Remittance-Dependent or Emerging Industrializing as primary |
| Samoa | **Aid- and Remittance-Dependent** | Tourism-Dependent | Upper middle income · fuel 59% · tourism 61% of exports · remittances 22% · aid 11% | Tourism-Dependent as primary |
| San Marino | **Advanced Industrial** | — | High income · mfg 32% | Financial and Trade Hub as primary |
| South Africa | **Commodity and Agro-Export** | Emerging Industrializing | Upper middle income · ores/metals 30% | Emerging Industrializing as primary |
| São Tomé and Príncipe | **Aid- and Remittance-Dependent** | Tourism-Dependent | Lower middle income · food 96% · tourism 73% of exports · aid 12% | Tourism-Dependent as primary |
| Turkmenistan | **Resource-Rentier** | Centralized Authoritarian | Upper middle income · rents 14% | Centralized Authoritarian as primary |
| Ukraine | **Aid- and Remittance-Dependent** | Commodity and Agro-Export | Upper middle income · food 59% · aid 21% | Commodity and Agro-Export as primary (pre-war structure) |
| United Arab Emirates | **Resource-Rentier** | Financial and Trade Hub | High income · fuel 68% · rents 18% | Financial and Trade Hub as primary (non-oil economy now dominates GDP) |
| Venezuela | **Resource-Rentier** | — | Lower middle income · Factbook exports: crude petroleum, petroleum coke, scrap iron, alcohols, fertilizers | Aid- and Remittance-Dependent as secondary (humanitarian crisis); system State capitalism |

## 2. Documented as unclassified (13)

The panel shows the reason instead of an archetype.

| Entity | Reason |
|---|---|
| Antarctica | Governed under the Antarctic Treaty: no permanent population, and commercial mineral activity is prohibited. |
| Ashmore and Cartier Islands | Uninhabited reefs and islands with no resident economy. |
| British Indian Ocean Territory | No permanent civilian population; the territory hosts a military facility and has no resident economy to classify. |
| Christmas and Cocos Islands | Two separate island groups with different economies (phosphate mining on Christmas Island, tourism and coconuts on the Cocos Islands); the sources used by the atlas publish no data for them together. |
| French Southern Lands | No permanent population; the islands host only research and military personnel. |
| Heard Island and McDonald Islands | Uninhabited sub-Antarctic islands with no resident economy. |
| Montserrat | Volcanic eruptions destroyed much of the island's economy, and a new capital and port are being developed; the sources used by the atlas are not sufficient to choose an archetype. |
| Northern Cyprus | Not internationally recognized; the sources used by the atlas publish no separate data for it. |
| Somaliland | Self-declared state without international recognition; the sources used by the atlas publish no separate data for it. |
| South Georgia and the South Sandwich Islands | No permanent population; only research staff and government officers are present. |
| Vatican City | The Vatican City's finances serve the Holy See and its museums; it is not a national economy comparable to the others in the atlas. |
| Western Sahara | Disputed territory largely administered by Morocco; its economy is not reported separately in recent data. |
| Åland | Autonomous region of Finland; the sources used by the atlas publish no separate data for it. |

## 3. Other classifications, by primary archetype

### Tourism-Dependent (27)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Andorra | Financial and Trade Hub | Mixed market | High income · manuf. 92% · tourism 82% of exports |
| Anguilla | Financial and Trade Hub | Mixed market | Factbook exports: packaged medicine, garments, vehicle parts/accessories, vaccines, cars |
| Antigua and Barbuda | — | Mixed market | High income · food 85% · tourism 83% of exports |
| Aruba | — | Mixed market | High income · food 67% · tourism 82% of exports |
| Barbados | Financial and Trade Hub | Mixed market | High income · food 44% · tourism 44% of exports |
| Cabo Verde | — | Mixed market | Upper middle income · food 89% · tourism 56% of exports · rents 18% · remittances 12% |
| Cook Islands | Aid- and Remittance-Dependent | Mixed market | Factbook exports: fish, ships, garments, shellfish |
| Curaçao | Financial and Trade Hub | Mixed market | High income · tourism 40% of exports |
| Dominica | — | Mixed market | Upper middle income · food 41% · manuf. 58% · tourism 75% of exports · aid 8% |
| French Polynesia | — | Mixed market | High income · tourism 65% of exports · remittances 11% |
| Grenada | Commodity and Agro-Export | Mixed market | Upper middle income · food 69% · tourism 88% of exports |
| Guam | — | Mixed market | High income · Factbook exports: scrap iron, scrap copper, trunks and cases |
| Macau | — | Liberal market | High income · ores/metals 46% · food 37% · tourism 90% of exports |
| Monaco | Financial and Trade Hub | Liberal market | High income · Factbook exports: jewelry, perfumes, watches, packaged medicines, cars |
| Montenegro | — | Mixed market | Upper middle income · fuel 24% · tourism 53% of exports · remittances 10% |
| Norfolk Island | — | Mixed market | Factbook exports: pine seeds, lumber, cars and vehicle parts, soybeans, lactose syrup |
| Northern Mariana Islands | — | Mixed market | High income · Factbook exports: scrap iron, refined petroleum, scrap copper, hydraulic engines, integr |
| Palau | Aid- and Remittance-Dependent | Mixed market | High income · food 89% · tourism 94% of exports · aid 10% |
| Saint Barthélemy | — | Mixed market | Factbook exports: refined copper, jewelry |
| Saint Kitts and Nevis | — | Mixed market | High income · manuf. 86% · tourism 62% of exports |
| Saint Lucia | — | Mixed market | Upper middle income · food 42% · tourism 89% of exports |
| Saint Martin | — | Mixed market | High income · Factbook exports: gold, special use vessels, furniture, scrap aluminum, rum |
| Saint Vincent and the Grenadines | Commodity and Agro-Export | Mixed market | Upper middle income · food 72% · tourism 78% of exports |
| Sint Maarten | — | Mixed market | High income · tourism 65% of exports |
| Turks and Caicos Islands | Financial and Trade Hub | Liberal market | High income · Factbook exports: plastics, shellfish, carbonates, tobacco, garments |
| U.S. Virgin Islands | — | Mixed market | High income · Factbook exports: refined petroleum, jewelry, recreational boats, watches, rum |
| Vanuatu | Aid- and Remittance-Dependent | Mixed market | Lower middle income · tourism 91% of exports · remittances 17% · aid 12% |

### Resource-Rentier (14)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Algeria | — | Rentier state | Upper middle income · fuel 93% · rents 23% |
| Angola | — | Rentier state | Lower middle income · fuel 92% · rents 30% |
| Azerbaijan | — | Rentier state | Upper middle income · fuel 86% · rents 30% |
| Bahrain | Financial and Trade Hub | Rentier state | High income · ores/metals 65% · rents 17% · mfg 20% · fin. services 29% |
| Brunei | — | Rentier state | High income · fuel 75% · rents 24% |
| Equatorial Guinea | — | Rentier state | Upper middle income · rents 24% · mfg 22% |
| Gabon | — | Rentier state | Upper middle income · fuel 54% · ores/metals 23% · rents 18% · mfg 16% |
| Guyana | — | Mixed market | High income · fuel 89% · rents 34% |
| Iraq | — | Rentier state | Upper middle income · fuel 99% · rents 43% |
| Libya | — | Rentier state | Upper middle income · fuel 94% · rents 61% · fin. services 94% |
| Oman | — | Rentier state | High income · fuel 72% · rents 29% |
| Republic of the Congo | — | Rentier state | Lower middle income · fuel 93% · rents 38% |
| Timor-Leste | Aid- and Remittance-Dependent | Rentier state | Lower middle income · fuel 67% · tourism 64% of exports · rents 35% · remittances 10% · aid 11% |
| Trinidad and Tobago | — | Mixed market | High income · fuel 33% · manuf. 58% |

### Financial and Trade Hub (8)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Bermuda | Tourism-Dependent | Liberal market | High income · manuf. 98% · tourism 37% of exports · remittances 25% · fin. services 27% |
| British Virgin Islands | Tourism-Dependent | Liberal market | High income · Factbook exports: ships, refined petroleum, aircraft, molasses, precious stones |
| Cayman Islands | Tourism-Dependent | Liberal market | High income · fuel 52% · tourism 23% of exports · fin. services 55% |
| Gibraltar | Tourism-Dependent | Liberal market | High income · Factbook exports: refined petroleum, natural gas, ships, cars, scrap iron |
| Guernsey | — | Liberal market | Factbook exports: aircraft, photo lab equipment, clocks, ships, paintings |
| Isle of Man | — | Liberal market | High income · Factbook exports: crude petroleum, artwork, vegetables, fruits, whiskies |
| Jersey | — | Liberal market | Factbook exports: refined petroleum, beverages, ships, jewelry, artwork |
| Panama | — | Liberal market | High income · ores/metals 33% · food 50% · tourism 25% of exports |

### Advanced Industrial (7)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Czechia | — | Social market | High income · manuf. 90% · mfg 19% |
| Hungary | — | Mixed market | High income · manuf. 82% · mfg 15% |
| Italy | Advanced Service | Social market | High income · manuf. 78% · mfg 15% |
| Liechtenstein | Financial and Trade Hub | Liberal market | High income · mfg 34% |
| Slovakia | — | Social market | High income · manuf. 89% · mfg 16% |
| Slovenia | — | Social market | High income · manuf. 89% · mfg 18% |
| Taiwan | — | Mixed market | Factbook exports: integrated circuits, machine parts, broadcasting equipment, computers, |

### Commodity and Agro-Export (27)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Argentina | — | Mixed market | Upper middle income · food 50% |
| Benin | — | Mixed market | Lower middle income · agri raw 60% |
| Bolivia | Resource-Rentier | Mixed market | Lower middle income · ores/metals 47% |
| Cameroon | — | Mixed market | Lower middle income · fuel 54% |
| Canada | Advanced Service | Liberal market | High income · fuel 27% |
| Colombia | — | Mixed market | Upper middle income · fuel 35% |
| Côte d'Ivoire | — | Mixed market | Lower middle income · food 55% |
| Ecuador | — | Mixed market | Upper middle income · fuel 21% · food 59% |
| Falkland Islands | Tourism-Dependent | Mixed market | Factbook exports: shellfish, fish, wool, sheep and goat meat |
| Ghana | — | Mixed market | Lower middle income · rents 13% |
| Guinea | — | Mixed market | Lower middle income · ores/metals 26% · fin. services 50% |
| Madagascar | Aid- and Remittance-Dependent | Mixed market | Low income · ores/metals 31% · tourism 23% of exports · aid 8% |
| Mauritania | — | Mixed market | Lower middle income · ores/metals 32% · rents 11% |
| Namibia | — | Mixed market | Lower middle income · ores/metals 34% |
| New Caledonia | — | Mixed market | High income · ores/metals 38% · manuf. 59% · rents 17% |
| New Zealand | Advanced Service | Liberal market | High income · food 69% |
| Peru | — | Mixed market | Upper middle income · ores/metals 48% · rents 13% |
| Senegal | — | Mixed market | Lower middle income · fuel 36% · remittances 9% · aid 6% |
| Sierra Leone | Aid- and Remittance-Dependent | Mixed market | Low income · food 46% · aid 8% · fin. services 33% |
| Suriname | — | Mixed market | Upper middle income · mfg 25% |
| Tanzania | — | Mixed market | Lower middle income · food 31% · tourism 27% of exports |
| Togo | — | Mixed market | Lower middle income · ores/metals 26% · food 34% · remittances 9% · aid 6% |
| Uganda | — | Mixed market | Low income · food 36% · tourism 23% of exports |
| Uruguay | Advanced Service | Mixed market | High income · food 70% |
| Uzbekistan | Emerging Industrializing | Mixed market | Lower middle income · rents 20% · remittances 13% · mfg 20% |
| Zambia | — | Mixed market | Lower middle income · ores/metals 75% · rents 35% · aid 6% |
| Zimbabwe | — | Mixed market | Lower middle income · ores/metals 26% · mfg 17% |

### Emerging Industrializing (16)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Bosnia and Herzegovina | — | Mixed market | Upper middle income · manuf. 72% · remittances 10% |
| Bulgaria | — | Mixed market | High income · manuf. 54% |
| Cambodia | — | Mixed market | Lower middle income · manuf. 79% · tourism 25% of exports · mfg 29% |
| Costa Rica | Commodity and Agro-Export | Mixed market | High income · manuf. 68% |
| Malaysia | Commodity and Agro-Export | Mixed market | Upper middle income · manuf. 73% · mfg 22% |
| Mexico | — | Mixed market | Upper middle income · manuf. 81% · mfg 20% |
| Morocco | Commodity and Agro-Export | Mixed market | Lower middle income · manuf. 83% · tourism 23% of exports |
| North Macedonia | — | Mixed market | Upper middle income · manuf. 80% · remittances 10% |
| Pakistan | — | Mixed market | Lower middle income · manuf. 73% · remittances 10% |
| Philippines | — | Mixed market | Upper middle income · manuf. 76% · remittances 8% · mfg 15% |
| Romania | — | Mixed market | High income · manuf. 77% |
| Serbia | — | Mixed market | Upper middle income · Factbook exports: insulated wire, electricity, copper ore, plastic products, electric mo |
| Sri Lanka | Commodity and Agro-Export | Mixed market | Upper middle income · manuf. 64% · tourism 24% of exports · mfg 17% |
| Thailand | Commodity and Agro-Export | Mixed market | Upper middle income · manuf. 73% · mfg 24% |
| Tunisia | — | Mixed market | Lower middle income · manuf. 77% |
| Türkiye | — | Mixed market | Upper middle income · manuf. 74% · mfg 16% |

### Advanced Service (11)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Belgium | Advanced Industrial | Social market | High income · manuf. 69% |
| Estonia | — | Liberal market | High income · manuf. 65% |
| Finland | Advanced Industrial | Social market | High income · manuf. 66% |
| France | Advanced Industrial | Social market | High income · manuf. 78% |
| Greece | — | Mixed market | High income · fuel 26% · tourism 28% of exports |
| Israel | Advanced Industrial | Mixed market | High income · manuf. 87% |
| Portugal | — | Mixed market | High income · manuf. 75% · tourism 23% of exports |
| Spain | — | Social market | High income · manuf. 66% |
| Sweden | Advanced Industrial | Social market | High income · manuf. 72% |
| United Kingdom | Financial and Trade Hub | Liberal market | High income · manuf. 60% · fin. services 25% |
| United States | Advanced Industrial | Liberal market | High income · manuf. 55% · fin. services 20% |

### Aid- and Remittance-Dependent (27)

| Entity | Secondary | Economic system | Evidence |
|---|---|---|---|
| Afghanistan | — | Mixed market | Low income · food 64% · agri raw 21% · aid 18% |
| Burundi | Commodity and Agro-Export | Mixed market | Low income · food 63% · rents 14% · aid 18% |
| Central African Republic | Commodity and Agro-Export | Other hybrid | Low income · manuf. 72% · rents 10% · aid 18% |
| El Salvador | Emerging Industrializing | Mixed market | Upper middle income · manuf. 69% · tourism 21% of exports · remittances 28% |
| Gambia | — | Mixed market | Low income · food 91% · tourism 44% of exports · remittances 22% · aid 15% |
| Haiti | — | Other hybrid | Lower middle income · manuf. 64% · tourism 35% of exports · remittances 17% · aid 6% · mfg 20% |
| Honduras | Commodity and Agro-Export | Mixed market | Lower middle income · food 54% · remittances 30% · mfg 15% |
| Kiribati | Commodity and Agro-Export | Mixed market | Lower middle income · food 97% · aid 21% |
| Kyrgyzstan | Commodity and Agro-Export | Mixed market | Lower middle income · tourism 23% of exports · rents 12% · remittances 17% |
| Lesotho | — | Mixed market | Lower middle income · manuf. 70% · remittances 21% · aid 7% |
| Liberia | Commodity and Agro-Export | Mixed market | Low income · ores/metals 44% · agri raw 30% · rents 22% · remittances 19% · aid 14% |
| Malawi | Commodity and Agro-Export | Mixed market | Low income · food 93% · aid 13% |
| Marshall Islands | — | Mixed market | Upper middle income · remittances 24% · aid 40% |
| Micronesia | — | Mixed market | Upper middle income · aid 25% |
| Nauru | — | Mixed market | High income · aid 14% |
| Nicaragua | Commodity and Agro-Export | Mixed market | Lower middle income · food 42% · remittances 27% |
| Palestine | — | Other hybrid | Lower middle income · manuf. 63% · aid 16% |
| Pitcairn Islands | — | Mixed market | Factbook exports: fertilizers, sulfur, refined petroleum, excavation machinery, ethylene |
| Saint Helena | — | Mixed market | Factbook exports: fish, shellfish, natural gas, trucks, construction vehicles |
| Saint Pierre and Miquelon | Commodity and Agro-Export | Social market | Factbook exports: processed crustaceans, shellfish |
| Solomon Islands | Commodity and Agro-Export | Mixed market | Lower middle income · agri raw 73% · rents 18% · aid 16% |
| South Sudan | Resource-Rentier | Other hybrid | Low income · rents 13% · remittances 10% · aid 16% |
| Sudan | Commodity and Agro-Export | Other hybrid | Low income · food 51% · tourism 21% of exports · rents 13% |
| Syria | — | Other hybrid | Low income · aid 30% |
| Tonga | Tourism-Dependent | Mixed market | Upper middle income · manuf. 84% · tourism 51% of exports · remittances 39% · aid 20% |
| Tuvalu | — | Mixed market | Upper middle income · aid 91% |
| Wallis and Futuna | — | Mixed market | Factbook exports: seats |

Rationales for every entity are in `analytical.json` and are shown in the country panel.
