# Where the paper comes from

Every piece in `parts/` is cut from a printed picture in an old book: 221 pieces from 187 pictures in 45 books. All of them were found as scans at Project Gutenberg. A piece is named after its card and its place: `shell.back` is the shell card on the back. `.town` pieces are workplaces, trees and smoke, `.folk` are the coats of the people, `.man` are whole people, `.scene` are whole pictures used as ground, and `.bit` are the small things in the pond. The exact cut (which points, which pin, which angle) is in [tools/cuts.json](../../../lab/e16-paper/tools/cuts.json).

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

### The second set, 89 pieces (2026-12-31)

Cut for the cards that came back with question D38. The cuts are in `lab/e16-paper/tools/cuts-more.json`. The four heads that were replaced the same day (`song`, `gut`, `fur`, `claws`) are at the end of that file. The lab keeps the old ones.

- **United States:** every picture was printed in 1923 or earlier. The scan of Beddard's *Mammalia* is of a reprint from 1958 of the book from 1902, and the picture used is older than both.
- **Norway and the rest of Europe:** Mützel (1893), Specht (1909), Kuhnert (1926), Haeckel (1919), Fairholt (1866) and Lane (1876) are clear. Those years are partly from memory. Unsigned pictures count as anonymous work, more than 70 years old.
- *Least sure:* `venom.tail` is signed "Morin", and nobody has looked up who that is. Hogg's *Microscope* from 1898 (`plasmid`, `foot`, `waste`, `pump` and `breather`) doesn't say which pictures were new. `vaccine2.town` is unsigned in a book by George Newman (1870–1948). `bridge2.town` and `bridge3.town` come from Routledge's book, with the same doubt as above. The three pieces of the human ear come from a school book of 1897 without named artists.
- The two US government books (1916, 1923) name no artist on the plates used. They are the newest pictures here.

## Cassell's Natural History, vol. 2

