// Editorial selection guides for the 31 top-level connector categories.
// Used by scripts/import-digikey.mjs to build category landing pages and FAQs.

export const guides = {
  "ac-power-connectors": {
    lead: "AC power connectors carry mains power into equipment, power supplies and appliances. This category covers inlets, outlets, plugs, receptacles and power entry modules (PEMs), so the main decision is usually the connector standard, current rating and how the part is mounted in the enclosure.",
    applications: "Typical uses include AC adapters, desktop power supplies, test instruments, servers, lighting drivers and industrial control cabinets.",
    tips: [
      "Match the connector style (IEC, NEMA or regional mains standard) to the target market and country of use.",
      "Check voltage and current ratings, approval agencies and the panel cutout dimensions before choosing a snap-in or screw-mount body.",
      "Decide whether you need a bare connector or an integrated PEM with a fuse holder, switch and filter."
    ],
    faqs: [
      { q: "What is the difference between an AC inlet and an AC receptacle?", a: "An inlet is normally mounted on equipment to accept a power cord, while a receptacle is the fixed outlet or appliance coupler that receives a plug. Both are listed here, so use the mounting style and gender to confirm the right part." },
      { q: "How do I choose a power entry module?", a: "Start from the required current rating, fuse type, switching and filtering needs, then confirm the panel cutout and terminal style. Integrated PEMs save wiring and panel space compared with separate components." },
      { q: "Are AC power connectors available with different termination styles?", a: "Yes. Quick-connect tabs, solder lugs, screw terminals and printed circuit board pins are all common. Pick the termination that matches your harness or PCB assembly process." }
    ]
  },
  "backplane-connectors": {
    lead: "Backplane connectors link daughter cards, modules and cables to a shared backplane or midplane. The range includes DIN 41612, hard metric and ARINC styles as well as housings, contacts and accessories, so contact density, pin pitch and mechanical guidance are central selection points.",
    applications: "They are used in rack systems, telecommunications shelves, industrial controllers, avionics and modular test equipment.",
    tips: [
      "Confirm the backplane standard (DIN 41612, hard metric or ARINC) and the number of rows and positions required.",
      "Check contact current rating, mating sequence and plating for your signal, power and shielding needs.",
      "Plan the housing, guide hardware and coding keys together so modules cannot be inserted into the wrong slot."
    ],
    faqs: [
      { q: "How are backplane connector rows and positions specified?", a: "DIN 41612 and hard metric families are usually described by row letters and position count, for example 3 rows of 32 positions. Always check the mating connector and the engagement length needed for early-mate or late-break contacts." },
      { q: "Can I buy contacts, housings and accessories separately?", a: "Yes. Contacts, backplane connector housings and accessories are separate subcategories, which lets you assemble or maintain connectors when a complete assembly is not required." },
      { q: "When should I use a hard metric connector instead of DIN 41612?", a: "Hard metric connectors are a good fit for higher signal density and controlled-impedance backplane designs. DIN 41612 remains common where legacy compatibility and proven mechanical formats matter most." }
    ]
  },
  "banana-and-tip-connectors": {
    lead: "Banana and tip connectors provide reusable test connections for laboratory instruments, power supplies and educational kits. Binding posts, jacks, plugs and adapters in this category are selected by pin diameter, current rating, insulation and mounting method.",
    applications: "They appear on bench power supplies, multimeters, test fixtures, patch panels and training boards.",
    tips: [
      "Measure the plug pin diameter (commonly 4 mm) and confirm whether the jack should accept retractable shrouded plugs.",
      "Choose insulated or uninsulated bodies according to voltage and safety requirements.",
      "Check panel thickness and nut or solder termination when selecting binding posts and panel-mount jacks."
    ],
    faqs: [
      { q: "What is the standard banana plug size?", a: "The most common test-lead banana plug uses a 4 mm pin. Smaller 2 mm versions exist for compact instruments, so check the mating jack specification before ordering." },
      { q: "Can banana jacks be mounted on a panel?", a: "Yes. Panel-mount banana jacks and binding posts use a threaded body and nut. Verify the panel thickness range and whether the rear terminal is solder or tab type." },
      { q: "What are banana plug adapters used for?", a: "Adapters convert a banana plug to another interface, such as a test clip, alligator lead, socket or another connector format, without making a new test lead." }
    ]
  },
  "barrel-connectors": {
    lead: "Barrel connectors are the familiar DC power plugs and jacks used on low-voltage equipment. The critical dimensions are the inner pin diameter, outer barrel diameter and mating length, followed by current rating and mounting style.",
    applications: "They are widely used in power adapters, audio devices, routers, small appliances, battery chargers and portable instruments.",
    tips: [
      "Match the barrel plug to the jack using inner and outer diameter, not by visual appearance alone.",
      "Check whether the connector is panel mount, PCB mount or cable mount and confirm the termination.",
      "Use the current rating and contact material to avoid excess heating in higher-power DC links."
    ],
    faqs: [
      { q: "How do I identify a barrel connector size?", a: "The size is written as inner diameter by outer diameter, for example 2.1 mm x 5.5 mm. Measure both the pin and the outer barrel, and check the mating depth so the plug seats fully." },
      { q: "Are barrel plugs available with shield or audio variants?", a: "Yes. Audio connectors in this category include mono and stereo styles, and some barrel parts include shielding or switching contacts. Check the schematic or datasheet for contact arrangement." },
      { q: "What is a barrel connector adapter used for?", a: "Adapters change one barrel size or polarity arrangement to another so a single power supply can work with different devices. Confirm polarity and voltage compatibility before use." }
    ]
  },
  "between-series-adapters": {
    lead: "Between-series adapters let two connectors from different product families mate, for example converting a coaxial interface from one series to another. The two interfaces must match on gender, impedance and mechanical compatibility.",
    applications: "They are used in RF test benches, instrumentation, antenna feeds, prototyping and cable harness repairs.",
    tips: [
      "Confirm the exact connector series on each side and the required male or female interface.",
      "Check characteristic impedance (commonly 50 or 75 ohm) and the frequency range for RF adapters.",
      "Consider bulkhead or panel-mount versions when the adapter will be used as a permanent interface."
    ],
    faqs: [
      { q: "Why does an adapter need to match impedance?", a: "An impedance mismatch creates reflections that increase return loss at higher frequencies. For RF measurements choose an adapter rated for the same impedance and frequency range as the rest of the signal path." },
      { q: "What does between-series mean?", a: "It means the adapter connects two different connector standards, such as a BNC to SMA adapter, rather than two connectors within the same series." },
      { q: "Can adapters be used for permanent installations?", a: "Yes, but every extra mated interface adds a potential failure point and insertion loss. Use a panel-mount or bulkhead adapter where the transition will be part of a fixed assembly." }
    ]
  },
  "blade-type-power-connectors": {
    lead: "Blade type power connectors use flat contacts to carry higher currents with a low profile, usually in modular power supplies, battery systems and hot-swap equipment. Housings, contacts, assemblies and accessories are selected together as a system.",
    applications: "Common uses include server power supplies, battery packs, modular power shelves, energy storage modules and industrial DC distribution.",
    tips: [
      "Check the current rating per contact and the number of power and signal contacts needed in one housing.",
      "Confirm whether the design uses a fixed PCB header or a blind-mate cable assembly.",
      "Review mating force, touch-safe requirements and keying options before finalizing the housing."
    ],
    faqs: [
      { q: "When are blade type connectors preferred over screw terminals?", a: "Blade connectors are chosen for pluggable, modular or high-current board-to-board and wire-to-board links where a low profile and repeatable mating are important. Screw terminals suit fixed wiring and field assembly." },
      { q: "What is the difference between contacts and assemblies?", a: "Contacts are the individual crimp or solder parts, while assemblies are complete connector bodies supplied with or without contacts. Housings and accessories complete the system." },
      { q: "How do I plan current derating?", a: "Use the datasheet current rating for the chosen contact and housing, then apply temperature and grouping derating. Verify the mated assembly rating rather than adding individual contact ratings." }
    ]
  },
  "card-edge-connectors": {
    lead: "Card edge connectors mate with the gold fingers on a printed circuit board, eliminating a separate plug. The main choices are contact pitch, number of positions, mounting orientation and whether the connector sits on the card or in a chassis.",
    applications: "They are used in expansion cards, risers, power modules, industrial controllers and compact embedded boards.",
    tips: [
      "Measure the card tongue thickness and finger pitch to select a compatible slot and contact spacing.",
      "Confirm the insertion direction and whether the part is vertical, right-angle or straddle mount.",
      "Check contact plating and the expected number of mating cycles for serviceable designs."
    ],
    faqs: [
      { q: "What is an edgeboard connector?", a: "An edgeboard connector is the receptacle that accepts the edge of a PCB with gold fingers. It is different from a card-edge housing or contact kit, which are replacement parts and accessories." },
      { q: "Which contact pitch options are common?", a: "Card edge connectors span fine pitches through to 2.54 mm and larger power pitches. Always match the connector to the PCB edge fingers and confirm the polarizing key position." },
      { q: "Do I need mounting hardware?", a: "Yes for many designs. Card edge accessories and adapters can provide board locks, ejectors, polarizing keys or mounting ears, depending on the connector family." }
    ]
  },
  "circular-connectors": {
    lead: "Circular connectors provide a compact, durable interface that can be sealed, keyed and latched. This broad family spans signal, power and industrial styles, with housings, contacts, backshells and accessories selected as a complete interconnect.",
    applications: "They are common in factory automation, sensors, transportation, outdoor equipment, instrumentation and ruggedized electronics.",
    tips: [
      "Choose the shell size, insert arrangement and gender first, then check the contacts that match the wire gauge.",
      "Match IP sealing, environmental rating and cable jacket diameter to the actual operating conditions.",
      "Check the keying and latching style so connectors cannot be cross-plugged and will stay seated under vibration."
    ],
    faqs: [
      { q: "What is a circular connector assembly?", a: "An assembly is a complete connector, often supplied as a plug or receptacle body with contacts installed. Housings, contacts and backshells can also be ordered separately for custom cable builds." },
      { q: "How do I pick the right backshell?", a: "Match the backshell to the connector series and shell size, the cable outer diameter, and the required strain relief or sealing. Cable clamps and shielded backshells are common options." },
      { q: "Are circular connectors suitable for sealed applications?", a: "Many are designed with seals and rated ingress protection when correctly mated with compatible contacts and backshells. Confirm the complete assembly rating, not just the housing." }
    ]
  },
  "coaxial-connectors-rf": {
    lead: "Coaxial connectors maintain a controlled impedance path for radio frequency signals. Selection revolves around connector series, impedance, frequency range and the cable or board interface being used.",
    applications: "They are found in antennas, wireless modules, test and measurement, broadcast equipment and shielded RF assemblies.",
    tips: [
      "Match the connector series at both ends and confirm 50 or 75 ohm impedance.",
      "Check the maximum frequency, VSWR and cable compatibility, especially for board-to-cable launches.",
      "Choose straight or right-angle, bulkhead or panel mount, and verify the termination method."
    ],
    faqs: [
      { q: "What is the difference between an RF connector assembly and a contact?", a: "An RF assembly is a complete connector for mounting on a cable or board. RF contacts and terminations are individual parts used inside or at the end of an interface." },
      { q: "When do I need an RF attenuator or terminator?", a: "Terminators present a matched load to unused ports, while attenuators reduce signal level. Both must be rated for the system impedance and frequency range." },
      { q: "How important is cable compatibility?", a: "Very important. The connector must match the coaxial cable center conductor, dielectric and shield dimensions, otherwise impedance and mechanical retention degrade." }
    ]
  },
  "connector-adapter-kits": {
    lead: "Connector adapter kits bundle the adapters needed for a specific interface family or test setup. They reduce the time spent sourcing individual pieces and keep a consistent set on the bench or in a field kit.",
    applications: "Typical uses include lab test kits, field service cases, installation toolkits and prototype interface changes.",
    tips: [
      "Check which adapters are included and whether the kit covers the connector families you actually use.",
      "Confirm case size and storage needs if the kit will travel for field service.",
      "Verify individual component ratings and compatibility rather than relying only on the kit title."
    ],
    faqs: [
      { q: "Are adapter kits cheaper than buying parts separately?", a: "Often a kit is convenient and cost-effective, but compare the included items and ratings with your actual needs. A kit is only useful if its adapters match the interfaces in your daily work." },
      { q: "Can connector adapter kits be used outdoors?", a: "That depends on the individual adapters and case. Check each component's environmental rating and storage temperature before relying on a kit for field use." },
      { q: "Do kits include documentation?", a: "Most kits list the included adapter types on the product page or datasheet. Confirm the list before ordering if you need a specific combination." }
    ]
  },
  "connector-kits": {
    lead: "Connector kits group housings, contacts or connectors around a connector family or project requirement. They are useful for prototyping and maintenance because the complete set arrives together.",
    applications: "They serve prototyping benches, repair workshops, educational labs and small-batch production.",
    tips: [
      "Review the kit contents, contact quantities and wire size range before ordering.",
      "Confirm that the kit's connector series matches your existing cable or board interface.",
      "Check whether a crimp tool or insertion/removal tool is required separately."
    ],
    faqs: [
      { q: "What is the difference between connector kits and adapter kits?", a: "Connector kits usually include connectors, housings or contacts for building assemblies. Adapter kits focus on changing between interfaces. Read each kit's item list to confirm." },
      { q: "Can a connector kit be used for production?", a: "Kits are usually intended for prototyping, repair and small batches. For volume production, order individual components by part number so you can control quantities and certificates." },
      { q: "Do I need special tools for a kit?", a: "Many connector systems require a contact crimp tool or insertion tool. Check the datasheet and tooling information before selecting a kit for a new connector family." }
    ]
  },
  "contacts": {
    lead: "Contacts are the individual conductive elements that make the electrical connection inside a connector. Choosing a contact involves the wire gauge, contact size, plating, current rating and the connector series it fits.",
    applications: "Contacts support wire-to-wire, wire-to-board and board-to-board connections across industrial, automotive, telecom and consumer equipment.",
    tips: [
      "Select the contact by the exact connector series and insert arrangement, not by size alone.",
      "Match the wire barrel to the conductor cross-section and insulation diameter.",
      "Choose gold or tin plating according to contact resistance, mating cycles and environmental exposure."
    ],
    faqs: [
      { q: "What are spring-loaded pogo pin contacts used for?", a: "Pogo pins use a spring-loaded plunger to maintain pressure against a mating pad, making them useful for docking stations, test fixtures and charging contacts." },
      { q: "What is a multi-purpose contact?", a: "A multi-purpose contact is a general-purpose terminal used across several connector housings or applications. It is specified by wire size, mating interface and plating." },
      { q: "How important is plating?", a: "Plating affects contact resistance, solderability and corrosion resistance. Gold is common for low-signal and high-reliability interfaces; tin is widely used for power and cost-sensitive connections." }
    ]
  },
  "d-sub-d-shaped-connectors": {
    lead: "D-Sub connectors use a D-shaped metal shell to polarize the mating interface and protect the pins. The family spans standard, high-density and mixed-layout variants, with contacts, housings, backshells and hardware as separate choices.",
    applications: "They are used in serial and parallel interfaces, industrial control, instrumentation, communications and legacy equipment.",
    tips: [
      "Confirm the shell size, number of positions and pin arrangement before choosing the connector.",
      "Decide between crimp-and-poke and solder or board-mount versions based on assembly and service needs.",
      "Select jackscrews, backshells and hoods to match the cable diameter and required strain relief."
    ],
    faqs: [
      { q: "What is the difference between a D-Sub plug and a receptacle?", a: "A plug typically has male pins inside the D shell and a receptacle has female sockets. The housing shape helps prevent reversed mating, but always confirm gender and pin numbering." },
      { q: "When do I need a backshell or hood?", a: "Backshells and hoods protect the wire terminations, provide strain relief and often offer cable clamping or shielding. Choose them together with the connector series and cable outer diameter." },
      { q: "What are D-Sub terminators used for?", a: "Terminators or resistors-to-ground adapters can be fitted to a connector to match a bus or prevent floating lines in specific interface standards. Verify the bus requirements before using them." }
    ]
  },
  "ffc-fpc-flat-flexible-connectors": {
    lead: "FFC and FPC connectors terminate flat flexible cables and flexible printed circuits in compact electronics. The pitch, number of positions, contact orientation and cable thickness are the main fit parameters.",
    applications: "They connect displays, cameras, touch panels, printers and compact boards in consumer, medical and industrial devices.",
    tips: [
      "Measure the cable pitch and thickness, and confirm top-contact, bottom-contact or dual-contact orientation.",
      "Choose the correct actuator style (flip-lock, slide-lock or non-ZIF) for assembly and service access.",
      "Check the mating cable length and bend radius so the connector is not stressed in the enclosure."
    ],
    faqs: [
      { q: "What does ZIF mean?", a: "ZIF stands for zero insertion force. A ZIF connector uses a lock or actuator so the flat cable can be inserted with little force, which protects the fine contacts from damage." },
      { q: "How do I know if the contacts are top or bottom?", a: "Read the datasheet contact orientation and compare it with which side of the FFC/FPC has exposed conductors at the connector end. Getting this wrong reverses the circuit." },
      { q: "Are FFC and FPC connectors interchangeable?", a: "They often share a connector family, but the cable thickness, stiffener and contact side must match the connector specification. Always check both cable and connector datasheets." }
    ]
  },
  "fiber-optic-connectors": {
    lead: "Fiber optic connectors align and hold optical fibers for low-loss light transmission. The key choices are the connector type (such as LC, SC or ST), ferrule polish, mode and the cable or adapter interface.",
    applications: "They are used in data centers, telecom networks, fiber test equipment, industrial networking and sensing systems.",
    tips: [
      "Match single-mode or multimode fiber and the required polish type to the transceiver or patch panel.",
      "Confirm connector gender and whether you need a full assembly, housing, adapter or accessory.",
      "Keep alignment and end-face cleanliness in mind when planning installation and testing."
    ],
    faqs: [
      { q: "What is an optical connector adapter?", a: "An adapter is a coupler that aligns two fiber connectors, for example joining two patch cords or mounting a connector in a panel. It is usually keyed to a specific connector type." },
      { q: "What accessories are needed for fiber connectors?", a: "Common accessories include dust caps, boots, crimp rings, ferrules and polishing or cleaning items. Choose accessories specified for the exact connector series." },
      { q: "Why does polish type matter?", a: "PC, UPC and APC end faces have different return-loss performance, and APC uses an angled ferrule. Mating different polish types can damage ferrules and degrade performance." }
    ]
  },
  "heavy-duty-connectors": {
    lead: "Heavy duty connectors are modular industrial connectors built from a housing, hood, base, insert and contacts. This modular approach lets engineers combine power, signal and data in one rugged interface that suits field and factory environments.",
    applications: "They are common in machinery, robotics, wind energy, railway equipment, packaging lines and outdoor control cabinets.",
    tips: [
      "Choose the housing, hood and base by cable entry type, locking style and environmental sealing.",
      "Select inserts and contacts for the required current, voltage and signal mix, then confirm wire gauge.",
      "Use frames, coding pins and accessories to prevent mismating and ease installation."
    ],
    faqs: [
      { q: "What is the difference between a hood and a base?", a: "A hood is the cable-side housing, while a base or bulkhead housing is mounted to the equipment panel. The two mate together and must share the same series and locking concept." },
      { q: "How many contacts can a heavy duty connector carry?", a: "It depends on the insert and housing size. Inserts range from a few high-power contacts to dozens of signal contacts, and different inserts can be combined in one frame." },
      { q: "Are heavy duty connectors suitable for outdoor use?", a: "Many hoods and housings offer sealed versions rated for outdoor and washdown environments. The sealing rating applies to the properly assembled connector with matching cable glands." }
    ]
  },
  "keystone-connectors": {
    lead: "Keystone connectors are modular snap-in inserts used for structured wiring faceplates, patch panels and wall outlets. The range includes inserts, faceplates, frames and accessories for building a consistent voice and data outlet.",
    applications: "They are used in office cabling, home networks, structured wiring panels, patch bays and AV wall outlets.",
    tips: [
      "Confirm the module format (keystone or manufacturer-specific) and the faceplate opening size.",
      "Choose the insert type for the cabling standard, such as RJ45, coax or fiber.",
      "Pick faceplates and frames that match the modular spacing and label requirements."
    ],
    faqs: [
      { q: "What is a keystone insert?", a: "A keystone insert is the snap-in connector module that clicks into a compatible faceplate, patch panel or surface box. The insert provides the electrical or optical interface." },
      { q: "Can I mix connector types in one faceplate?", a: "Usually yes, provided the inserts fit the faceplate's modular openings and the depth allows the cables to be dressed. Check the faceplate capacity and insert dimensions." },
      { q: "What accessories are available for keystone systems?", a: "Accessories include faceplates, frames, mounting boxes, labels and blank inserts. They let you complete an outlet without unused openings." }
    ]
  },
  "lgh-connectors": {
    lead: "LGH connectors are high-voltage connectors designed for sealed, reliable performance in medical, aerospace and industrial equipment. Selection centers on the number of contacts, voltage rating, mounting style and the mating receptacle or lead assembly.",
    applications: "They are used in medical devices, power supplies, lasers, avionics and test equipment that requires a compact high-voltage interface.",
    tips: [
      "Confirm the voltage rating, contact count and creepage distance required by the application.",
      "Match plug, receptacle and lead assembly from the same series.",
      "Check mounting style, sealing and cable or PCB termination before ordering."
    ],
    faqs: [
      { q: "What is an LGH connector used for?", a: "LGH connectors are generally used where high voltage must pass through a compact, keyed connector interface, including medical, aerospace and industrial power equipment." },
      { q: "Are LGH connectors available as complete assemblies?", a: "Yes, the catalog includes receptacles, plugs and assembled leads alongside individual connectors, depending on the series. Verify the mating pair is from the same product family." },
      { q: "What should I check before mating?", a: "Check voltage rating, keying, pin count and that the connector is clean and undamaged. High-voltage interfaces depend on proper creepage and clearance, so do not substitute parts across different series." }
    ]
  },
  "memory-connectors": {
    lead: "Memory connectors provide sockets and adapters for memory modules, memory cards and embedded storage formats. The main parameters are the card or module standard, keying, number of contacts and mounting orientation.",
    applications: "They are found in computers, servers, industrial single-board computers, cameras and embedded systems.",
    tips: [
      "Identify the exact memory standard (for example DIMM, SODIMM or a PC Card format) and confirm keying.",
      "Check connector height, latch style and orientation to fit the enclosure and airflow.",
      "Verify the contact mating length and plating for the expected insertion cycles."
    ],
    faqs: [
      { q: "What is an inline module socket?", a: "It is a socket that accepts a memory or expansion module in line with the board or chassis, often used in servers and embedded systems with space constraints." },
      { q: "How do I choose a PC Card adapter?", a: "Confirm the card type, interface standard and host connector. Adapters are specific to the card format and cannot be interchanged across unrelated standards." },
      { q: "What memory connector accessories are available?", a: "Accessories include ejectors, latches, standoffs and card guides. Choose parts listed for the same connector series to ensure correct fit." }
    ]
  },
  "modular-ethernet-connectors": {
    lead: "Modular and Ethernet connectors cover RJ45 and RJ11 jacks, plugs, plug housings, wiring blocks and accessories. Selection depends on the wiring category, contact count, latch orientation and whether magnetics are integrated.",
    applications: "They are used in network switches, routers, building cabling, industrial Ethernet, telephony and embedded network interfaces.",
    tips: [
      "Match the connector to the cable type (stranded or solid) and the network category.",
      "Decide between standard jacks and jacks with integrated magnetics for board-level designs.",
      "Check shield, LED and mounting options, and confirm the mating latch access in the enclosure."
    ],
    faqs: [
      { q: "What is the difference between RJ45 and RJ11 connectors?", a: "RJ45 connectors commonly use 8 contacts for Ethernet and data cabling, while RJ11 uses fewer contacts for telephone lines. They look similar, so check contact count and keying." },
      { q: "When should I use a jack with magnetics?", a: "Jacks with integrated magnetics combine the connector and isolation transformers on one part, saving board space and simplifying the Ethernet front end." },
      { q: "What are wiring blocks used for?", a: "Modular wiring blocks provide punch-down or termination points for connecting cable pairs to a modular connector or distributing wiring in telecom and structured cabling." }
    ]
  },
  "photovoltaic-solar-panel-connectors": {
    lead: "Photovoltaic connectors link solar panels, string combiners, inverters and DC cabling. Because PV arrays operate outdoors for decades, connector locking, sealing and contact compatibility are more important than in typical indoor connectors.",
    applications: "They are used in rooftop and utility-scale solar arrays, off-grid systems, solar pumps, inverters and DC combiner boxes.",
    tips: [
      "Use mating connectors from the same series and manufacturer; do not mate different brand profiles.",
      "Confirm voltage, current and cable cross-section ratings for the string design.",
      "Check IP sealing, locking mechanism and tooling for field assembly."
    ],
    faqs: [
      { q: "What is the difference between a PV connector assembly and a contact?", a: "An assembly is the complete plug or receptacle, often supplied as a pair or pre-terminated lead. Contacts are the individual crimp parts used when building or repairing cables." },
      { q: "Can I mix PV connector brands?", a: "No. Even when two connectors look similar, different manufacturers use different profiles and contacts. Mixed mating can cause poor contact resistance, overheating and sealing failure." },
      { q: "What accessories are available for PV connectors?", a: "Accessories include sealing caps, tools, mounting clips and locking sleeves. Select accessories specified for the exact connector series and cable diameter." }
    ]
  },
  "pluggable-connectors": {
    lead: "Pluggable connectors are compact interface modules that accept a removable transceiver, cable plug or media adapter. The category includes assemblies and accessories for pluggable I/O and hot-swap interfaces.",
    applications: "They appear in switches, servers, media converters, broadcast equipment and industrial networking devices.",
    tips: [
      "Identify the pluggable form factor and cage or host connector required by the equipment.",
      "Check whether you need a complete assembly, a housing or an accessory such as a cage or retainer.",
      "Confirm signal integrity, lane count and thermal requirements for the intended data rate."
    ],
    faqs: [
      { q: "What is a pluggable connector assembly?", a: "It is a complete connector or cage assembly that accepts a pluggable module or cable. Assemblies usually include the guide rails and mounting features needed on the host board." },
      { q: "What accessories are used with pluggable connectors?", a: "Accessories include cages, heat sinks, light pipes, EMI gaskets and extraction tools. Choose parts qualified for the specific pluggable form factor." },
      { q: "How do I select the right pluggable form factor?", a: "Start from the host device specification and the module type you need to support. The form factor determines the connector footprint, cage size and cable interface." }
    ]
  },
  "rectangular-connectors": {
    lead: "Rectangular connectors cover the widest range of board-to-board, wire-to-board and wire-to-wire interfaces, including headers, housings, contacts and accessories. Pitch, number of positions, contact type and mounting style drive selection.",
    applications: "They are used in industrial electronics, automotive modules, consumer appliances, lighting, medical devices and embedded boards.",
    tips: [
      "Confirm the header and housing series, pitch, contact count and gender before matching mating pairs.",
      "Choose the contact finish and current rating for the signal or power requirement.",
      "Check mounting style: surface mount, through-hole, cable or panel mount, with or without locking."
    ],
    faqs: [
      { q: "What is the difference between a header and a receptacle?", a: "Headers generally have male pins or blades and often mount on a PCB. Receptacles have female sockets and may be board-mount or cable housings. Always match parts within the same connector series." },
      { q: "What does board spacer or stacker mean?", a: "Board spacers and stackers set a fixed separation between two PCBs while carrying signals through the mated connector pair. The stack height is a key mechanical parameter." },
      { q: "When do I need a spring-loaded connector?", a: "Spring-loaded contacts provide compliance for docking, battery contacts or board-to-board connections where contact pressure must be maintained over a range of travel." }
    ]
  },
  "shunts-jumpers": {
    lead: "Shunts and jumpers connect adjacent pins to configure or bypass a circuit. They are small, low-cost components used for board configuration, test points, pin headers and industrial control wiring.",
    applications: "They are common on development boards, configuration headers, test equipment, power supplies and control panels.",
    tips: [
      "Match the pitch and pin size to the header being jumpered.",
      "Choose open or closed (insulated) top styles according to whether the link should be touch-protected.",
      "Check current rating for any power-carrying jumpers and confirm contact plating."
    ],
    faqs: [
      { q: "What is the difference between a shunt and a jumper?", a: "A shunt is usually a removable cap that bridges two adjacent pins, while a jumper can be a wire link or a multi-position jumper block. The terms overlap in practice, so check the product form factor." },
      { q: "Can shunts be used for power selection?", a: "Yes, some are rated for power rails, but the current rating and contact resistance must be suitable. For high current or permanent links use a dedicated power jumper or terminal." },
      { q: "How do I choose the shunt pitch?", a: "Measure the pin header pitch, commonly 2.54 mm or 2.00 mm, and confirm the pin cross-section. A shunt with the wrong pitch will not seat reliably." }
    ]
  },
  "sockets-for-ics-transistors": {
    lead: "IC and transistor sockets let devices be installed, replaced or swapped without soldering directly to the board. The important parameters are package type, pin count, pitch, contact style and mounting orientation.",
    applications: "They are used in prototyping, test fixtures, burn-in boards, serviceable electronics and modular systems.",
    tips: [
      "Match the socket to the device package and pin pitch, and confirm through-hole or surface-mount termination.",
      "Choose open-frame, closed-frame or zero-insertion-force styles based on pin count and service needs.",
      "Check contact plating and current rating for the expected number of insertions."
    ],
    faqs: [
      { q: "When should I use a ZIF socket?", a: "ZIF sockets are useful for frequent device changes or high pin-count packages because the lever removes insertion force. They are common in programmers and test fixtures." },
      { q: "What socket accessories are available?", a: "Socket accessories include adapters, extraction tools, mounting hardware and replacement contacts. Use accessories specified for the socket series and package." },
      { q: "Can sockets be used for production boards?", a: "Yes, where serviceability or device replacement matters. For production, confirm the socket's contact resistance, vibration performance and cost against direct soldering." }
    ]
  },
  "solid-state-lighting-connectors": {
    lead: "Solid state lighting connectors provide reliable, low-profile connections for LED modules, strips, drivers and luminaires. They are designed for field wiring and compact lighting assemblies, with contacts, housings and assemblies available separately.",
    applications: "They are used in LED panels, downlights, strip lighting, signage, architectural luminaires and connected lighting controls.",
    tips: [
      "Confirm whether the connector is for wire-to-board or wire-to-wire and check the number of positions.",
      "Match wire gauge, current rating and LED driver output voltage.",
      "Check whether insulation displacement or push-in termination suits your assembly method."
    ],
    faqs: [
      { q: "What is an SSL connector assembly?", a: "A solid state lighting assembly is a complete connector for joining LED modules, boards or wires. Contacts and housings can also be ordered separately for custom harnesses." },
      { q: "How do I choose an SSL connector for a luminaire?", a: "Start with the driver output voltage and current, the wire gauge, the number of connections and the space available. Then pick a connector style approved for the luminaire's environmental conditions." },
      { q: "Are lighting connectors tool-free?", a: "Many SSL connectors use push-in or insulation displacement terminations that can be assembled without a dedicated crimp tool. Confirm the wire range and strip length in the datasheet." }
    ]
  },
  "terminal-blocks": {
    lead: "Terminal blocks organize and secure wire-to-wire and wire-to-board connections. This category includes barrier blocks, DIN rail terminals, pluggable headers, panel-mount blocks and accessories, with selection driven by wire gauge, pitch, current and mounting method.",
    applications: "They are used in control cabinets, power distribution, PLC I/O, machinery, HVAC and industrial automation.",
    tips: [
      "Match the wire range and current rating to the circuit, then choose the pitch that fits the available space.",
      "Decide between screw, spring, push-in or insulation displacement termination based on installation and maintenance.",
      "Pick mounting style (DIN rail, panel or PCB) and plan end stops, markers and jumper accessories."
    ],
    faqs: [
      { q: "What is a barrier terminal block?", a: "A barrier block has raised walls between adjacent contact positions to increase creepage and clearance. It is often used for higher-voltage or higher-current panel wiring." },
      { q: "When do I choose DIN rail terminal blocks?", a: "DIN rail blocks are ideal for control cabinets where many wires are terminated and organized on a standard rail. Spring-clamp and screw versions are both common." },
      { q: "What accessories do terminal blocks need?", a: "Common accessories include end stops, end covers, jumpers, marking strips, DIN rail and mounting brackets. Plan them with the block so the assembled rail is complete." }
    ]
  },
  "terminal-junction-systems": {
    lead: "Terminal junction systems provide compact, organized connection points for multi-wire distribution in panels and equipment. The category covers junction modules and accessories designed to join or distribute conductors safely.",
    applications: "They are used in control panels, lighting distribution, building wiring, machinery and low-voltage power systems.",
    tips: [
      "Confirm the number of poles, wire range and current rating required for the distribution point.",
      "Check the mounting method and available space before selecting a block or module.",
      "Plan labeling and barriers so adjacent circuits stay clearly separated."
    ],
    faqs: [
      { q: "What is a terminal junction system?", a: "It is a modular way to join several conductors at one point, often using a multi-pole block or distribution module instead of a loose wire nut or splice." },
      { q: "Can junction systems be used for power distribution?", a: "Many are rated for power distribution, but confirm the voltage and current rating, conductor size and any approval required for the end application." },
      { q: "What should I check when replacing a junction block?", a: "Match the pole count, pitch, wire range and current rating, and verify the mounting footprint. Replacing with a different form factor may require changing the enclosure layout." }
    ]
  },
  "terminal-strips-and-turret-boards": {
    lead: "Terminal strips and turret boards provide fixed, solderable or screw connection points for point-to-point wiring and prototyping, especially in repair, restoration and small-batch equipment.",
    applications: "They are used in prototyping, test fixtures, vintage equipment repair, power supplies and instrument wiring.",
    tips: [
      "Choose the terminal count and pitch that fit the chassis and wiring layout.",
      "Confirm turret or strip construction, mounting hole size and terminal plating.",
      "Check the wire size and solderability for the intended assembly method."
    ],
    faqs: [
      { q: "What is a turret board?", a: "A turret board is an insulating board fitted with metal turrets where wires and components are soldered. It provides a durable, repeatable layout for point-to-point assemblies." },
      { q: "What is the difference between a terminal strip and a barrier strip?", a: "A terminal strip is a row of connection terminals, while a barrier strip adds insulating walls between positions. Use a barrier version where higher voltage or accidental contact is a concern." },
      { q: "How do I mount a terminal strip?", a: "Most strips use end mounting holes or a central mounting bracket. Check the hole spacing and hardware required, and keep sufficient clearance from conductive chassis parts." }
    ]
  },
  "terminals": {
    lead: "Terminals are the individual wire-end connectors used across harnesses and equipment, including ring, spade, quick-disconnect, bullet, pin and splice types. Selection starts with wire gauge, stud or mating size, insulation and crimp tooling.",
    applications: "They are used in automotive, appliance, power supply, industrial control, lighting and general wire harness work.",
    tips: [
      "Match the wire barrel to the conductor cross-section and insulation diameter, and use the correct crimp tool.",
      "Select the contact size or stud size for the terminal post or mating tab.",
      "Choose insulated or uninsulated, and check voltage, temperature and plating for the environment."
    ],
    faqs: [
      { q: "What is the difference between a ring and a spade terminal?", a: "A ring terminal has a closed barrel around the stud, so it must be fully removed to disconnect. A spade or fork terminal has an open slot that can be slipped under a loosened screw." },
      { q: "When should I use a quick-disconnect terminal?", a: "Quick-disconnect terminals are useful where a wire must be attached and removed frequently, such as switches, relays and appliance components. Match the tab width and thickness." },
      { q: "How do I choose the correct wire gauge?", a: "Use the terminal's wire range and the actual conductor cross-section. The insulation support and crimp barrel must match both the wire and the connector series." }
    ]
  },
  "usb-dvi-hdmi-connectors": {
    lead: "USB, DVI and HDMI connectors carry high-speed digital signals between devices. The category includes receptacles, plugs, adapter assemblies and accessories, with selection driven by the interface standard, orientation and mounting style.",
    applications: "They are used in computers, monitors, docking stations, AV equipment, embedded boards and consumer electronics.",
    tips: [
      "Confirm the exact interface version and gender, and check the connector orientation (vertical, right-angle, top or mid-mount).",
      "Review shield and mounting features for mechanical strength and EMC performance.",
      "Choose assemblies or adapters when a complete cable interface is more practical than a board connector."
    ],
    faqs: [
      { q: "What is the difference between a USB connector assembly and a receptacle?", a: "A receptacle is a board- or panel-mounted socket, while an assembly may include a cable, adapter or pre-wired plug. Choose based on whether the connection is fixed to the device or made through a cable." },
      { q: "Can HDMI and DVI connectors share adapters?", a: "Passive adapters can map compatible TMDS video signals between HDMI and DVI, but audio and other features may not pass through. Confirm the supported signals for each adapter." },
      { q: "What accessories are available?", a: "Accessories include dust covers, mounting hardware, shells and adapter assemblies. Use parts specified for the connector type and enclosure design." }
    ]
  }
};
