// ─────────────────────────────────────────────────────────────
//  THE DECK. Edit this file to change the cards.
//
//  Cards are numbered automatically (I, II, III…) in the order below.
//
//  On the card itself: name, glyph (icon), fortune.
//  glyph:  a text symbol, or 'svg:pin' / 'svg:ballot' / 'svg:shoe' / 'svg:phone' / 'svg:bottle' (see icons.js).
//
//  explore: the Explore page.
//    title     the page heading
//    sections  each has a heading, paras (paragraphs), optional bars (chart) and paras2 (text after the chart)
//              Start a line with '• ' for a bullet; wrap words in **double stars** for bold.
//              Start a line with '= ' for an equation box ('= formula|caption').
//    sources   numbered list of links at the bottom
// ─────────────────────────────────────────────────────────────

const deck = [
  {
    "name": "The Census",
    "suit": "Math",
    "glyph": "svg:ballot",
    "title": "How Big Was Green Town?",
    "fortune": "You are one among thousands, and still you are counted.",
    "explore": {
      "sections": [
        {
          "heading": "Green Town is a real place",
          "paras": [
            "Ray Bradbury was born on August 22, 1920, in Waukegan, Illinois, not more than 40 miles north of Chicago. As Bradbury confirmed in a number of interviews, 1920s Waukegan served as the inspiration for Green Town. Indeed, as a boy, Bradbury really did help his family make dandelion wine.",
            "In order to determine just how many people lived in Green Town in the summer of 1928, we can consult the U.S. Census about Waukegan."
          ]
        },
        {
          "heading": "The Census",
          "paras": [
            "The census counts everyone in the country every ten years, or at least tries to. Of course, counting every head in a city is a nigh impossible task, but these numbers are nonetheless pretty close. Waukegan’s population, as determined by the census, is shown below:",
            "• **1910:** 16,069",
            "• **1920:** 19,226",
            "• **1930:** 33,499",
            "Unfortunately for us, 1928 falls between two census years. We are left no choice but to estimate."
          ]
        },
        {
          "heading": "Estimate 1: Straight Line",
          "paras": [
            "Let us assume that the town grew by the same number of people every year.",
            "From 1920 to 1930, the town grew by 33,499 − 19,226 = 14,273 people.",
            "1928 is eight tenths of the way, so by 1928 the population should’ve grown by 0.80 × 14,273 = 11,418 people.",
            "Adding that to our original count for 1920, we get an estimate of 19,226 + 11,418 ≈ **30,644 people**."
          ]
        },
        {
          "heading": "Estimate 2: Steady Percentage Growth",
          "paras": [
            "Instead of growing by some fixed number of people, towns often grow by a set percentage. Let’s say that this yearly growth factor was r. In other words, if the population in 1920 was 10, then the population in 1921 would be 10 × r.",
            "= 19,226 × r¹⁰ = 33,499|ten years of growth turn the 1920 count into the 1930 count",
            "• r¹⁰ = 33,499 ÷ 19,226 ≈ 1.742, so r = 1.742^(1/10) ≈ **1.057**: about 5.7% growth every year",
            "• 1928 estimate: 19,226 × 1.057⁸ ≈ **29,978 people**",
            "29,978 and our original estimate of 30,644 aren’t too far off from one another."
          ],
          "bars": {
            "unit": "",
            "decimals": 0,
            "trim": true,
            "caption": "Population of Waukegan, Illinois (1928 is our estimate)",
            "rows": [
              {
                "label": "1910 census",
                "value": 16069
              },
              {
                "label": "1920 census",
                "value": 19226
              },
              {
                "label": "1928 (estimate)",
                "value": 30000
              },
              {
                "label": "1930 census",
                "value": 33499
              },
              {
                "label": "2020 census",
                "value": 89321
              }
            ]
          }
        },
        {
          "heading": "A small town that was booming",
          "paras": [
            "It turns out Waukegan grew **74%** between 1920 and 1930. Waukegan may have been small, especially by today’s standards, but it was one of the fastest growing towns of the 1920s. In the 2020 census, Waukegan had a population of 89,321, roughly three times our estimates for 1928."
          ]
        }
      ],
      "sources": [
        {
          "title": "Ray Bradbury: born August 22, 1920, in Waukegan; 1920s Waukegan becomes Green Town (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Ray_Bradbury"
        },
        {
          "title": "Dandelion Wine: Green Town is a fictionalized Waukegan (Britannica)",
          "url": "https://www.britannica.com/biography/Ray-Bradbury"
        },
        {
          "title": "Waukegan, on the western shore of Lake Michigan, became the model for Green Town (Harry Ransom Center)",
          "url": "https://sites.utexas.edu/ransomcentermagazine/2012/06/15/ray-bradbury/a-photograph-of-ray-bradbury-age-three-bradbury-spent-most-of-his-childhood-in-waukegan-illinois-a-small-community-on-the-western-shore-of-lake-michigan-waukegan-became-the-model-for-the-green-t/"
        },
        {
          "title": "Bradbury picked bags of dandelions for the family’s wine (Lake County History)",
          "url": "https://lakecountyhistory.blogspot.com/search/label/Ray%20Bradbury"
        },
        {
          "title": "Waukegan historical census populations, 1860–2010",
          "url": "https://wikipedia2006.classicistranieri.com/en/w/a/u/Waukegan%2C_Illinois_45dd.html"
        },
        {
          "title": "Waukegan 1930 population: 33,499 (Encyclopedia of Chicago)",
          "url": "https://encyclopedia.chicagohistory.org/pages/1328.html"
        },
        {
          "title": "Waukegan 2020 census: 89,321 (U.S. Census Bureau QuickFacts)",
          "url": "https://www.census.gov/quickfacts/fact/table/waukegancityillinois/INC110222"
        }
      ]
    }
  },
  {
    "name": "The Machine",
    "suit": "Engineering",
    "glyph": "⚙",
    "title": "Why the Happiness Machine Failed",
    "fortune": "The finest machine you will ever own sits at your dinner table.",
    "explore": {
      "sections": [
        {
          "heading": "Uh Oh",
          "paras": [
            "Leo Auffmann, Green Town’s resident tinkerer, dedicates himself to the construction of a “Happiness Machine”. He spends days building the contraption in his garage. The finished machine could show sunsets, faraway cities like Paris, by all means fantastical sights. But none suffice to satisfy his family. The machine even makes his wife Lena cry. At the end of the day the machine catches fire and burns.",
            "Leo takes a look through the window of his house, and upon seeing his family content in going about their evening, he realizes that he had been ignoring the real happiness machine this whole time.",
            "An engineer would call this a failure."
          ]
        },
        {
          "heading": "How engineers are supposed to design",
          "paras": [
            "Engineers generally adhere to a cycle called the **engineering design process**. Now, naturally, the process varies from industry to industry and application to application. Below is the version that NASA’s Jet Propulsion Laboratory subscribes to:",
            "• Identify the problem",
            "• Brainstorm solutions",
            "• Select a design",
            "• Build a model or prototype",
            "• Test and evaluate",
            "• Optimize (improve) the design",
            "• Share the solution",
            "Of all these no doubt crucial steps, it is said that the first matters most. For what good is engineering if the engineer hasn’t really found a problem in the first place?"
          ]
        },
        {
          "heading": "Leo’s mistake(s)",
          "paras": [
            "• **He skipped step 1.** Leo never asked his family what might make them happy. Sound engineering must begin with careful consideration of the needs of the people a design is made for. Clearly, Leo failed to consider the desires of his family.",
            "• **He never tested it.** The FDA doesn’t allow companies to market drugs before rigorous trials and testing. The Happiness Machine, however, went directly from the garage to the family, without any preliminary testing. With no tests to catch them earlier, the flaws of the design were revealed only upon the machine’s first use.",
            "• **He measured the wrong thing.** Excitement isn’t quite the same as happiness. Sure, the machine showed users exciting things. But that doesn’t necessarily make people happy. Clearly, the machine didn’t make Lena happier.",
            "• **It wasn’t safe.** The machine literally burnt down."
          ]
        },
        {
          "heading": "Science on Happiness",
          "paras": [
            "In a famous 1978 study, psychologists interviewed 22 Illinois lottery winners. They weren’t any happier than people who hadn’t won. In fact, they found less satisfaction in everyday things like breakfast or idle conversation.",
            "Psychologists have named this phenomenon the **hedonic treadmill**: one tends to feel empty after a big exciting change, for now they must drift slowly back to their usual, decidedly lower level of happiness. This is precisely the problem with the Happiness Machine. The machine delivers a quick “hit” of excitement that makes everyday life feel boring."
          ]
        },
        {
          "heading": "Verdict",
          "paras": [
            "Leo made his best attempt at delivering happiness but neglected to find the happiness already within his family. Beyond the engineering design process, his final realization makes clear that we all could make use of a smidge more gratitude for the things we take for granted."
          ]
        }
      ],
      "sources": [
        {
          "title": "Engineering design process steps (NASA Jet Propulsion Laboratory)",
          "url": "https://www.jpl.nasa.gov/edu/pdfs/engineering_design_process_light.pdf"
        },
        {
          "title": "Define the problem: what is the need, and who has it? (Science Buddies)",
          "url": "https://sciencebuddies.org/science-fair-projects/engineering-design-process/engineering-design-process-steps"
        },
        {
          "title": "Lottery winners and accident victims: is happiness relative? (Brickman et al., 1978)",
          "url": "https://pubmed.ncbi.nlm.nih.gov/690806/"
        },
        {
          "title": "Hedonic treadmill (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Hedonic_treadmill"
        }
      ]
    }
  },
  {
    "name": "The Witch",
    "suit": "Science",
    "glyph": "☾",
    "title": "The Tarot Witch!",
    "fortune": "Look behind the glass. There is always a gear.",
    "explore": {
      "sections": [
        {
          "heading": "Is she alive?",
          "paras": [
            "In exchange for naught but a coin, a peculiar inhabitant of the Green Town penny arcade tells all those who dare their fortune. Of course, this inhabitant is none other than the Tarot Witch, a wax fortune-teller in a glass case. Douglas deludes himself into believing the witch is alive and is calling for help.",
            "I based this website off of the Tarot Witch. In designing this website, I began to question how exactly the real Tarot Witches worked."
          ]
        },
        {
          "heading": "Real machines",
          "paras": [
            "Fortune-teller machines are not one of Bradbury’s inventions; they were a staple feature of the likes of penny arcades and boardwalks. A fortune-teller machine is one kind of **automaton**, a self-operating mechanical figure. Upon the insertion of a coin, the machine returns a card with a prediction of the future.",
            "Though, as is to be expected, there existed many varieties of these mechanical fortune-tellers, one of the more complicated inventions was called “Ask Grandma.” The attraction featured a life-size figure with movable hands, eyes, and head, and of course, one would be remiss to forget her crystal ball, which glowed whenever a coin was inserted."
          ]
        },
        {
          "heading": "Inner workings",
          "paras": [
            "• **The coin is used as a switch.** Upon the insertion of a coin, a lever is tripped, releasing the mechanism. An 1893 U.S. patent for a coin-controlled fortune-telling machine describes a little pocket on a lever, a pocket which would receive the coin upon insertion.",
            "• **A motor turns cams.** A cam is a shaped wheel. As it spins, a rod resting on its bumpy edge moves up and down. This motion is leveraged to turn heads or lift hands in deliberate patterns.",
            "• **A stack of cards.** Of course, these machines couldn’t really predict the future (or could they?). The dispensed card was simply the next card on the stack."
          ]
        },
        {
          "heading": "Other contraptions",
          "paras": [
            "The fortune-teller was not the only kind of automaton to deceive its beholders. In 1770, Wolfgang von Kempelen unveiled the **Mechanical Turk**, a chess automaton that beat the best human opponents around the world. Humanity could not build the artificial intelligence necessary for such a creation until well into the 20th century, by which time the Mechanical Turk was long gone, lost in a fire.",
            "The machine guarded a well-kept secret. A human chess grandmaster hid himself in the cabinet and, by candlelight, moved pieces with levers and magnets."
          ]
        }
      ],
      "sources": [
        {
          "title": "Fortune teller machine: automaton in penny arcades; “Ask Grandma” (Wikipedia)",
          "url": "https://wikipedia.com/wiki/Fortuneteller_machine"
        },
        {
          "title": "Fortune Teller Card Vendor, Exhibit Supply Co., 1920 (Museum of the Game)",
          "url": "https://arcade-museum.com/Trade-Stim/fortune-teller-card-vendor"
        },
        {
          "title": "Electric coin-controlled fortune-telling machine, U.S. Patent 507,768",
          "url": "https://patents.google.com/patent/US507768"
        },
        {
          "title": "Fortune teller arcade machines: cards dispensed from a stack (Nick Baldridge)",
          "url": "https://jt.kineticist.com/items/7ef7342f-f38a-48fd-9805-fef803eda990"
        },
        {
          "title": "The Mechanical Turk (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Mechanical_Turk"
        },
        {
          "title": "How a phony 18th-century chess robot fooled the world (History.com)",
          "url": "https://www.history.com/news/how-a-phony-18th-century-chess-robot-fooled-the-world"
        }
      ]
    }
  },
  {
    "name": "The Time Machine I",
    "suit": "Math",
    "glyph": "⧗",
    "title": "How Old Is Colonel Freeleigh?",
    "fortune": "An old voice will carry you farther than any train.",
    "explore": {
      "sections": [
        {
          "heading": "A living time machine",
          "paras": [
            "The boys call old Colonel Freeleigh a “time machine.” In today’s day and age, he may rightfully be called a fossil. The Colonel tells the boys about sights long gone, most notably those of the Civil War. A story from the Colonel was tantamount to traveling back in time."
          ]
        },
        {
          "heading": "How long ago was the Civil War?",
          "paras": [
            "The Civil War lasted from April 1861 to May 1865. By the summer of 1928, it had been",
            "• 1928 − 1861 = **67 years** since the war began",
            "• 1928 − 1865 = **63 years** since it ended",
            "63 years before 2026, for comparison, is 1963. Today’s Colonel Freeleigh would recount not the Civil War, but the Kennedy assassination."
          ]
        },
        {
          "heading": "How old were Civil War soldiers?",
          "paras": [
            "• In February 1862, Congress set **18** as the minimum age for service to the Union.",
            "• However, boys could nonetheless legally join as **drummer boys** from age **12**.",
            "• The average Civil War soldier was about **26**."
          ]
        },
        {
          "heading": "Calculations",
          "paras": [
            "If Freeleigh were a drummer boy, he would have been 12 in 1865. Born in 1853, he’d be 75 in 1928.",
            "If Freeleigh were the youngest legal soldier, he would have been 18 in 1861. Born in 1843, he’d be 85 in 1928.",
            "If Freeleigh were the average soldier, he would have been 26 in 1861. Born in 1835, he’d be 93 in 1928."
          ],
          "bars": {
            "unit": "yrs",
            "decimals": 0,
            "trim": true,
            "caption": "Colonel Freeleigh’s age in summer 1928, depending on how old he was in the war",
            "rows": [
              {
                "label": "Drummer boy (12 in 1865)",
                "value": 75
              },
              {
                "label": "Youngest soldier (18 in 1861)",
                "value": 85
              },
              {
                "label": "Average soldier (26 in 1861)",
                "value": 93
              }
            ]
          },
          "paras2": [
            "Colonel Freeleigh is at least 75, and if he served the Union as a soldier, his age may very well extend well past 90."
          ]
        },
        {
          "heading": "Rarity",
          "paras": [
            "Approximately two million men served the Union, but by 1928 very few remained. The exact number of remaining soldiers in 1928 is unknown, but a glance at the membership for veterans’ societies may provide some insight. The Grand Army of the Republic, a society for Union veterans, shrank as its members died:"
          ],
          "bars": {
            "unit": "",
            "decimals": 0,
            "trim": true,
            "caption": "Members of the Grand Army of the Republic (Union veterans’ society)",
            "rows": [
              {
                "label": "1890 (peak)",
                "value": 410000
              },
              {
                "label": "1923",
                "value": 71106
              },
              {
                "label": "1928",
                "value": 32614
              }
            ]
          },
          "paras2": [
            "32,614 ÷ 410,000 ≈ **8%**. By the summer in which Dandelion Wine takes place, we may estimate that only around 1 in 12 Civil War servicemen remained. The boys’ time machine was very rare indeed."
          ]
        }
      ],
      "sources": [
        {
          "title": "Underage enlistment: minimum age 18, musicians from 12 (Commonplace)",
          "url": "https://commonplace.online/article/underage-enlistment-in-the-united-states-and-the-confederacy/"
        },
        {
          "title": "The average Civil War soldier was about 26 (Soldier Studies)",
          "url": "https://www.soldierstudies.org/blog/?p=1453"
        },
        {
          "title": "Child soldiers of the Civil War: war dates April 12, 1861 – May 9, 1865 (Listverse)",
          "url": "https://listverse.com/2017/07/14/10-notable-child-soldiers-of-the-united-states-civil-war/"
        },
        {
          "title": "Grand Army of the Republic: peak membership 410,000 in 1890 (Wikipedia)",
          "url": "https://en.wikipedia.com/wiki/G.A.R."
        },
        {
          "title": "G.A.R. veterans at the start of 1923: 71,106 (TIME)",
          "url": "https://content.time.com/time/magazine/article/0,9171,715309,00.html"
        },
        {
          "title": "G.A.R. National Encampment, Denver 1928: membership 32,614 (Library of Congress)",
          "url": "https://webarchive.library.unt.edu/eot2008/20090111062824/http:/www.loc.gov/rr/main/gar/national/natlist.html"
        },
        {
          "title": "About two million men served in the Union forces (Massachusetts GAR history)",
          "url": "https://www.mass.gov/doc/the-history-and-legacy-of-the-grand-army-of-the-republic-in-massachusetts-by-ian-delahanty/download"
        }
      ]
    }
  },
  {
    "name": "The Time Machine II",
    "suit": "Electricity",
    "glyph": "svg:phone",
    "title": "The Long-Distance Call",
    "fortune": "Three minutes of a faraway city cost a whole day’s work.",
    "explore": {
      "sections": [
        {
          "heading": "The call",
          "paras": [
            "Colonel Freeleigh placed a long-distance phone call to a friend in Mexico City, not to talk, but just to listen, to relish the sounds of a faraway place. The technology necessary for such an operation was rather new, and fairly expensive, too."
          ]
        },
        {
          "heading": "Brand-new invention",
          "paras": [
            "Telephone service between the United States and Mexico City had only opened as recently as **September 1927**, less than a year before the Colonel’s phone call, the inaugural call a formal exchange between President Calvin Coolidge in D.C. and President Calles on the other end of the line."
          ]
        },
        {
          "heading": "Estimated cost",
          "paras": [
            "Exact rates for these century-old calls are hard to come by, but whatever little is available offers some insight.",
            "• **Known price:** in 1930, a 3-minute call from New York to San Francisco cost **$8.75**. In 1915 the same call was $20.70.",
            "• **Distances:** New York to San Francisco is roughly **2,570 miles**. The distance from Waukegan (upon which Green Town is based) to Mexico City is about **1,689 miles**.",
            "• **Assumption:** The longer the distance, the higher the price. Let us assume the price is roughly proportional to the distance.",
            "Estimate: $8.75 × (1,689 ÷ 2,570)≈ **$5.75 for 3 minutes**."
          ]
        },
        {
          "heading": "$5.75 in 1928",
          "paras": [
            "Factory wages at the time did not often exceed **60 to 75 cents an hour**."
          ],
          "bars": {
            "unit": "hrs",
            "decimals": 1,
            "trim": true,
            "caption": "Hours of work to pay for the Colonel’s call",
            "rows": [
              {
                "label": "At 50¢ an hour",
                "value": 11.5
              },
              {
                "label": "At 62¢ an hour",
                "value": 9.3
              },
              {
                "label": "At 75¢ an hour",
                "value": 7.7
              }
            ]
          },
          "paras2": [
            "The Colonel traded three minutes of listening for a full day’s pay."
          ]
        },
        {
          "heading": "The underlying technology",
          "paras": [
            "A phone converts between sound and variable electric current, current which is sent through copper wires to a phone on the other end which may convert current back into sound. The signal, though not instant, moves at a significant fraction of the speed of light.",
            "To cross the 1,700 miles to Mexico City would take no longer than a tenth of a second."
          ]
        }
      ],
      "sources": [
        {
          "title": "U.S.–Mexico telephone service opened by Coolidge and Calles, 1927 (TIME)",
          "url": "https://content.time.com/time/magazine/article/0,9171,769381,00.html"
        },
        {
          "title": "First U.S.–Mexico presidential telephone call, September 29, 1927 (Expansión)",
          "url": "https://expansion.mx/tendencias/2026/08/30/antes-de-telmex-dos-companias-telefonicas-competian"
        },
        {
          "title": "A 3-minute New York–San Francisco call cost $8.75 in 1930",
          "url": "https://sermons.logos.com/sermons/30183-00435"
        },
        {
          "title": "The same call cost $20.70 in 1915 (History Facts)",
          "url": "https://historyfacts.com/?p=18402"
        },
        {
          "title": "Mexico City–Chicago distance: 1,689 miles (Expedia)",
          "url": "https://www.expedia.com/cn/lp/flight-routes/viva-from-mexico-city-intl-to-chi-all-airports/vb/mex/chi"
        },
        {
          "title": "Auto industry wages, 1928: about 75¢ an hour (U.S. Bureau of Labor Statistics)",
          "url": "https://fraser.stlouisfed.org/files/docs/publications/bls/bls_0502_1929.pdf"
        },
        {
          "title": "Foundry wages, 1927: about 62¢ an hour (U.S. Bureau of Labor Statistics)",
          "url": "https://fraser.stlouisfed.org/files/docs/publications/bls/bls_0471_1928.pdf"
        }
      ]
    }
  },
  {
    "name": "The Current",
    "suit": "Electricity",
    "glyph": "ϟ",
    "title": "Electricity in 1928: The Green Machine & the Trolley",
    "fortune": "What runs on a wire must one day run without it.",
    "explore": {
      "sections": [
        {
          "heading": "Two electric machines",
          "paras": [
            "Even during its infancy, electricity runs two of Green Town’s most notable machines. Miss Fern and Miss Roberta drive the **Green Machine**, a quiet electric car, until they strike an unfortunate Mr. Quartermain. Mr. Tridden drives the town’s **trolley**, until it is replaced in due time with busing."
          ]
        },
        {
          "heading": "The real Green Machine",
          "paras": [
            "Despite what today’s EVs and hybrids may have you believe, electric cars were real and quite popular in the 1920s. The most renowned American maker, Detroit Electric, built these automobiles between 1907 and 1939. Whereas today’s EVs operate on Lithium-Ion batteries, the EVs of the Roaring Twenties relied on rechargeable lead-acid batteries, suffice for **80 miles** on a charge and a top speed of **20 mph**.",
            "In particular, these EVs were marketed especially to women. They started without a hand crank and ran both cleanly and quietly."
          ]
        },
        {
          "heading": "Quiet Danger",
          "paras": [
            "At sufficiently low speeds, an electric car makes almost no noise. A pedestrian may never hear it coming. Even today, U.S. law requires that EVs make some noise when traveling below 18.6 mph, a threshold at which the sound of air resistance renders said noise useless. This is precisely the reason behind EVs’ characteristic eerie sound."
          ]
        },
        {
          "heading": "The bump",
          "paras": [
            "The energy of a moving car is a function of its mass and velocity. Kinetic energy is:",
            "= KE = ½ × m × v²|mass in kilograms, speed in meters per second, energy in joules",
            "We don’t know exactly how much the Green Machine weighed, but 1,000 kg is a reasonable guess. Notice that velocity is squared, meaning that if the car’s speed doubles, its energy quadruples. At a leisurely 5 mph (2.2 m/s), the car carries about 2,500 J of energy. At 10 mph (4.5 m/s), that number climbs to about 10,000 J, and at its top speed of 20 mph (8.9 m/s), the car carries a whopping 40,000 J. For reference, a 90 mph fastball carries a little over 100 J."
          ],
          "bars": {
            "unit": "J",
            "decimals": 0,
            "trim": true,
            "caption": "Kinetic energy of a 1,000 kg car (estimate)",
            "rows": [
              {
                "label": "5 mph",
                "value": 2498
              },
              {
                "label": "10 mph",
                "value": 9992
              },
              {
                "label": "20 mph",
                "value": 39969
              }
            ]
          },
          "paras2": [
            "In other words, a gentle bump at a crawl carries only a fraction of the energy of a collision at full speed. Good news for Mr. Quartermain!"
          ]
        }
      ],
      "sources": [
        {
          "title": "Detroit Electric: lead-acid batteries, about 80 miles per charge (Wikipedia)",
          "url": "https://www.wikipedia.org/wiki/Detroit_Electric"
        },
        {
          "title": "Detroit Electric top speed about 20 mph (Wikiwand)",
          "url": "https://wikiwand.com/en/Detroit_Electric"
        },
        {
          "title": "Electric cars for well-to-do women; Clara Ford’s Detroit Electric (The Henry Ford)",
          "url": "https://www.thehenryford.org/collections/explore/sets/detail/electric-cars-for-well-to-do-women"
        },
        {
          "title": "Quiet electric cars must emit sound below 18.6 mph (InsideEVs)",
          "url": "https://insideevs.com/news/330043/quiet-car-rule-new-evs-must-emit-warning-sounds-in-us-by-2019/"
        },
        {
          "title": "NHTSA “Quiet Car” safety standard (U.S. Department of Transportation)",
          "url": "https://www.transportation.gov/briefing-room/nhtsa2716"
        }
      ]
    }
  },
  {
    "name": "The Sun",
    "suit": "Weather",
    "glyph": "☉",
    "title": "The Heat Wave",
    "fortune": "The air itself will weigh upon you. It is only water.",
    "explore": {
      "sections": [
        {
          "heading": "Summertime",
          "paras": [
            "Green Town summers are hot and humid, precisely the weather to inflict fevers. My own experiences in the sweltering Summer heat of India can attest heat’s astonishing ability to inflict illness. As mentioned in The Census card, Green Town is based on Waukegan, which sits atop the shore of Lake Michigan, where the summer air is known for humidity."
          ]
        },
        {
          "heading": "Sweat",
          "paras": [
            "Humans cool by sweating. That being said, sweat alone does not cool the body. It is the **evaporation** of sweat, the conversion of liquid into vapor, that draws energy away from the body in the form of heat.",
            "In humid air, however, sweat struggles to evaporate. Humid heat often exceeds dry heat in discomfort for this very reason."
          ]
        },
        {
          "heading": "Heat Index",
          "paras": [
            "To capture the exact feeling of heat, the National Weather Service combines temperature and humidity into a **heat index**. Naturally, the human body is complicated, and no simple formula can perfectly capture it. The NWS instead relies on a regression equation, a sort of best-fit formula, developed by meteorologist Lans Rothfusz in 1990, where T is the temperature (°F) and RH is the relative humidity (%):",
            "= HI = −42.379 + 2.049T + 10.143RH − 0.2248T·RH − 0.00684T² − 0.05482RH² + 0.00123T²·RH + 0.000853T·RH² − 0.00000199T²·RH²|the National Weather Service heat index equation"
          ]
        },
        {
          "heading": "Four Days at 90°F",
          "paras": [
            "Below are four days, each of which reads exactly 90°F on the thermometer:"
          ],
          "bars": {
            "unit": "°F",
            "decimals": 0,
            "trim": true,
            "caption": "How 90°F feels at different humidities (heat index)",
            "rows": [
              {
                "label": "90°F, 20% humidity",
                "value": 86
              },
              {
                "label": "90°F, 40% humidity",
                "value": 91
              },
              {
                "label": "90°F, 60% humidity",
                "value": 100
              },
              {
                "label": "90°F, 80% humidity",
                "value": 113
              }
            ]
          },
          "paras2": [
            "On a dry day, 90°F actually feels a bit cooler than 90°F, since sweat can do its job. With sufficient humidity, however, that same 90°F feels like **113°F**. The NWS starts issuing heat alerts when the heat index is expected to pass 105 to 110°F for at least two days straight.",
            "I’d be remiss not to note that these values are measured in the shade; in open sunlight, temperatures may feel up to 15°F hotter."
          ]
        }
      ],
      "sources": [
        {
          "title": "Heat index: high humidity slows the evaporation of sweat (NOAA JetStream)",
          "url": "https://noaa.gov/jetstream/synoptic/heat-index"
        },
        {
          "title": "What is the heat index? Evaporation is a cooling process (National Weather Service)",
          "url": "https://www.weather.gov/hgx/TemperatureHazardDashboard"
        },
        {
          "title": "The heat index equation, Rothfusz regression (NWS Weather Prediction Center)",
          "url": "https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml"
        },
        {
          "title": "Heat index values are for shade; direct sun can add up to 15°F (NWS Tampa Bay)",
          "url": "https://www.weather.gov/tbw/heatindex"
        },
        {
          "title": "Heat alerts when the heat index exceeds 105–110°F for two days (University of Wisconsin)",
          "url": "https://wxguys.ssec.wisc.edu/2020/07/13/hi/"
        }
      ]
    }
  },
  {
    "name": "The Fever",
    "suit": "Science",
    "glyph": "✚",
    "title": "Bottled Air",
    "fortune": "A cure in a bottle is half bottle and half belief.",
    "explore": {
      "sections": [
        {
          "heading": "The Cure",
          "paras": [
            "As may be expected with brutal humid heat, Douglas comes down with a fever. Attempts to break his fever are to no avail. That is until Mr. Jonas, the junkman, stops by in the middle of the night, bringing with him bottles of “air,” each labeled with the promise of a cool breeze from some delightful faraway place. How exactly does foreign air break a fever?"
          ]
        },
        {
          "heading": "Breaking a Fever",
          "paras": [
            "Body temperature is controlled by the **hypothalamus**, which maintains body temperature at a fixed **set point**. During illness and times of duress, chemicals called **pyrogens** raise that set point. Anything above 38°C (100.4°F) is labeled a fever. Common symptoms include:",
            "• **Chills.** When the set point rises, normal body temperature registers as too cold, so the body shivers to heat itself.",
            "• **The break.** When the illness passes, the set point returns to normal. The body is now too warm for its own setting, so it sweats to shed the extra heat.",
            "Mr. Jonas’s bottles held ordinary air, mostly nitrogen and oxygen, no different from the air already in Douglas’s room. Cool night air helps sweat evaporate, but the fever most likely broke on its own. Placebos can make people feel better, but they cannot cure an illness."
          ]
        }
      ],
      "sources": [
        {
          "title": "Fever: the hypothalamus sets the body’s temperature set point (NCBI StatPearls)",
          "url": "https://ncbi.nlm.nih.gov/books/NBK507838/"
        },
        {
          "title": "Chills, then sweating as the set point falls (Hospital Clínic Barcelona)",
          "url": "https://www.clinicbarcelona.org/en/assistance/be-healthy/fever/causes"
        },
        {
          "title": "Why do we feel cold during a fever? Pyrogens and the hypothalamus (Mental Floss)",
          "url": "https://mentalfloss.com/article/504325/why-does-having-fever-make-you-feel-cold"
        },
        {
          "title": "Evaporation of sweat cools the body (NOAA JetStream)",
          "url": "https://noaa.gov/jetstream/synoptic/heat-index"
        },
        {
          "title": "The power of the placebo effect: placebos may make you feel better but will not cure you (Harvard Health)",
          "url": "https://www.health.harvard.edu/mental-health/the-power-of-the-placebo-effect"
        }
      ]
    }
  },
  {
    "name": "The Runner I",
    "suit": "Math",
    "glyph": "svg:shoe",
    "title": "How Much Faster? The Math of New Shoes",
    "fortune": "A stride or two is still a victory.",
    "explore": {
      "sections": [
        {
          "heading": "The New Shoes",
          "paras": [
            "Douglas is certain his new Cream-Sponge Para Litefoot tennis shoes will make him faster. In one study, untrained 12-year-old boys, like Douglas himself, ran 100 meters in an average of 17.3 seconds, a speed of 100 m ÷ 17.3 s ≈ **5.78 m/s**.",
            "Light shoes might realistically make a runner about **1%** faster. Even the most advanced modern sprint spikes give trained sprinters about **3%**, which serves as a generous upper limit for a 1928 sneaker."
          ]
        },
        {
          "heading": "Calculations",
          "paras": [
            "• **1% faster:** 17.3 ÷ 1.01 ≈ **17.13 s**",
            "• **3% faster:** 17.3 ÷ 1.03 ≈ **16.80 s**"
          ],
          "bars": {
            "unit": "s",
            "decimals": 2,
            "trim": true,
            "caption": "100-meter times (shorter is faster)",
            "rows": [
              {
                "label": "Douglas in old shoes",
                "value": 17.3
              },
              {
                "label": "New shoes, 1% faster",
                "value": 17.13
              },
              {
                "label": "New shoes, 3% faster",
                "value": 16.8
              },
              {
                "label": "Trained top sprinter",
                "value": 10
              }
            ]
          },
          "paras2": [
            "How exactly does this difference in time translate to distance? If new Douglas is",
            "• **1% faster:** His old self would be at about 17.13 s × 5.78 m/s ≈ 99.0 m, **1 meter** behind",
            "• **3% faster:** His old self would be about 16.80 s × 5.78 m/s ≈ 97.1 m, **3 meters** behind",
            "Over 100 meters, the new shoes only put Douglas **1 to 3 meters** ahead of his old self."
          ]
        }
      ],
      "sources": [
        {
          "title": "Sprinting characteristics of 12-year-old boys: Kinesiology (1995)",
          "url": "https://hrcak.srce.hr/file/368413"
        },
        {
          "title": "Heavier shoes tied to slower race times: University of Colorado Boulder (2016)",
          "url": "https://colorado.edu/today/2016/10/28/small-increases-running-shoe-weight-tied-slower-race-times"
        },
        {
          "title": "Barefoot sprinting in habitually shod children: PeerJ (2018)",
          "url": "https://peerj.com/articles/5188"
        },
        {
          "title": "Sprint spikes vs. barefoot sprinting: Journal of Applied Biomechanics (2014)",
          "url": "https://core.ac.uk/download/33794154.pdf"
        }
      ]
    }
  },
  {
    "name": "The Runner II",
    "suit": "Science",
    "glyph": "svg:shoe",
    "title": "Grip & Weight",
    "fortune": "The ground pushes back exactly as hard as you push it.",
    "explore": {
      "sections": [
        {
          "heading": "Grip",
          "paras": [
            "Newton’s third law states that each and every action has an equal and opposite reaction. With each stride, the foot exerts a force on the ground, and the ground exerts a force on the runner. The push only works if the foot does not slip. Friction is to be thanked for preventing slippage.",
            "Canvas sneakers with rubber soles were still fairly new in 1928. Tests by the U.S. National Bureau of Standards found that dry rubber heels grip much better than dry leather ones. More grip means less of each push is lost to sliding."
          ]
        },
        {
          "heading": "Weight",
          "paras": [
            "With each stride, the runner must lift and swing a shoe forward, which takes energy. Every extra 100 grams per shoe makes running cost **1%** more energy, and runners in those studies ran **1%** slower over 3,000 meters.",
            "These advantages are indeed small. In a 2018 study of 94 children aged 6 to 12, sprints in shoes were only slightly faster than sprints barefoot. In an Olympic Race, every percent of energy can make a difference."
          ]
        }
      ],
      "sources": [
        {
          "title": "Keds: first mass-marketed canvas sneaker, 1916 (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Keds"
        },
        {
          "title": "Tennis shoes: Keds (1916) and the Converse All-Star (1917) (Encyclopedia.com)",
          "url": "https://www.encyclopedia.com/history/culture-magazines/tennis-shoes"
        },
        {
          "title": "Traction of rubber vs. leather heels: U.S. National Bureau of Standards research paper",
          "url": "https://nvlpubs.nist.gov/nistpubs/jres/40/jresv40n5p339_A1b.pdf"
        },
        {
          "title": "Heavier shoes tied to slower race times: University of Colorado Boulder (2016)",
          "url": "https://colorado.edu/today/2016/10/28/small-increases-running-shoe-weight-tied-slower-race-times"
        },
        {
          "title": "Barefoot sprinting in habitually shod children: PeerJ (2018)",
          "url": "https://peerj.com/articles/5188"
        }
      ]
    }
  },
  {
    "name": "The Runner III",
    "suit": "Logic",
    "glyph": "svg:shoe",
    "title": "The Placebo Effect",
    "fortune": "Your feet will believe before your legs do.",
    "explore": {
      "sections": [
        {
          "heading": "Placebos",
          "paras": [
            "Math and physics assert that Douglas’s new shoes make him only slightly faster, but to Douglas they feel like magic. A **placebo** is something with no real power that makes a difference solely due to a person’s belief, an example of which would be a sugar pill. Scientists test for placebos by giving people two identical items and falsely stating that one is special."
          ]
        },
        {
          "heading": "The Experiment",
          "paras": [
            "In a 2025 study, 24 runners each ran in two identical pairs of elite racing shoes. One pair was presented as performance-enhancing. The other was spray-painted black and called a cheap knock-off.",
            "• **Their bodies:** oxygen use, energy cost and running mechanics showed no meaningful difference between the pairs.",
            "• **Their minds:** the runners rated the “super” pair as more comfortable, said running felt easier, and believed they had run better. **87.5%** noted a strong preference for the performance enhancing shoe, despite no functional difference.",
            "It is often belief, not reality, which determines our outcomes. This truth extends far past the track."
          ]
        }
      ],
      "sources": [
        {
          "title": "Are super shoes a super placebo? Footwear Science (2025)",
          "url": "https://ourarchive.otago.ac.nz/esploro/outputs/journalArticle/Are-super-shoes-a-super-placebo/9926719353401891"
        }
      ]
    }
  },
  {
    "name": "The Vintner I",
    "suit": "Science",
    "glyph": "❀",
    "title": "The Chemistry of Fermentation",
    "fortune": "Bottle the summer, and winter cannot take it.",
    "explore": {
      "sections": [
        {
          "heading": "The Recipe",
          "paras": [
            "Grandfather presses the boys’ dandelions into wine and stores bottles upon bottles in the cellar. A traditional recipe, like that kept at George Washington’s Mount Vernon, calls for, per gallon of wine:",
            "• **1 gallon** of dandelion blossoms",
            "• **1 gallon** of water",
            "• **3 pounds** of sugar",
            "• **1 lemon and 3 oranges**",
            "• **½ yeast cake**",
            "The flowers are responsible for color and flavor but almost no sugar. The fuel for the yeast comes, instead, from the added sugar."
          ]
        },
        {
          "heading": "Fermentation",
          "paras": [
            "Table sugar is **sucrose**. An enzyme from yeast first splits each molecule of sucrose into two smaller sugars:",
            "= C₁₂H₂₂O₁₁ + H₂O → C₆H₁₂O₆ + C₆H₁₂O₆|sucrose + water → glucose + fructose",
            "Without large quantities of oxygen, the yeast then breaks each sugar into alcohol and carbon dioxide:",
            "= C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂|sugar → ethanol + carbon dioxide",
            "By mass, 180 g of sugar becomes about 92 g of ethanol and 88 g of carbon dioxide. If the wine is corked prior to the completion of fermentation, the resultant accumulation of gas inside the bottle can pop the cork prematurely or even burst the bottle."
          ]
        }
      ],
      "sources": [
        {
          "title": "Dandelion wine recipe (George Washington’s Mount Vernon)",
          "url": "https://mountvernon.org/inn/recipes/article/dandelion-wine"
        },
        {
          "title": "Sucrose splits into glucose; the fermentation equation (The Open University)",
          "url": "https://www.open.edu/openlearn/mod/oucontent/view.php?id=83424&section=2.3"
        },
        {
          "title": "C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ (EPFL Graph Search)",
          "url": "https://graphsearch.epfl.ch/en/concept/1088286"
        },
        {
          "title": "Yeast converts sugar into almost equal masses of ethanol and CO₂ (Australian Wine Research Institute)",
          "url": "https://www.awri.com.au/wp-content/uploads/2018/04/s1809.pdf"
        },
        {
          "title": "Why bottles explode: the history of champagne bubbles (Gizmodo)",
          "url": "https://gizmodo.com/the-deadly-side-of-champagne-bubbles-1339477307"
        }
      ]
    }
  },
  {
    "name": "The Vintner II",
    "suit": "Math",
    "glyph": "svg:bottle",
    "title": "A Bottle for Every Day of Summer",
    "fortune": "Count the days, and you will know how many flowers it costs.",
    "explore": {
      "sections": [
        {
          "heading": "Counting the Summer",
          "paras": [
            "Suppose Grandfather wanted one bottle for every day of the summer. In 1928, summer vacation ran from June 1 to Labor Day, **Monday, September 3**:",
            "June (30) + July (31) + August (31) + September 1–3 (3) = **95 days**",
            "A standard wine bottle holds **0.75 liters** (not that I would know!!!) and one gallon is **3.785 liters**:",
            "95 × 0.75 L = 71.25 L, and 71.25 ÷ 3.785 ≈ **18.8 gallons** of wine"
          ]
        },
        {
          "heading": "Flowers and Sugar",
          "paras": [
            "Recipes call for about **one gallon of blossoms per gallon of wine**. Two cups of flower heads hold roughly 50 to 80 blossoms. One gallon (16 cups) therefore holds about **400 to 640**.",
            "• **Dandelions:** 18.8 × 400 to 640 ≈ **7,500 to 12,000**",
            "• **Sugar:** 18.8 × 3 lb ≈ **56 pounds**"
          ],
          "bars": {
            "unit": "",
            "decimals": 0,
            "trim": true,
            "caption": "A summer of dandelion wine: one bottle a day, June 1 to Labor Day 1928",
            "rows": [
              {
                "label": "Bottles",
                "value": 95
              },
              {
                "label": "Pounds of sugar",
                "value": 56
              },
              {
                "label": "Gallons of wine",
                "value": 19
              }
            ]
          },
          "paras2": [
            "Alas, 1928 fell during Prohibition, but this does not place Grandfather among the likes of Bugsy Siegel and Al Capone. Home winemaking was permitted up to 200 gallons a year per household. 18.8 ÷ 200 ≈ **9%** of the legal limit."
          ]
        }
      ],
      "sources": [
        {
          "title": "Dandelion wine recipe: 1 gallon blossoms, 3 lb sugar per gallon (George Washington’s Mount Vernon)",
          "url": "https://mountvernon.org/inn/recipes/article/dandelion-wine"
        },
        {
          "title": "About a gallon of flowers per gallon of wine (Imbibe Magazine)",
          "url": "https://imbibemagazine.com/?p=11690"
        },
        {
          "title": "2 cups of flower heads ≈ 50–80 blossoms (The Easy Homestead)",
          "url": "https://theeasyhomestead-com.pages.dev/blog/dandelion-syrup-recipe"
        },
        {
          "title": "Home winemaking permitted up to 200 gallons a year per household during Prohibition (Cato Institute)",
          "url": "https://clips.cato.org/sites/default/files/Cato_nvr_prohibition.pdf"
        }
      ]
    }
  },
  {
    "name": "The Ages",
    "suit": "Math",
    "glyph": "∞",
    "title": "Helen Loomis & Bill Forrester",
    "fortune": "Every old woman was once a girl. Do the arithmetic.",
    "explore": {
      "sections": [
        {
          "heading": "Birth Years",
          "paras": [
            "Bill Forrester, 31, becomes close friends with Miss Helen Loomis, 95. The story is set in the summer of 1928, so:",
            "• **Helen Loomis:** 1928 − 95 = **1833**",
            "• **Bill Forrester:** 1928 − 31 = **1897**",
            "• **The gap:** 1897 − 1833 = **64 years**"
          ],
          "bars": {
            "unit": "yrs",
            "decimals": 0,
            "trim": true,
            "caption": "Years each has lived by summer 1928",
            "rows": [
              {
                "label": "Helen Loomis",
                "value": 95
              },
              {
                "label": "Bill Forrester",
                "value": 31
              },
              {
                "label": "The gap between them",
                "value": 64
              }
            ]
          }
        },
        {
          "heading": "Timeline",
          "paras": [
            "• **1861, the Civil War begins:** Helen is 28. Bill will not be born for 36 years.",
            "• **1864:** Helen is 31, Bill’s age in 1928.",
            "• **1876, the telephone is patented:** Helen is 43.",
            "• **1897:** Bill is born. Helen is 64.",
            "• **1903, the Wright brothers’ first flight:** Helen is 70, Bill is 6.",
            "• **1917, the U.S. enters World War I:** Helen is 84, Bill is 20.",
            "• **1927, Lindbergh flies the Atlantic:** Helen is 94, Bill is 30."
          ]
        }
      ],
      "sources": [
        {
          "title": "Telephone patented by Alexander Graham Bell, 1876 (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Invention_of_the_telephone"
        },
        {
          "title": "Wright brothers’ first flight, 1903 (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Wright_Flyer"
        },
        {
          "title": "U.S. entry into World War I, 1917 (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/American_entry_into_World_War_I"
        },
        {
          "title": "Lindbergh’s transatlantic flight, 1927 (Wikipedia)",
          "url": "https://en.wikipedia.org/wiki/Spirit_of_St._Louis"
        },
        {
          "title": "The Civil War began April 12, 1861 (Listverse)",
          "url": "https://listverse.com/2017/07/14/10-notable-child-soldiers-of-the-united-states-civil-war/"
        }
      ]
    }
  },
  {
    "name": "The Lonely One",
    "suit": "Logic",
    "glyph": "☠",
    "title": "Is the Lonely One Real?",
    "fortune": "The thing you fear in the dark is part man and part story.",
    "explore": {
      "sections": [
        {
          "heading": "The Argument",
          "paras": [
            "Green Town is tormented all summer long by an entity known only as the **Lonely One**, a killer whose victims do not fail to turn up in the ravine. When Lavinia Nebbs kills a man waiting for her in her dark house, the boys insist he was not the Lonely One, for he looked too ordinary, too quaint. He did not look like a legend.",
            "As is the case with many legends, the legend of the Lonely One was built upon rumor. They say that a claim that cannot be disproved, an **unfalsifiable claim**, cannot constitute a logical argument. When no mortal man may ever live up to the legend, no evidence could ever prove him gone."
          ]
        },
        {
          "heading": "The Math of Fear",
          "paras": [
            "Green Town is based on Waukegan, population about **30,000** in 1928, according to our calculations on another card. The Lonely One claims **12** victims:",
            "• Risk for any one resident: 12 ÷ 30,000 = **1 in 2,500**, or **40 per 100,000**",
            "• Chicago, 40 miles south, had 498 murders in 1928, a rate of **16.1 per 100,000**. At that rate, a town of 30,000 would expect about **5** killings a year.",
            "40 ÷ 16.1 ≈ **2.5**. With 12 victims, Green Town was about two and a half times as deadly as Chicago. The town’s fear was hardly unfounded."
          ]
        }
      ],
      "sources": [
        {
          "title": "Green Town is based on Waukegan (Britannica)",
          "url": "https://www.britannica.com/biography/Ray-Bradbury"
        },
        {
          "title": "Chicago: 498 murders in 1928, 16.1 per 100,000 (The Dominion, 1929, via Papers Past)",
          "url": "https://paperspast.natlib.govt.nz/newspapers/DOM19290305.2.98"
        }
      ]
    }
  }
];

// Number the cards I, II, III… in the order above, so inserting or splitting a card renumbers the rest.
const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const toRoman = (n) => ROMAN.reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, '');
export const cards = deck.map((c, i) => ({ ...c, numeral: toRoman(i + 1) }));