Edited by P. Martin Duncan (1824–1891), this printing 1896. [Project Gutenberg 59906](https://www.gutenberg.org/ebooks/59906). Engravers not named. The stomach of the whale is after Murie, the skull after Gaudry, the panda from the Zoological Society's Proceedings.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `brain.back` | Brain of dog | 7 | `i_007b` |
| `gut.belly` | Stomach of lion | 7 | `i_007a` |
| `eyes.legs` | Jaguar | 45 | `i_045` |
| `fur.head` | Canadian lynx | 73 | `i_073` |
| `fur.legs` | Sloth bear | 173 | `i_173` |
| `fur.tail` | Panda | 181 | `i_181` |
| `teeth.head` | Skull of machærodus | 204 | `i_204` |
| `gut.tail` | Stomach of pilot whale | 245 | `i_245a` |
| `teeth.back`, `teeth.belly`, `teeth.tail` | Skeleton of Indian elephant | 273 | `i_273` |
| `teeth.legs` | Bones of fore (1) and hind (2) limbs of horse | 301 | `i_301b` |
| `trunk.legs`, `trunk.belly` | Trunk or proboscis of elephant. A, muscles and tendons; B, transverse section | 277 | `i_277` |
| `fat.belly`, `fat.legs` | Common hippopotamus | 352 | `i_352` |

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
| `claws.belly`, `claws.legs`, `claws.tail` | Fig. 338. Nephrops Norvegicus | 497 | `i_557` |
| `fins.back`, `fins.belly`, `fins.tail` | Fig. 386. The Cat-fish | 591 | `i_660` |
| `fins.legs` | Fig. 390. The Flying Gurnard (Dactylopterus volitans) | 595 | `i_666` |
| `fins.head` | Fig. 392. The Sword-fish (Xiphias gladius) | 602 | `i_677` |
| `venom.back` | Fig. 102. Physalia utriculus (Eschscholtz) | 251 | `i_280` |
| `ribosome.cell` | Fig. 19. Textilaria | 92 | `i_109e` |
| `stray.cell` | Fig. 33. Monade lentille (Dujardin), magnified 1000 times | 109 | `i_126b` |
| `fishing.town` | Fig. 393. Fishing for Sword-fish in the Straits of Messina | 604 | `i_679` |

## Reptiles and Birds

Louis Figuier, New York 1870. [Project Gutenberg 45873](https://www.gutenberg.org/ebooks/45873). The title page names A. Mesnel, A. de Neuville (1835–1885) and É. Riou (1833–1900).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `wings.legs` | Figs. 56–59 (feet of birds) | 188 | `i_207a` |
| `longlegs.head` | Fig. 135. Sacred Ibis (Ibis religiosa) | 349 | `i_368` |
| `longlegs.back`, `longlegs.belly`, `longlegs.legs`, `longlegs.tail`, `neck.part` | Fig. 153. The Ostrich (Struthio camelus) | 387 | `i_406` |
| `song.belly` | Fig. 174. Cock, Hen, and Chickens | 429 | `i_449` |
| `eyes.tail` | Fig. 178. Domestic Peacock (Pavo cristatus) | 444 | `i_462` |
| `song.head` | Fig. 239. The Crested Lark (Alauda cristata) | 530 | `i_549` |
| `song.tail` | Fig. 255. The Lyretail (Mænura paradisea) | 552 | `i_569` |
| `eyes.head`, `eyes.belly` | Fig. 274. Great Owl (Strix bubo) | 577 | `i_594` |
| `wings.back` | Fig. 279. Wing of an Eagle | 595 | `i_612` |
| `wings.head`, `wings.belly`, `wings.tail` | Fig. 286. Peregrine Falcon (F. peregrinus) | 610 | `i_627` |
| `beak.legs` | Fig. 64. Skull of the Crane (Grus cinerea) | 190 | `i_209a` |
| `beak.tail` | Fig. 115. Avocet (Recurvirostra avocetta) | 320 | `i_339` |
| `beak.head` | Fig. 200. Rhinoceros Hornbill (Buceros rhinoceros, Gould) | 483 | `i_502` |

## The Insect World

Louis Figuier, New York 1872. [Project Gutenberg 45596](https://www.gutenberg.org/ebooks/45596). Engravers not named here.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `song.legs` | Fig. 9. Posterior leg of a jumping insect | 7 | `f009` |
| `song.back` | Fig. 78. Cicada (Male) | 102 | `f078` |
| `eyes.back` | Fig. 226. Attacus (Bombyx) Mylitta | 244 | `f226` |
| `claws.head` | Fig. 448. Stag Beetle (Lucanus cervus) | 466 | `f448` |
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
| `venom.belly` | Gila monster (*Heloderma horridum*). Signed G. Mützel | 23 | `p3023` |
| `venom.head` | Lancehead (*Trimeresurus lanceolatus*). Signed G. Mützel | 103 | `p3103` |
| `scales.belly`, `scales.tail` | Girdle-tailed lizard (*Zonurus cordylus*) | 20 | `p3020` |

## Het Leven der Dieren, part 1, chapter 11 (even-toed animals)

A. E. Brehm, Dutch edition, no year on the title page. [Project Gutenberg 23925](https://www.gutenberg.org/ebooks/23925). As above.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `fur.back`, `fur.belly` | Musk ox (*Ovibos moschatus*) | – | `p1449` |
| `cow.town` | Fribourg cow (*Bos taurus friburgensis*) | – | `p1466` |
| `gut.back`, `gut.legs` | Harrison pig | – | `p1525` |
| `fat.back` | Bactrian camel (*Camelus bactrianus*). Signed W. Kuhnert (1865–1926*) | 426 | `p1426` |
| `fat.head` | Hippopotamus (*Hippopotamus amphibius*). Signed Specht | 533 | `p1533` |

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
| `bridge2.town` | Fig. 52. Trestle Bridge | 119 | `fig052` |
| `bridge3.town` | Fig. 147e. The Tower Bridge, the middle of it | 300 | `fig147e` |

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
| `vaccine.town` | Injecting syringe (among stings, fangs and poisoned arrows), the needle shortened | 65 | `i_065_lg` |
| `sewers.town` | Tunnel of mole; sewer | 496 | `i_496_lg` |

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
## Cassell's Natural History, vol. 1

Edited by P. Martin Duncan (1824–1891), this printing 1896. [Project Gutenberg 55660](https://www.gutenberg.org/ebooks/55660). Engravers not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `memory.head` | Front and side face of the orang (the side face) | 61 | `i_061` |
| `heart.tail` | Rete mirabile (a bundle of fine blood vessels), A: general appearance | 245 | `i_245` |

## Cassell's Natural History, vol. 3

Edited by P. Martin Duncan (1824–1891), this printing 1893. [Project Gutenberg 63592](https://www.gutenberg.org/ebooks/63592). Engravers not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `fat.tail` | Beaver | 98 | `i_098` |
| `trunk.back` | Great ant-bear | 177 | `i_177` |
| `eggs.belly` | Diagrammatic section of a fowl's egg | 252 | `i_252` |
| `gut.head` | Head of the (true) camel. Signed with a monogram nobody has read yet | 73 | `i_073` |
| `spine.head` | Skeleton of the giraffe | 44 | `i_044_large` |
| `scales.head` | Five-fingered pangolin | 175 | `i_175` |
| `scales.legs` | Hind view of tarsus of serpent eagle, showing the reticulated arrangement of scales | 274 | `i_274b` |
| `beak.belly` | Skull of the grey parrot (the lower jaw) | 323 | `i_323` |
| `beak.back` | Bill of toucan (the upper half) | 341 | `i_341` |

## A Practical Physiology

Albert F. Blaisdell, Boston, preface dated August 1897. [Project Gutenberg 10453](https://www.gutenberg.org/ebooks/10453). Artists not named. The scan has no page numbers. Letters and pointing lines inside the drawings are painted out.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `ears.back` | Fig. 138. The pinna, or auricle | – | `fig138` |
| `ears.tail` | Fig. 140. Ear-bones (anterior view) | – | `fig140` |
| `ears.belly` | Fig. 142. Bony internal ear of right side | – | `fig142` |

## A Text-book of Entomology

Alpheus S. Packard (1839–1905*), New York 1898. [Project Gutenberg 64677](https://www.gutenberg.org/ebooks/64677).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `eggs.tail` | Fig. 484. Egg-masses of Chironomus, A: string of eggs of *C. dorsalis*. After Miall | 516 | `i_538b` |

## Het Leven der Dieren, part 1, chapter 7 (rodents)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 20530](https://www.gutenberg.org/ebooks/20530). The number in the file name is part and page.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `ears.legs` | *Scirtetes jaculus*, a jerboa. Signed G. Mützel | 296 | `p1296` |
| `ears.head` | Mountain hare (*Lepus timidus*). Monogram “Sp”, engraver C. G. Specht, so probably F. Specht (1839–1909*) | 351 | `p1351` |

## Het Leven der Dieren, part 1, chapters 8 to 10 (edentates, elephants, odd-toed animals)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 20542](https://www.gutenberg.org/ebooks/20542).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `trunk.tail` | Tamandua (*Tamandua tetradactyla*). Signed Mützel | 365 | `p1365` |
| `trunk.head`, `memory.legs` | Asian elephant (*Elephas asiaticus*). Signed Specht | 379 | `p1379` |
| `scales.back` | Steppe pangolin (*Manis Temminckii*) | 373 | `p1373` |

## Het Leven der Dieren, part 1, chapters 14 and 15 (marsupials, monotremes)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 24009](https://www.gutenberg.org/ebooks/24009).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `eggs.head` | Platypus (*Ornithorhynchus anatinus*). Monogram, probably “Sp” for Specht | 592 | `p1592` |

## Het Leven der Dieren, part 2, chapter 1 (tree birds)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 28746](https://www.gutenberg.org/ebooks/28746).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `memory.back` | Nutcracker (*Nucifraga caryocatactes*). Signed G. Mützel | 167 | `p2167` |

## Het Leven der Dieren, part 3, chapter 5 (amphibians)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 44834](https://www.gutenberg.org/ebooks/44834).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `eggs.legs` | Midwife toad, male (*Alytes obstetricans*). Signed G. Mützel | 159 | `p3159-1` |
| `eggs.back` | Surinam toad (*Pipa americana*). Signed G. Mützel | 159 | `p3159-2` |
| `lungs.head` | Greater siren (*Siren lacertina*), which has both gills and lungs | 172 | `p3172` |

## Het Leven der Dieren, part 3 (fishes)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 52341](https://www.gutenberg.org/ebooks/52341).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `memory.tail` | Sea-horse (*Hippocampus antiquorum*). Signed G. Mützel | 318 | `p3318` |

## Het Leven der Dieren, part 3 (arachnids)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 61292](https://www.gutenberg.org/ebooks/61292). Pages from the file names only.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `venom.tail` | Fight between a sun spider and a scorpion. Signed Morin, engraved by Kaeseberg & Oertel | 580 | `p3580` |
| `venom.legs` | Apulian tarantula, male (*Tarantula Apuliae*). No signature seen | 597 | `p3597` |

## Het Leven der Dieren, part 3, chapter 7 (molluscs)

A. E. Brehm (1829–1884), Dutch edition, no year on the title page. [Project Gutenberg 62626](https://www.gutenberg.org/ebooks/62626). Page from the file name only.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `memory.belly` | Shell of *Nautilus pompilius*, sawn through beside the axis. No signature seen | 686 | `p3686` |

## Extinct Monsters

H. N. Hutchinson, fifth edition, London 1897. [Project Gutenberg 42584](https://www.gutenberg.org/ebooks/42584). Illustrations by J. Smit and others.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `spine.legs` | Fig. 16. Limb-bones of Allosaurus, the hind leg (after Marsh) | 83 | `fig_16` |
| `spine.tail` | Fig. 21. Skeleton of Iguanodon Bernissartensis | 100 | `fig_21` |
| `spine.back` | Fig. 25. Skeleton of Stegosaurus ungulatus (after Marsh) | 112 | `fig_25` |

## The Cambridge Natural History, vol. 10: Mammalia

Frank E. Beddard, 1902. The scan is of a reprint from 1958. [Project Gutenberg 39887](https://www.gutenberg.org/ebooks/39887).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `spine.belly` | Fig. 98. Skeleton of Three-toed Sloth, Bradypus tridactylus (after de Blainville) | 172 | `098` |

## A Treatise on Physiology and Hygiene

Joseph C. Hutchison, New York 1872 (entered 1870). [Project Gutenberg 34211](https://www.gutenberg.org/ebooks/34211). Not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `heart.head` | Fig. 28. The Heart and Large Vessels | 109 | `fig_028` |
| `heart.belly` | Fig. 29. Section of the Heart | 110 | `fig_029` |
| `lungs.belly` | Fig. 34. Organs of the Chest | 124 | `fig_034` |
| `lungs.legs` | Fig. 35. Larynx, Trachea, and Bronchial Tubes | 125 | `fig_035` |
| `lungs.back` | Fig. 37. Section of the Lungs | 126 | `fig_037` |

## A Treatise on Anatomy, Physiology, and Hygiene

Calvin Cutter, New York 1858 (entered 1852). [Project Gutenberg 30541](https://www.gutenberg.org/ebooks/30541). Not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `lungs.tail` | Fig. 92. A bronchial tube with its air-vesicles, much magnified | 214 | `f092` |

## Special Report on Diseases of the Horse

US Department of Agriculture, Bureau of Animal Industry, Washington 1916 (first edition 1890). [Project Gutenberg 23403](https://www.gutenberg.org/ebooks/23403). Not named. A colour plate, turned into ink.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `heart.back`, `heart.legs` | Plate XXI. Circulatory apparatus | after 248 | `plate21` |

## Special Report on Diseases of Cattle

US Department of Agriculture, Bureau of Animal Industry, Washington 1923. [Project Gutenberg 30310](https://www.gutenberg.org/ebooks/30310). Not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `placenta.belly` | Plate XII. Fetal calf within its membranes (at mid term) | after 211 | `platexii` |
| `placenta.legs` | Plate XV. Normal position of calf in utero (the cow's hind leg) | after 211 | `platexv` |

## The Works of Francis Maitland Balfour, vol. 3

Francis M. Balfour (1851–1882), Memorial Edition, London 1885. [Project Gutenberg 45019](https://www.gutenberg.org/ebooks/45019). From Huxley after Colin.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `placenta.back` | Fig. 158. Cotyledon of a Cow, the foetal and maternal parts half separated | 255 | `fig_158` |

## The Evolution of Man

Ernst Haeckel (1834–1919), translated by Joseph McCabe, London 1912. [Project Gutenberg 8700](https://www.gutenberg.org/ebooks/8700).

| Pieces | Picture | Page | File |
|---|---|---|---|
| `placenta.tail` | Fig. 200. The womb with placenta and cord, from the picture of a mature human foetus (from Bernhard Schultze). The foetus isn't in the piece | 169 | `fig200` |
| `placenta.head` | Fig. 289. Embryo of a bear (Ursus arctos), B from the left | 272 | `fig289` |

## Das Protistenreich

Ernst Haeckel (1834–1919), Leipzig 1878. [Project Gutenberg 75352](https://www.gutenberg.org/ebooks/75352). Woodcuts, engraver not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `lysosome.cell` | Fig. 15. Prorodon teres, a ciliate full of swallowed food | – | `fig15c` |
| `engulf.cell` | Fig. 17. An Acineta that has seized a ciliate and is sucking it out | – | `fig17c` |
| `oxygen.cell` | Fig. 28. A single silica shell of Collosphaera (spinosa) | – | `fig28c` |
| `spindle.cell` | Fig. 38. Diploconus (fasces) | – | `fig38c` |
| `slime.cell` | Fig. 43 A. Plasmodium of the slime mould Didymium leucopus, a part of it | – | `fig43c` |

## The Microscope: its History, Construction, and Application

Jabez Hogg (1817–1899), 15th edition, London 1898 (first edition 1854). [Project Gutenberg 61233](https://www.gutenberg.org/ebooks/61233). Illustrated "by Tuffen West and other artists", says the title page.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `plasmid.cell` | Fig. 286 D. Ulvæ, a filament of cells, the loop only | 412 | `fig_286` |
| `foot.cell` | Fig. 325. Amœba, Proteus animalcule, magnified 600 diameters (Warne) | 481 | `fig_325` |
| `waste.cell` | Fig. 329. Globigerina and other bodies taken in deep sea soundings, a part of it | 487 | `fig_329` |
| `pump.cell` | Fig. 340. Spongia panicea, bread-crumb sponge, with its currents | 506 | `fig_340` |
| `breather.cell` | Fig. 401. Breathing aperture or spiracle of silkworm | 606 | `fig_401` |

## Parasites: a Treatise on the Entozoa of Man and Animals

T. Spencer Cobbold (1828–1886), London 1879. [Project Gutenberg 45923](https://www.gutenberg.org/ebooks/45923). The picture is after Bristowe and Rainey.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `quiet.cell` | Fig. 36. Larval Trichina coiled within its capsule | 153 | `f36` |

## The Invention of Printing

Theodore L. De Vinne (1828–1914), New York 1876. [Project Gutenberg 51034](https://www.gutenberg.org/ebooks/51034). A mark at the edge, cut away, looks like "Photo-Eng. Co.".

| Pieces | Picture | Page | File |
|---|---|---|---|
| `writing.town` | Roman Scrinium, with Rolls of Papyrus | 43 | `i048` |

## Scenes and Characters of the Middle Ages

Edward L. Cutts (1824–1901), this printing London 1911 (the book is older, first year not checked). [Project Gutenberg 42824](https://www.gutenberg.org/ebooks/42824). Redrawn from old manuscripts, artist not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `market.town` | A shop with its counter, from a manuscript in the French National Library | 511 | `img154` |

## A History of Domestic Manners and Sentiments in England during the Middle Ages

Thomas Wright (1810–1877), London 1862. [Project Gutenberg 59351](https://www.gutenberg.org/ebooks/59351). Drawn and engraved by F. W. Fairholt (1814–1866), says the title page.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `school.town` | No. 80. A Norman School | 118 | `i_n80` |

## Military and Religious Life in the Middle Ages and at the Period of the Renaissance

Paul Lacroix (1806–1884), London 1870 (year from Project Gutenberg, not on the title page). [Project Gutenberg 73559](https://www.gutenberg.org/ebooks/73559). Engraver not named here.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `bridge.town` | Fig. 29. The fortified Bridge of Lamentano, near Rome | 33 | `i_p033` |

## An Account of the Manners and Customs of the Modern Egyptians

Edward William Lane (1801–1876), first printed 1836, this printing about 1890. [Project Gutenberg 70796](https://www.gutenberg.org/ebooks/70796). Drawn on the block by Lane himself, says the preface.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `baths.town` | Section of the Harárah (the hot room of a bath in Cairo) | 310 | `p3110_ill` |

## The Boy's Book of Trades and the Tools Used in Them

Anonymous, London, George Routledge and Sons, 1866. [Project Gutenberg 69841](https://www.gutenberg.org/ebooks/69841). Engraver not named.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `smithy2.town` | Forge | 97 | `illus074` |
| `smithy.town` | Anvil, on the sheet of the blacksmith's tools | 99 | `illus075` |

## Old and New London, vol. 1

Walter Thornbury (1828–1876), London, Cassell, Petter & Galpin, no year in the scan (1870s). [Project Gutenberg 31412](https://www.gutenberg.org/ebooks/31412). Two of the pictures have a signature in the lower left corner that I can't read; it isn't in the pieces. The page is the scan's own marker. The file name is probably the printed page.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `school2.town` | City of London School | 782 | `p379` |
| `market2.town` | The First Royal Exchange | 1020 | `p498` |
| `bank2.town` | The Present Royal Exchange, the Latin inscription wiped out | 1031 | `p504` |

## Bacteria, Especially as They Are Related to the Economy of Nature

George Newman (1870–1948), New York and London 1899. [Project Gutenberg 48793](https://www.gutenberg.org/ebooks/48793). Unsigned diagram.

| Pieces | Picture | Page | File |
|---|---|---|---|
| `vaccine2.town` | Miquel's Flask | 97 | `i_b_097` |
