export type Hauptstadt = { id: string; land: string; name: string; breite: number; laenge: number };

/**
 * Die Hauptstadt je Land, bei Israel, Palästina und Bolivien der Sitz der Regierung.
 * Das Land heißt hier wie in `leben/plan.ts`, auf der Karte zählt das Kürzel. Länder ohne Stromdaten fehlen.
 */
const tabelle = `
DEU | Deutschland | Berlin | 52.52 13.4
GBR | Vereinigtes Königreich | London | 51.51 -0.13
IRL | Irland | Dublin | 53.35 -6.26
FRA | Frankreich | Paris | 48.86 2.35
ESP | Spanien | Madrid | 40.42 -3.7
PRT | Portugal | Lissabon | 38.72 -9.14
ITA | Italien | Rom | 41.9 12.5
MLT | Malta | Valletta | 35.9 14.51
LUX | Luxemburg | Luxemburg | 49.61 6.13
BEL | Belgien | Brüssel | 50.85 4.35
NLD | Niederlande | Amsterdam | 52.37 4.9
CHE | Schweiz | Bern | 46.95 7.45
AUT | Österreich | Wien | 48.21 16.37
CZE | Tschechien | Prag | 50.08 14.44
POL | Polen | Warschau | 52.23 21.01
HUN | Ungarn | Budapest | 47.5 19.04
SVK | Slowakei | Bratislava | 48.15 17.11
SVN | Slowenien | Ljubljana | 46.05 14.51
HRV | Kroatien | Zagreb | 45.81 15.98
BIH | Bosnien und Herzegowina | Sarajevo | 43.86 18.41
SRB | Serbien | Belgrad | 44.79 20.45
MNE | Montenegro | Podgorica | 42.44 19.26
XKX | Kosovo | Pristina | 42.66 21.17
MKD | Nordmazedonien | Skopje | 42 21.43
ALB | Albanien | Tirana | 41.33 19.82
BGR | Bulgarien | Sofia | 42.7 23.32
ROU | Rumänien | Bukarest | 44.43 26.1
MDA | Moldawien | Chișinău | 47.01 28.86
UKR | Ukraine | Kyjiw | 50.45 30.52
BLR | Belarus | Minsk | 53.9 27.56
LTU | Litauen | Vilnius | 54.69 25.28
LVA | Lettland | Riga | 56.95 24.11
EST | Estland | Tallinn | 59.44 24.75
FIN | Finnland | Helsinki | 60.17 24.94
NOR | Norwegen | Oslo | 59.91 10.75
SWE | Schweden | Stockholm | 59.33 18.07
DNK | Dänemark | Kopenhagen | 55.68 12.57
ISL | Island | Reykjavík | 64.14 -21.93
FRO | Färöer | Tórshavn | 62.01 -6.77
GRL | Grönland | Nuuk | 64.18 -51.72
GRC | Griechenland | Athen | 37.98 23.73
CYP | Zypern | Nikosia | 35.16 33.36
RUS | Russland | Moskau | 55.76 37.62
TUR | Türkei | Ankara | 39.93 32.86
GEO | Georgien | Tiflis | 41.69 44.81
ARM | Armenien | Eriwan | 40.18 44.51
AZE | Aserbaidschan | Baku | 40.38 49.85
ISR | Israel | Jerusalem | 31.78 35.2
PSE | Palästina | Ramallah | 31.9 35.2
LBN | Libanon | Beirut | 33.89 35.5
SYR | Syrien | Damaskus | 33.51 36.29
JOR | Jordanien | Amman | 31.95 35.93
IRQ | Irak | Bagdad | 33.31 44.37
IRN | Iran | Teheran | 35.69 51.39
SAU | Saudi-Arabien | Riad | 24.71 46.68
YEM | Jemen | Sanaa | 15.35 44.21
OMN | Oman | Maskat | 23.59 58.41
ARE | Vereinigte Arabische Emirate | Abu Dhabi | 24.45 54.38
QAT | Katar | Doha | 25.29 51.53
BHR | Bahrain | Manama | 26.23 50.58
KWT | Kuwait | Kuwait-Stadt | 29.38 47.98
AFG | Afghanistan | Kabul | 34.53 69.17
PAK | Pakistan | Islamabad | 33.69 73.05
IND | Indien | Delhi | 28.61 77.21
NPL | Nepal | Kathmandu | 27.72 85.32
BTN | Bhutan | Thimphu | 27.47 89.64
BGD | Bangladesch | Dhaka | 23.81 90.41
LKA | Sri Lanka | Colombo | 6.93 79.86
MDV | Malediven | Malé | 4.18 73.51
MMR | Myanmar | Naypyidaw | 19.75 96.1
THA | Thailand | Bangkok | 13.75 100.5
LAO | Laos | Vientiane | 17.98 102.63
KHM | Kambodscha | Phnom Penh | 11.56 104.93
VNM | Vietnam | Hanoi | 21.03 105.85
MYS | Malaysia | Kuala Lumpur | 3.14 101.69
SGP | Singapur | Singapur | 1.35 103.82
IDN | Indonesien | Jakarta | -6.18 106.83
BRN | Brunei | Bandar Seri Begawan | 4.89 114.94
PHL | Philippinen | Manila | 14.6 120.98
CHN | China | Peking | 39.9 116.4
HKG | Hongkong | Hongkong | 22.31 114.17
MAC | Macao | Macau | 22.19 113.54
TWN | Taiwan | Taipeh | 25.03 121.56
MNG | Mongolei | Ulaanbaatar | 47.92 106.92
PRK | Nordkorea | Pjöngjang | 39.03 125.75
KOR | Südkorea | Seoul | 37.57 126.98
JPN | Japan | Tokio | 35.68 139.69
KAZ | Kasachstan | Astana | 51.17 71.43
UZB | Usbekistan | Taschkent | 41.3 69.24
TKM | Turkmenistan | Aschgabat | 37.94 58.38
KGZ | Kirgisistan | Bischkek | 42.87 74.59
TJK | Tadschikistan | Duschanbe | 38.56 68.78
MAR | Marokko | Rabat | 34.02 -6.84
DZA | Algerien | Algier | 36.75 3.06
TUN | Tunesien | Tunis | 36.81 10.18
LBY | Libyen | Tripolis | 32.89 13.19
EGY | Ägypten | Kairo | 30.04 31.24
SDN | Sudan | Khartum | 15.5 32.56
SSD | Südsudan | Juba | 4.85 31.58
ETH | Äthiopien | Addis Abeba | 9.03 38.74
ERI | Eritrea | Asmara | 15.32 38.93
DJI | Dschibuti | Dschibuti | 11.57 43.15
SOM | Somalia | Mogadischu | 2.04 45.34
KEN | Kenia | Nairobi | -1.29 36.82
UGA | Uganda | Kampala | 0.32 32.58
RWA | Ruanda | Kigali | -1.95 30.06
BDI | Burundi | Gitega | -3.43 29.93
TZA | Tansania | Dodoma | -6.17 35.74
COD | Demokratische Republik Kongo | Kinshasa | -4.33 15.31
COG | Republik Kongo | Brazzaville | -4.26 15.28
GAB | Gabun | Libreville | 0.42 9.47
GNQ | Äquatorialguinea | Malabo | 3.75 8.78
CMR | Kamerun | Jaunde | 3.87 11.52
CAF | Zentralafrikanische Republik | Bangui | 4.39 18.56
TCD | Tschad | N’Djamena | 12.13 15.06
NER | Niger | Niamey | 13.51 2.11
NGA | Nigeria | Abuja | 9.06 7.49
BEN | Benin | Porto-Novo | 6.5 2.63
TGO | Togo | Lomé | 6.14 1.21
GHA | Ghana | Accra | 5.55 -0.2
BFA | Burkina Faso | Ouagadougou | 12.37 -1.52
CIV | Elfenbeinküste | Yamoussoukro | 6.81 -5.29
LBR | Liberia | Monrovia | 6.31 -10.8
SLE | Sierra Leone | Freetown | 8.48 -13.23
GIN | Guinea | Conakry | 9.55 -13.67
GNB | Guinea-Bissau | Bissau | 11.86 -15.58
GMB | Gambia | Banjul | 13.45 -16.58
SEN | Senegal | Dakar | 14.72 -17.47
MRT | Mauretanien | Nouakchott | 18.08 -15.97
MLI | Mali | Bamako | 12.64 -8
CPV | Kap Verde | Praia | 14.93 -23.51
STP | São Tomé und Príncipe | São Tomé | 0.34 6.73
AGO | Angola | Luanda | -8.84 13.23
ZMB | Sambia | Lusaka | -15.42 28.28
ZWE | Simbabwe | Harare | -17.83 31.05
MWI | Malawi | Lilongwe | -13.97 33.79
MOZ | Mosambik | Maputo | -25.97 32.57
BWA | Botswana | Gaborone | -24.65 25.91
NAM | Namibia | Windhoek | -22.57 17.08
ZAF | Südafrika | Pretoria | -25.75 28.19
LSO | Lesotho | Maseru | -29.31 27.48
SWZ | Eswatini | Mbabane | -26.31 31.14
MDG | Madagaskar | Antananarivo | -18.91 47.53
COM | Komoren | Moroni | -11.7 43.26
SYC | Seychellen | Victoria | -4.62 55.45
MUS | Mauritius | Port Louis | -20.16 57.5
USA | Vereinigte Staaten | Washington, D.C. | 38.9 -77.04
CAN | Kanada | Ottawa | 45.42 -75.7
MEX | Mexiko | Mexiko-Stadt | 19.43 -99.13
GTM | Guatemala | Guatemala-Stadt | 14.63 -90.51
BLZ | Belize | Belmopan | 17.25 -88.77
HND | Honduras | Tegucigalpa | 14.07 -87.19
SLV | El Salvador | San Salvador | 13.69 -89.22
NIC | Nicaragua | Managua | 12.11 -86.24
CRI | Costa Rica | San José | 9.93 -84.08
PAN | Panama | Panama-Stadt | 8.98 -79.52
CUB | Kuba | Havanna | 23.13 -82.38
JAM | Jamaika | Kingston | 17.98 -76.79
HTI | Haiti | Port-au-Prince | 18.54 -72.34
DOM | Dominikanische Republik | Santo Domingo | 18.48 -69.93
PRI | Puerto Rico | San Juan | 18.45 -66.09
BHS | Bahamas | Nassau | 25.05 -77.35
BRB | Barbados | Bridgetown | 13.1 -59.61
TTO | Trinidad und Tobago | Port of Spain | 10.66 -61.51
ATG | Antigua und Barbuda | Saint John’s | 17.12 -61.84
DMA | Dominica | Roseau | 15.3 -61.38
GRD | Grenada | Saint George’s | 12.05 -61.75
KNA | St. Kitts und Nevis | Basseterre | 17.3 -62.72
LCA | St. Lucia | Castries | 14.01 -60.99
VCT | St. Vincent und die Grenadinen | Kingstown | 13.16 -61.22
COL | Kolumbien | Bogotá | 4.6 -74.08
VEN | Venezuela | Caracas | 10.5 -66.9
GUY | Guyana | Georgetown | 6.8 -58.16
SUR | Suriname | Paramaribo | 5.83 -55.17
ECU | Ecuador | Quito | -0.22 -78.51
PER | Peru | Lima | -12.05 -77.04
BOL | Bolivien | La Paz | -16.5 -68.15
CHL | Chile | Santiago de Chile | -33.45 -70.65
ARG | Argentinien | Buenos Aires | -34.6 -58.38
URY | Uruguay | Montevideo | -34.9 -56.19
PRY | Paraguay | Asunción | -25.28 -57.64
BRA | Brasilien | Brasília | -15.79 -47.88
AUS | Australien | Canberra | -35.31 149.12
NZL | Neuseeland | Wellington | -41.29 174.78
PNG | Papua-Neuguinea | Port Moresby | -9.44 147.18
FJI | Fidschi | Suva | -18.14 178.44
SLB | Salomonen | Honiara | -9.43 159.95
VUT | Vanuatu | Port Vila | -17.74 168.31
WSM | Samoa | Apia | -13.83 -171.77
TON | Tonga | Nukuʻalofa | -21.14 -175.2
KIR | Kiribati | Tarawa | 1.45 173.04
NRU | Nauru | Yaren | -0.55 166.92
PYF | Französisch-Polynesien | Papeete | -17.54 -149.57
NCL | Neukaledonien | Nouméa | -22.27 166.45
`;

export const hauptstaedte: Hauptstadt[] = tabelle.trim().split("\n").map((zeile) => {
  const [id, land, name, ort] = zeile.split(" | ");
  const [breite, laenge] = ort.split(" ").map(Number);
  return { id, land, name, breite, laenge };
});

export const hauptstadtVon = (id: string) => hauptstaedte.find((h) => h.id === id) ?? null;
