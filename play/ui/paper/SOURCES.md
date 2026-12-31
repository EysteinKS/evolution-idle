# E16: where the paper comes from

Every piece in `parts/` is cut from a printed picture in an old book: 132 pieces from 103 pictures in 14 books. All of them were found as scans at Project Gutenberg. A piece is named after its card and its place: `shell.back` is the shell card on the back. `.town` pieces are workplaces, trees and smoke, `.folk` are the coats of the people, `.man` are whole people, `.scene` are whole pictures used as ground, and `.bit` are the small things in the pond. The exact cut (which points, which pin, which angle) is in [tools/cuts.json](../../../lab/e16-paper/tools/cuts.json).

The clouds, the sun, the string, the brass pins, the eyes and the paper itself are drawn by the code. So are, in round four, the ruled water and sky, the engraved skin of the cell, the cord, the island, the stage, the street, the frame of the museum plate and all the colouring. The icons on the tags are the game's own.

## How sure is it?

- **United States:** all 14 books were printed before 1929, so the pictures are in the public domain. One scan (Agricola) is of a 1950 reprint, which calls itself complete and unchanged, of the book from 1912. Its woodcuts are from 1556.
- **Norway and the rest of Europe:** 70 years after the artist's death, or 70 years after printing when the artist is unknown.
  - *Clear:* the woodcuts in Agricola (1556), Hooke (died 1703), Riou (1900), de Neuville (1885), Mützel (1893).
  - *Safe by age:* the books from the 1860s and 1870s. Their engravers are mostly not named, and somebody who worked then would have had to live past 1954 for it to matter.
  - *Least sure:* Routledge's book, printed in 1900 with new pictures added to those from 1876. 23 pieces come from it. The pictures I looked at are unsigned except two: "Collings" (`telescope.town`, whose dates I haven't found) and "Swain" (`map.scene`, a map from the magazine *The Engineer* from the 1880s or 1890s. Not checked which Swain). Being unsigned from 1900 they are free as anonymous work, but I haven't been able to prove that nobody is named anywhere. The newest are the St. Paul Building, the Linotype, the dome and the map.
  - The Dutch Brehm has no year on its title page. Its pictures come from the German work of the 1860s to 1880s, as far as I know; not checked.
- **Not used on purpose:** ClipArt ETC, rawpixel, and other sites with terms of their own.
- **Project Gutenberg's own licence** covers its texts and its name. The pictures without its name are not bound by it. If somebody republishes whole books, that is another matter.
- **No portraits that I know of.** In rounds one to three the people are four coats without heads, and the head is the player's own animal. Round four also has four whole people. They are small figures doing a job in a picture of something else, and none of them is named in the book.

This is a careful reading by somebody who isn't a lawyer. Before a release that costs money, swap the 23 from Routledge or have them checked.

## Cassell's Natural History, vol. 2

