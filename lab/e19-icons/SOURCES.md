# E19: where the old prints come from

Only the direction "Old print" uses pictures from books: 22 icons from 22 pictures in 10 books. All were found as scans at [Project Gutenberg](https://www.gutenberg.org/), and all ten books were already used in [E16](../e16-paper/SOURCES.md). No new book was fetched. `tools/cut-prints.py` cuts them, and `tools/prints.json` says from where in each picture.

Every other direction is drawn by the code, and today's icons are copied from `play/ui/art.js`. The pictures behind the slips (`scenes/`) are baked from E16, so their sources are listed there.

## How sure is it?

The same reading as in [E16](../e16-paper/SOURCES.md#how-sure-is-it), by somebody who isn't a lawyer:

- **United States:** all ten were printed before 1929, so the pictures are in the public domain.
- **Norway and the rest of Europe:** most of the engravers are not named. For the books from the 1860s and 1870s, somebody would have had to live past 1954 for it to matter. The three artists named in *Reptiles and Birds* are A. Mesnel, whose dates I haven't found, A. de Neuville (died 1885) and É. Riou (died 1900). I haven't checked who drew the stilt, the wing or the raven.
- **Least sure:** the eye, from Routledge's book of 1900, which added new pictures to those from 1876. Swap it or have it checked before a release that costs money.

## The pictures

| Icon | Picture | File | Book |
|---|---|---|---|
| Enzyme | Fig. 16. Operculina | `i_109b` | The Ocean World |
| Bubble | Fig. 18. Cassidulina | `i_109d` | The Ocean World |
| Mito | Fig. 29. Paramecium aurelia | `i_122` | The Ocean World |
| Snippet | Fig. 32. Spirillum | `i_126a` | The Ocean World |
| Virus | Fig. 23. Siderolites calcitrapoides | `i_111a` | The Ocean World |
| Numbing | Fig. 85. Aurelia aurita | `i_224` | The Ocean World |
| Quick | Fig. 319. Loligo vulgaris | `i_516` | The Ocean World |
| Hungry | Fig. 394. The frog-fish (Lophius piscatorius) | `i_680` | The Ocean World |
| Cilia | Coleps hirtus | `i_081` | Marvels of Pond-life |
| Jaws | Skull of aard-wolf | `i_086` | Cassell's Natural History |
| Enormous | Sperm whale | `i_253` | Cassell's Natural History |
| Long legs | Fig. 116. Stilt bird | `i_340` | Reptiles and Birds |
| Thief | Fig. 216. The raven | `i_526` | Reptiles and Birds |
| Wings | Fig. 279. Wing of an eagle | `i_612` | Reptiles and Birds |
| Eyes | Fig. 234. Vertical section of the eye | `fig234` | Discoveries and Inventions |
| Shell | Fig. 90. Ammonites Turneri | `illo225` | The World Before the Deluge |
| Lodger | Fig. 70. Bed bug, magnified | `f070` | The Insect World |
| Cooking | Fig. 199. Earthen vessel placed on its support | `i_322b` | Primitive Man |
| Sails | Sailing raft | `i_003_lg` | Nature's Teachings |
| Houses | Nests of Myrapetra, with porches: the porch | `i_183_lg` | Nature's Teachings |
| Stories | Magic lantern | `i_295_lg` | Nature's Teachings |
| Steam | Fig. 119. Road and farm locomotive | `illo384` | Growth of the Steam-Engine |

Five of them are not what the card says. The enzyme and the bubble are shells of tiny sea creatures, the mito is a whole single-celled animal, and the snippet is a bacterium. The virus is another sea shell: nobody had seen a virus when these books were printed.

## The books

- Louis Figuier, *The Ocean World*, London, 1868 or 1869. [47626](https://www.gutenberg.org/ebooks/47626)
- Louis Figuier, *Reptiles and Birds*, New York 1870. [45873](https://www.gutenberg.org/ebooks/45873)
- Louis Figuier, *The World Before the Deluge*, London, no year in the scan. [39723](https://www.gutenberg.org/ebooks/39723)
- Louis Figuier, *The Insect World*, New York 1872. [45596](https://www.gutenberg.org/ebooks/45596)
- Louis Figuier, *Primitive Man*, London 1870. [42380](https://www.gutenberg.org/ebooks/42380)
- J. G. Wood, *Nature's Teachings*, 1877. [53300](https://www.gutenberg.org/ebooks/53300)
- Henry J. Slack, *Marvels of Pond-life*, London 1871. [36903](https://www.gutenberg.org/ebooks/36903)
- P. Martin Duncan (editor), *Cassell's Natural History*, vol. 2, this printing 1896. [59906](https://www.gutenberg.org/ebooks/59906)
- Robert Routledge, *Discoveries and Inventions of the Nineteenth Century*, London 1900. [54475](https://www.gutenberg.org/ebooks/54475)
- Robert H. Thurston, *A History of the Growth of the Steam-Engine*, this printing 1886. [35916](https://www.gutenberg.org/ebooks/35916)