Edited by P. Martin Duncan (1824–1891), this printing 1896. [Project Gutenberg 59906](https://www.gutenberg.org/ebooks/59906). Engravers not named. The stomach of the whale is after Murie, the skull after Gaudry, the panda from the Zoological Society's Proceedings.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `brain.back` | Brain of dog | 7 | `i_007b` |
| `gut.belly` | Stomach of lion | 7 | `i_007a` |
| `eyes.legs` | Jaguar | 45 | `i_045` |
| `fur.legs` | Sloth bear | 173 | `i_173` |
| `fur.tail` | Panda | 181 | `i_181` |
| `teeth.head` | Skull of machærodus | 204 | `i_204` |
| `gut.tail` | Stomach of pilot whale | 245 | `i_245a` |
| `teeth.back`, `teeth.belly`, `teeth.tail` | Skeleton of Indian elephant | 273 | `i_273` |
| `teeth.legs` | Bones of fore (1) and hind (2) limbs of horse | 301 | `i_301b` |

## The Ocean World

Louis Figuier (1819–1894), London, 1868 or 1869. [Project Gutenberg 47626](https://www.gutenberg.org/ebooks/47626). Engravers not named here.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `bubble.cell` | Fig. 18. Cassidulina | 92 | `i_109d` |
| `enzyme.cell` | Fig. 16. Operculina | 92 | `i_109b` |
| `nucleus.cell` | Fig. 14. Orbulina universa | 92 | `i_109` |
| `skeleton.cell` | Fig. 17. Nummulitis lenticularis | 92 | `i_109c` |
| `membrane.cell` | Fig. 21. Faujasina | 93 | `i_110` |
| `virus.cell` | Fig. 23. Siderolites calcitrapoides (Lamarck) | 93 | `i_111a` |
| `vacuole.cell` | Fig. 26. Dactylopora cylindracea (Lamarck) | 95 | `i_112b` |
| `slipper.bit`, `split.bit` | Fig. 28. Propagation of an Infusoria by spontaneous division | 104 | `i_121` |
| `mito.cell` | Fig. 29. Paramecium aurelia and its Parasites | 105 | `i_122` |
| `fibre.cell` | Fig. 31. Vibrion baguette (Müller), magnified 300 times | 108 | `i_125b` |
| `gene.cell` | Fig. 32. Spirillum tournoyant (Ehr.), magnified 300 times | 109 | `i_126a` |
| `chloroplast.cell` | Figs. 34 and 35. Volvox globator (Müller), magnified 700 times | 110 | `i_127` |
| `dart.bit`, `monad.bit` | Fig. 36 (the scan says 86). Euglenia viridis (Ehr.), magnified 350 times | 111 | `i_128` |
| `flagellum.cell` | Fig. 40. Stentor Muelleri, magnified 75 times | 114 | `i_131` |
| `receptor.cell` | Fig. 50. Another form of the coral polyp (Lacaze-Duthiers) | 130 | `i_147a` |
| `shell.belly` | Fig. 211. Chiton magnificus (Deshayes) | 410 | `i_463` |
| `shell.tail` | Fig. 244. Cerithium fasciatum (Brug.), and two others | 419 | `i_472` |
| `claws.back` | Fig. 334. Portunus variegatus, male | 488 | `i_547` |
| `claws.head`, `claws.belly`, `claws.legs`, `claws.tail` | Fig. 338. Nephrops Norvegicus | 497 | `i_557` |
| `fins.back`, `fins.belly`, `fins.tail` | Fig. 386. The Cat-fish | 591 | `i_660` |
| `fins.legs` | Fig. 390. The Flying Gurnard (Dactylopterus volitans) | 595 | `i_666` |
| `fins.head` | Fig. 392. The Sword-fish (Xiphias gladius) | 602 | `i_677` |

## Reptiles and Birds

Louis Figuier, New York 1870. [Project Gutenberg 45873](https://www.gutenberg.org/ebooks/45873). The title page names A. Mesnel, A. de Neuville (1835–1885) and É. Riou (1833–1900).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `wings.legs` | Figs. 56–59 (feet of birds) | 188 | `i_207a` |
| `longlegs.head` | Fig. 135. Sacred Ibis (Ibis religiosa) | 349 | `i_368` |
| `longlegs.back`, `longlegs.belly`, `longlegs.legs`, `longlegs.tail`, `neck.part` | Fig. 153. The Ostrich (Struthio camelus) | 387 | `i_406` |
| `song.head`, `song.belly` | Fig. 174. Cock, Hen, and Chickens | 429 | `i_449` |
| `eyes.tail` | Fig. 178. Domestic Peacock (Pavo cristatus) | 444 | `i_462` |
| `song.tail` | Fig. 255. The Lyretail (Mænura paradisea) | 552 | `i_569` |
| `eyes.head`, `eyes.belly` | Fig. 274. Great Owl (Strix bubo) | 577 | `i_594` |
| `wings.back` | Fig. 279. Wing of an Eagle | 595 | `i_612` |
| `wings.head`, `wings.belly`, `wings.tail` | Fig. 286. Peregrine Falcon (F. peregrinus) | 610 | `i_627` |

## The Insect World

Louis Figuier, New York 1872. [Project Gutenberg 45596](https://www.gutenberg.org/ebooks/45596). Engravers not named here.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `song.legs` | Fig. 9. Posterior leg of a jumping insect | 7 | `f009` |
| `song.back` | Fig. 78. Cicada (Male) | 102 | `f078` |
| `eyes.back` | Fig. 226. Attacus (Bombyx) Mylitta | 244 | `f226` |
| `hive.town` | Fig. 319. Interior of a Hive | 327 | `f319` |

## The World Before the Deluge

Louis Figuier, London, no year in the scan (the book first came out in English in the 1860s). [Project Gutenberg 39723](https://www.gutenberg.org/ebooks/39723). Landscapes by É. Riou (1833–1900). The plants and fossils used here are not signed.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `hill.scene` | Plate II. Mountain and basaltic crater of La Coupe d’Ayzac, in the Vivarais | 46 | `illo056` |
| `spiny.fossil` | Fig. 17. Paradoxides Bohemicus, Bohemia | 100 | `illo110` |
| `trilobite.fossil` | Fig. 18. Back of Asaphus caudatus | 105 | `illo115a` |
| `scorpion.fossil` | Fig. 24. Eurypterus remipes, the left half | 111 | `illo121` |
| `fir.town` | Fig. 63. Sphenophyllum restored | 153 | `illo163` |
| `ammonite.fossil` | Fig. 90. Ammonites Turneri, from the Lower Lias | 215 | `illo225` |
| `brain.belly` | Fig. 118. Meandrina Dædalæa | 252 | `illo262` |
| `crozier.fossil` | Fig. 125. Crioceras Duvallii | 274 | `illo285` |
| `starch.cell` | Fig. 143. Cypris spinigera | 298 | `illo309a` |
| `shore.scene` | Plate XXIII. Ideal Landscape of the Eocene Period | 328 | `illo339` |
| `skull.fossil` | Fig. 183. Head of Ursus spelæus, the cave bear | 398 | `illo409` |
| `ice.scene` | XXXI. Glaciers of Switzerland | 446 | `illo456` |

## Primitive Man

Louis Figuier, London 1870. [Project Gutenberg 42380](https://www.gutenberg.org/ebooks/42380). Engravers not named here.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `dolmen.town` | Fig. 137. Passage-Tomb at Bagneux, near Saumur | 188 | `i_243b` |
| `pot.town` | Fig. 199. Earthen Vessel placed on its support | 259 | `i_322b` |
| `axe.town` | Fig. 216. Another mode of fixing the Handle to a Scandinavian Hatchet | 275 | `i_343d` |

## Het Leven der Dieren, part 3 (reptiles)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 44811](https://www.gutenberg.org/ebooks/44811). The text names Gustav Mützel (1839–1893) as the artist of many of the pictures.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `jaws.head`, `jaws.belly` | Gharial (*Gavialis gangeticus*) | – | `p3107` |
| `shell.head`, `shell.legs` | European pond turtle (*Emys orbicularis*) | – | `p3124` |
| `shell.back` | Greek tortoise (*Testudo graeca*) | – | `p3128` |
| `jaws.back`, `jaws.legs`, `jaws.tail` | Tuatara (*Sphenodon punctatus*) | – | `p3136` |

## Het Leven der Dieren, part 1, chapter 11 (even-toed animals)

A. E. Brehm, Dutch edition, no year on the title page. [Project Gutenberg 23925](https://www.gutenberg.org/ebooks/23925). As above.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `fur.head`, `fur.back`, `fur.belly` | Musk ox (*Ovibos moschatus*) | – | `p1449` |
| `cow.town` | Fribourg cow (*Bos taurus friburgensis*) | – | `p1466` |
| `gut.head`, `gut.back`, `gut.legs` | Harrison pig | – | `p1525` |

## Discoveries and Inventions of the Nineteenth Century

Robert Routledge, London 1900 (first edition 1876). [Project Gutenberg 54475](https://www.gutenberg.org/ebooks/54475). Not named, apart from “Collings”, who signed the micro-spectroscope. See “How sure is it?”.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `beam.town` | Fig. 2. Newcomen’s Steam Engine | 4 | `fig002` |
| `engine.town` | Fig. 10a. G.N.R. Express Passenger Locomotive | 19 | `fig010a` |
| `coach.town` | Fig. 12. Hancock’s Steam Omnibus | 21 | `fig012` |
| `furnace.town` | Fig. 17. Blast Furnace (Obsolete Type) | 42 | `fig017` |
| `tower.town` | Fig. 26c. The Eiffel Tower | 76 | `fig026c` |
| `block.town` | Fig. 26d. St. Paul Building, N.Y. | 78 | `fig026d` |
| `gent.man` | Fig. 50. Gower Street Station, Metropolitan Railway | 115 | `fig050` |
| `ship.town` | Fig. 73. H.M.S. Captain | 154 | `fig073` |
| `plume.town` | Fig. 114. Explosion of 432 lbs. of gun-cotton in 27 feet of water | 234 | `fig114` |
| `winder.folk`, `winder.man` | Fig. 116. Harvey’s Torpedo | 237 | `fig116` |
| `porter.folk` | Fig. 147b. Living Model of the Cantilever Principle | 291 | `fig147b` |
| `map.scene` | Fig. 147d. Map of the Tower Bridge and its Approaches | 298 | `fig147d` |
| `dome.town` | Fig. 147f. Sketch (St Paul’s, with the towers of a bridge) | 302 | `fig147f` |
| `printer.folk` | Fig. 160. Napier’s Platen Machine | 318 | `fig160` |
| `mine.town` | Fig. 184. The Diamond Drill Machinery for deep Bores | 363 | `fig184` |
| `telescope.town` | Fig. 224. The Sorby-Browning Micro-Spectroscope | 433 | `fig224` |
| `brain.head` | Fig. 237. Muscles of Eyes | 459 | `fig237` |
| `retina.scene` | Fig. 242 (the back of an eye, seen through an ophthalmoscope) | 467 | `fig242` |
| `post.town` | Fig. 282. The Double-Needle Instrument | 554 | `fig282` |
| `light.town` | Fig. 303. The Eddystone Lighthouse | 594 | `fig303` |
| `press.town` | Fig. 313a. The Linotype Machine | 645 | `fig313a` |
| `clock.town` | Fig. 319. The Atmospheric Recording Instrument | 663 | `fig319` |

## Nature's Teachings: Human Invention Anticipated by Nature

J. G. Wood (1827–1889), 1877. [Project Gutenberg 53300](https://www.gutenberg.org/ebooks/53300). Not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `angler.man` | Nemertes; “playing” a fish | 93 | `i_093_lg` |
| `hut.town` | Nest of nshiego mbouvé; African tree-hut | 160 | `i_160_lg` |
| `porch.town` | Nests of Myrapetra, with porches | 183 | `i_183_lg` |
| `painter.man` | Bee varnishing cells; painter varnishing wood | 220 | `i_220_lg` |
| `brain.legs` | Foot of aard-vark, of mole-cricket and of mole; spades | 226 | `i_226_lg` |
| `lantern.town` | Magic lantern | 295 | `i_295_lg` |
| `diver.folk` | Rat-tailed maggots; diver with air-tube | 385 | `i_385_lg` |
| `balloon.town` | Gossamer spider; balloon | 437 | `i_437_lg` |

## A History of the Growth of the Steam-Engine

Robert H. Thurston (1839–1903), 1878, this printing 1886. [Project Gutenberg 35916](https://www.gutenberg.org/ebooks/35916). Not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `kettle.town` | Fig. 6. Branca’s Steam-Engine, A.D. 1629 | 16 | `illo044` |
| `wheel.town` | Fig. 87. The Feathering Paddle-Wheel | 271 | `illo299` |
| `tractor.town` | Fig. 119. Road and Farm Locomotive | 357 | `illo384` |

## Marvels of Pond-life

Henry J. Slack (1818–1896), London 1871. [Project Gutenberg 36903](https://www.gutenberg.org/ebooks/36903). Drawn by the author’s wife, says the introduction, without her name.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `brain.tail` | Hydra viridis with a developed young one and a bud | – | `i_046` |
| `cilia.cell` | Coleps hirtus | – | `i_081` |

## Micrographia

Robert Hooke (1635–1703), London 1665. [Project Gutenberg 15491](https://www.gutenberg.org/ebooks/15491). Drawn by Hooke.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `spore.cell` | Schem. 12, fig. 2: blue mould | – | `scheme-12` |

## De Re Metallica

Georgius Agricola (1494–1555), Basel 1556, in the English edition by Herbert Clark Hoover and Lou Henry Hoover, London 1912. [Project Gutenberg 38015](https://www.gutenberg.org/ebooks/38015). Only the old woodcuts are used, none of the Hoovers' text. Basilius Wefring made many of the sketches, says the introduction.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `smoke.town`, `smoke2.town`, `cloud.town`, `cloud2.town` | Bellows for blast furnaces | 359 | `fig359` |
