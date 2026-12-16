from datetime import date, datetime, timezone
from sqlalchemy.orm import Session

from app.authentication.security import hash_password
from app.database.db import Base, engine, SessionLocal
from app.models import (
    CommunitySubmission,
    CulturalCategory,
    CulturalEvent,
    DigitalArchive,
    HeritageSite,
    User,
)


def seed_database(db: Session) -> None:
    """Populate initial demonstration records if the database is empty."""
    if db.query(User).count() > 0:
        return

    # 1. Users (Admin + Demo Contributor)
    admin_user = User(
        full_name="Dr. Ananya Rao (Portal Administrator)",
        email="admin@heritageconnect.org",
        hashed_password=hash_password("Admin@123"),
        role="admin",
        is_active=True,
    )
    contributor_user = User(
        full_name="Raghavendra Kulkarni (Archive Curator)",
        email="curator@heritageconnect.org",
        hashed_password=hash_password("Curator@123"),
        role="contributor",
        is_active=True,
    )
    db.add_all([admin_user, contributor_user])
    db.flush()

    # 2. Cultural Categories
    categories_data = [
        # Heritage Categories
        {
            "name": "UNESCO World Heritage",
            "slug": "unesco-world-heritage",
            "category_type": "heritage",
            "description": "Monumental complexes recognized globally for outstanding universal architectural and historical value.",
            "image_url": "/images/hampi-ruins.jpg",
            "icon_name": "Award",
            "display_order": 1,
        },
        {
            "name": "Royal Palaces",
            "slug": "royal-palaces",
            "category_type": "heritage",
            "description": "Historic royal residences showcasing Indo-Saracenic, Tudor Revival, and courtly heritage traditions.",
            "image_url": "/images/mysore-palace.jpg",
            "icon_name": "Crown",
            "display_order": 2,
        },
        {
            "name": "Temple Architecture",
            "slug": "temple-architecture",
            "category_type": "heritage",
            "description": "Hoysala, Vijayanagara, and Western Ganga stone temples celebrated for intricate sculptural mastery.",
            "image_url": "/images/belur-temple.jpg",
            "icon_name": "Landmark",
            "display_order": 3,
        },
        {
            "name": "Deccan Sultanate Monuments",
            "slug": "deccan-sultanate-monuments",
            "category_type": "heritage",
            "description": "Monumental domes, mausoleums, and acoustic engineering marvels of medieval Bijapur and the Deccan.",
            "image_url": "/images/gol-gumbaz.jpg",
            "icon_name": "Building2",
            "display_order": 4,
        },
        {
            "name": "Rock-Cut & Cave Heritage",
            "slug": "rock-cut-cave-heritage",
            "category_type": "heritage",
            "description": "Ancient sandstone rock-cut cave sanctuaries and early Chalukyan structural monuments.",
            "image_url": "/images/badami-caves.jpg",
            "icon_name": "Mountain",
            "display_order": 5,
        },
        # Event Categories
        {
            "name": "Traditional Festivals",
            "slug": "traditional-festivals",
            "category_type": "event",
            "description": "Statewide and regional heritage festivals celebrating harvest, royal processions, and seasonal traditions.",
            "image_url": "/images/event-dasara.jpg",
            "icon_name": "Sparkles",
            "display_order": 1,
        },
        {
            "name": "Folk Performances",
            "slug": "folk-performances",
            "category_type": "event",
            "description": "Live folk theatre, Yakshagana, Dollu Kunitha, and regional ritualistic performance traditions.",
            "image_url": "/images/event-yakshagana.jpg",
            "icon_name": "Theater",
            "display_order": 2,
        },
        {
            "name": "Music and Dance",
            "slug": "music-and-dance",
            "category_type": "event",
            "description": "Classical Carnatic, Hindustani, and Bharatanatyam recitals hosted at historic cultural venues.",
            "image_url": "/images/event-carnatic.jpg",
            "icon_name": "Music",
            "display_order": 3,
        },
        {
            "name": "Art Exhibitions",
            "slug": "art-exhibitions",
            "category_type": "event",
            "description": "Curated showcases of Mysore traditional painting, Kasuti textiles, woodwork, and sculpture.",
            "image_url": "/images/event-craft-expo.jpg",
            "icon_name": "Palette",
            "display_order": 4,
        },
        {
            "name": "Historical Celebrations",
            "slug": "historical-celebrations",
            "category_type": "event",
            "description": "Heritage commemorative utsavam programs staged amidst historic monuments and forts.",
            "image_url": "/images/event-hampi-utsav.jpg",
            "icon_name": "Landmark",
            "display_order": 5,
        },
        {
            "name": "Cultural Workshops",
            "slug": "cultural-workshops",
            "category_type": "event",
            "description": "Hands-on preservation workshops in palm-leaf conservation, toy lacquering, and oral history.",
            "image_url": "/images/knowledge-handicrafts.jpg",
            "icon_name": "Hammer",
            "display_order": 6,
        },
        # Archive Categories
        {
            "name": "Historical Photographs",
            "slug": "historical-photographs",
            "category_type": "archive",
            "description": "Archival photographic plates documenting monuments, royal processions, and civic landmarks.",
            "image_url": "/images/mysore-palace.jpg",
            "icon_name": "Camera",
            "display_order": 1,
        },
        {
            "name": "Ancient Architecture Documentation",
            "slug": "ancient-architecture-documentation",
            "category_type": "archive",
            "description": "Measured architectural drawings, temple elevation studies, and structural conservation notes.",
            "image_url": "/images/archive-blueprint.jpg",
            "icon_name": "Compass",
            "display_order": 2,
        },
        {
            "name": "Historical Documents",
            "slug": "historical-documents",
            "category_type": "archive",
            "description": "Digitized palm-leaf manuscripts, epigraphic transcriptions, and regional administrative records.",
            "image_url": "/images/archive-manuscript.jpg",
            "icon_name": "ScrollText",
            "display_order": 3,
        },
        {
            "name": "Traditional Artwork",
            "slug": "traditional-artwork",
            "category_type": "archive",
            "description": "Preserved Mysore gesso gold-leaf paintings, Chittara folk murals, and classical iconography.",
            "image_url": "/images/archive-mysore-painting.jpg",
            "icon_name": "Brush",
            "display_order": 4,
        },
        {
            "name": "Oral History Records",
            "slug": "oral-history-records",
            "category_type": "archive",
            "description": "Transcribed narratives from elder artisans, temple custodians, and regional storytellers.",
            "image_url": "/images/hero-hampi.jpg",
            "icon_name": "BookOpen",
            "display_order": 5,
        },
        {
            "name": "Folk Music & Cultural Recordings",
            "slug": "folk-music-cultural-recordings",
            "category_type": "archive",
            "description": "Field documentation of Janapada folk ballads, Lavani, Tatvapada, and ritual percussion.",
            "image_url": "/images/event-carnatic.jpg",
            "icon_name": "AudioLines",
            "display_order": 6,
        },
        # Knowledge Hub Categories (Module 5 - 8 intangible cultural heritage categories)
        {
            "name": "Traditional Dance Forms",
            "slug": "traditional-dance-forms",
            "category_type": "knowledge",
            "description": "Expressive classical and vigorous folk dance-theatre traditions rooted in Karnataka's temple courts and rural communities, blending rhythm, narrative storytelling, and ceremonial costume.",
            "cultural_significance": "Dance forms such as Yakshagana, Dollu Kunitha, Kamsale, and Mysore Bharatanatyam preserve mythological epics, seasonal harvest gratitude, and community solidarity across generations.",
            "region_focus": "Coastal Karnataka, Old Mysuru, North Karnataka",
            "key_examples": [
                "Yakshagana (Tenkuthittu & Badaguthittu dance-drama)",
                "Dollu Kunitha (vigorous drum dance of the Kuruba community)",
                "Kamsale (devotional cymbal dance of the Male Mahadeshwara tradition)",
                "Veeragase (heroic ritual dance performed during festivals)",
                "Mysore School of Bharatanatyam",
            ],
            "image_url": "/images/event-yakshagana.jpg",
            "icon_name": "Sparkles",
            "display_order": 1,
        },
        {
            "name": "Folk Music",
            "slug": "folk-music",
            "category_type": "knowledge",
            "description": "Oral lyrical traditions (Janapada Geethe), devotional Tatvapada compositions, and twin-stream classical Carnatic and Hindustani music legacies nurtured across Karnataka.",
            "cultural_significance": "From rural grinding songs (Beesuva Padagalu) and heroic ballads to Dharwad's Hindustani gharanas and Purandara Dasa's Carnatic foundations, music binds daily labor, philosophy, and devotion.",
            "region_focus": "Dharwad, Mysuru, Mandya, Kalaburagi",
            "key_examples": [
                "Janapada Geethe (folk ballads and agricultural work songs)",
                "Dasa Sahitya & Carnatic Kritis (Purandara Dasa tradition)",
                "Dharwad Hindustani Classical Gharana legacy",
                "Lavani & Gee Gee Pada folk singing",
            ],
            "image_url": "/images/event-carnatic.jpg",
            "icon_name": "Music",
            "display_order": 2,
        },
        {
            "name": "Traditional Clothing",
            "slug": "traditional-clothing",
            "category_type": "knowledge",
            "description": "Handwoven silk sarees, cotton-silk drapes, and regional ceremonial attire distinguished by natural dyes, temple borders, and intricate hand-embroidery.",
            "cultural_significance": "Regional textiles reflect climate adaptation, weaver guild heritage, and geographical identity—many holding Geographical Indication (GI) protection.",
            "region_focus": "Mysuru, Ilkal (Bagalkot), Dharwad, Molakalmuru",
            "key_examples": [
                "Mysore Silk Saree (pure mulberry silk with gold zari)",
                "Ilkal Saree (distinctive Tope Teni weaving and kasuti pallu)",
                "Kasuti Embroidery (hand-counted geometric stitchcraft of Dharwad)",
                "Mysore Peta (traditional ceremonial turban)",
                "Kodava Saree & Kupya-Chele ceremonial dress",
            ],
            "image_url": "/images/knowledge-textiles.jpg",
            "icon_name": "Shirt",
            "display_order": 3,
        },
        {
            "name": "Local Cuisines",
            "slug": "local-cuisines",
            "category_type": "knowledge",
            "description": "Diverse culinary geographies spanning Old Mysuru, Malnad, Coastal Mangaluru-Karwar, Kodagu, and North Karnataka millet-based gastronomy.",
            "cultural_significance": "Traditional recipes preserve agricultural biodiversity—finger millet (ragi), jowar, coastal spices, and temple culinary techniques passed through household oral tradition.",
            "region_focus": "Statewide regional culinary zones",
            "key_examples": [
                "Bisi Bele Bath & Ragi Mudde with Soppu Saaru (Old Mysuru)",
                "Jolada Rotti & Ennegayi (North Karnataka)",
                "Neer Dosa & Coastal Coconut Curries (Karavali)",
                "Mysore Pak (royal kitchen heritage sweet)",
                "Akki Rotti & Pandi / Bamboo Shoot curries (Malnad & Kodagu)",
            ],
            "image_url": "/images/knowledge-cuisine.jpg",
            "icon_name": "Utensils",
            "display_order": 4,
        },
        {
            "name": "Handicrafts",
            "slug": "handicrafts",
            "category_type": "knowledge",
            "description": "Master artisanal traditions in vegetable-dyed woodturning, silver-inlaid zinc-copper alloy metalwork, sandalwood carving, and stone sculpting.",
            "cultural_significance": "These craft guilds sustain rural artisan families while preserving centuries-old material science, natural lacquer chemistry, and sculptural geometry.",
            "region_focus": "Channapatna, Bidar, Mysuru, Sagar, Kinnal",
            "key_examples": [
                "Channapatna Toys (ivory-wood lacquered with natural vegetable dyes)",
                "Bidriware (blackened metalware inlaid with pure silver from Bidar)",
                "Mysore Rosewood Inlay & Sandalwood Carving",
                "Kinnal Toys (lightweight polki-wood painted crafts of Koppal)",
                "Sandalwood & Soapstone Sculptures",
            ],
            "image_url": "/images/knowledge-handicrafts.jpg",
            "icon_name": "Hammer",
            "display_order": 5,
        },
        {
            "name": "Languages and Literature",
            "slug": "languages-and-literature",
            "category_type": "knowledge",
            "description": "Over 1,500 years of documented Kannada literary heritage alongside Tulu, Kodava Takk, Konkani, and Dakkhini oral and written traditions.",
            "cultural_significance": "From the 5th-century Halmidi inscription and 9th-century Kavirajamarga to 12th-century Vachana social poetry and modern Jnanpith laureates, language shapes regional ethical thought.",
            "region_focus": "Statewide linguistic and literary centers",
            "key_examples": [
                "Halmidi Inscription (c. 450 CE earliest known Kannada epigraph)",
                "12th-century Vachana Sahitya (Basavanna, Akka Mahadevi, Allama Prabhu)",
                "Pampa, Ranna & Kumaravyasa classical epics",
                "Tulu Paddana oral epics & Kodava folk songs",
            ],
            "image_url": "/images/archive-manuscript.jpg",
            "icon_name": "BookOpen",
            "display_order": 6,
        },
        {
            "name": "Indigenous Customs",
            "slug": "indigenous-customs",
            "category_type": "knowledge",
            "description": "Community-stewarded ecological traditions, sacred groves (Devarakadu), ancestral spirit veneration, and seasonal agricultural rituals.",
            "cultural_significance": "Indigenous customs encode ecological conservation, conflict resolution, and seasonal rhythms through shared community participation.",
            "region_focus": "Tulunadu, Kodagu, Western Ghats, Soliga communities",
            "key_examples": [
                "Devarakadu (community-protected sacred forest groves in Kodagu & Malnad)",
                "Bhoota Kola / Daivaradhane (ancestral guardian spirit ritual of Coastal Karnataka)",
                "Kailpodh & Puthari (Kodava harvest and thanksgiving festivals)",
                "Karaga & Village Gramadevata Jatre traditions",
            ],
            "image_url": "/images/hero-hampi.jpg",
            "icon_name": "Compass",
            "display_order": 7,
        },
        {
            "name": "Traditional Art Forms",
            "slug": "traditional-art-forms",
            "category_type": "knowledge",
            "description": "Classical panel paintings, natural earth-pigment wall murals, geometric threshold designs (Rangoli), and temple iconographic traditions.",
            "cultural_significance": "Art forms like Mysore Traditional Painting and Hase Chittara communicate spiritual narratives and auspicious symbolism using sustainable plant and mineral pigments.",
            "region_focus": "Mysuru, Shivamogga (Sagar), Chitradurga, Surpur",
            "key_examples": [
                "Mysore Traditional Painting (raised gesso & gold-leaf detailing)",
                "Hase Chittara (intricate red-earth and rice-paste murals of Malnad)",
                "Surpur Miniature Painting tradition of Yadgir",
                "Rangoli & Mandala threshold floor art",
            ],
            "image_url": "/images/archive-mysore-painting.jpg",
            "icon_name": "Palette",
            "display_order": 8,
        },
    ]

    cat_map: dict[str, CulturalCategory] = {}
    for item in categories_data:
        cat = CulturalCategory(**item)
        db.add(cat)
        cat_map[item["slug"]] = cat
    db.flush()

    # 3. Heritage Sites (Accurate Karnataka demonstration dataset)
    sites_data = [
        {
            "name": "Mysore Palace (Amba Vilas Palace)",
            "slug": "mysore-palace",
            "short_summary": "The iconic Indo-Saracenic royal residence of the Wadiyar dynasty, renowned for stained-glass halls, carved mahogany doors, and illuminated domes.",
            "historical_description": (
                "Originally built in wood and reconstructed between 1897 and 1912 CE after a fire in 1897, "
                "Amba Vilas Palace served as the official seat of the Wadiyar Maharajas of Mysuru. "
                "Designed by British architect Henry Irwin with master local craftsmen, the three-storey granite palace blends Hindu, Mughal, Rajput, and Gothic elements. "
                "Inside, the Kalyan Mantapa (marriage pavilion) features stained-glass ceilings, cast-iron pillars, and historical paintings depicting the Mysuru Dasara procession."
            ),
            "location": "Sayyaji Rao Road, Agrahara, Chamrajpura",
            "district": "Mysuru",
            "state": "Karnataka",
            "historical_period": "19th–20th Century CE (1897–1912)",
            "architectural_significance": (
                "Celebrated exemplar of Indo-Saracenic Revival architecture featuring pink marble domes, "
                "deep-vermilion arches, octagonal towers, teakwood ceilings, and Belgium-crafted stained glass."
            ),
            "cultural_importance": (
                "Centerpiece of the state Nadahabba (Mysuru Dasara) celebrations for over four centuries, "
                "symbolizing courtly patronage of classical music, Mysore painting, and Kannada scholarship."
            ),
            "opening_hours": "10:00 AM – 5:30 PM daily (Palace illumination: Sundays & public holidays, 7:00 PM – 7:45 PM)",
            "latitude": 12.3051,
            "longitude": 76.6551,
            "references_sources": "Demonstration entry compiled from Mysore Palace Board (Government of Karnataka) public archives and Wadiyar architectural documentation.",
            "image_url": "/images/mysore-palace.jpg",
            "gallery_images": ["/images/mysore-palace.jpg", "/images/event-dasara.jpg"],
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["royal-palaces"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Group of Monuments at Hampi",
            "slug": "hampi",
            "short_summary": "UNESCO World Heritage capital of the Vijayanagara Empire (14th–16th century CE), famed for the Vittala Stone Chariot, Virupaksha Temple, and granite boulder landscape.",
            "historical_description": (
                "Situated along the Tungabhadra River amid dramatic granite boulder hills, Hampi was the prosperous capital of the Vijayanagara Empire from c. 1336 CE until 1565 CE. "
                "Contemporary travellers such as Abdur Razzaq, Domingo Paes, and Fernao Nuniz described its fortified bazaars, hydraulic aqueducts, royal enclosures, and monumental temple complexes. "
                "Key monuments include the active Virupaksha Temple, the Vittala Temple complex with its monolithic Stone Chariot and musical pillars, Lotus Mahal, and Hazara Rama Temple."
            ),
            "location": "Hampi Heritage Zone, Hospet Taluk",
            "district": "Vijayanagara",
            "state": "Karnataka",
            "historical_period": "14th–16th Century CE (Vijayanagara Empire)",
            "architectural_significance": (
                "Masterpiece of Dravidian and Vijayanagara urban planning combining monumental rayagopuras, "
                "pillared mandapas, stepwells (Pushkarani), and Indo-Islamic courtly pavilions."
            ),
            "cultural_importance": (
                "Living spiritual and archaeological heritage site celebrating Vijayanagara temple festivals, "
                "Carnatic music origins (Purandara Dasa Mantapa), and ancient water-engineering systems."
            ),
            "opening_hours": "6:00 AM – 6:00 PM daily (ASI ticketed monument zones)",
            "latitude": 15.3350,
            "longitude": 76.4600,
            "references_sources": "Demonstration entry compiled from UNESCO World Heritage List (Ref. 241, 1986) and Archaeological Survey of India (ASI) Hampi Circle.",
            "image_url": "/images/hampi-ruins.jpg",
            "gallery_images": ["/images/hampi-ruins.jpg", "/images/hero-hampi.jpg"],
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["unesco-world-heritage"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Bangalore Palace",
            "slug": "bangalore-palace",
            "short_summary": "A 19th-century Tudor Revival landmark in Bengaluru featuring fortified stone battlements, turreted towers, wood-carved interiors, and expansive grounds.",
            "historical_description": (
                "Constructed starting in 1874 and completed in 1887 CE under Maharaja Chamarajendra Wadiyar X (after acquiring the property from Rev. John Garrett, principal of Central High School), "
                "Bangalore Palace reflects late 19th-century aristocratic architectural exchange in southern India. "
                "The ground floor comprises an open courtyard with granite seats adorned with floral ceramic tiles, while the upper Durbar Hall houses Raja Ravi Varma prints, carved woodwork, and historic furnishings."
            ),
            "location": "Palace Road, Vasanth Nagar",
            "district": "Bengaluru Urban",
            "state": "Karnataka",
            "historical_period": "Late 19th Century CE (1874–1887)",
            "architectural_significance": (
                "Distinctive Tudor and Scottish Gothic revival estate with crenellated battlements, "
                "circular corner turrets, stained-glass windows, and intricate wooden relief panels."
            ),
            "cultural_importance": (
                "Important landmark of Bengaluru's modern heritage fabric, preserving archival royal portraits, "
                "late-19th-century decorative arts, and civic cultural gatherings."
            ),
            "opening_hours": "10:00 AM – 5:30 PM daily",
            "latitude": 12.9988,
            "longitude": 77.5921,
            "references_sources": "Demonstration entry compiled from Karnataka State Department of Archaeology, Museums and Heritage records.",
            "image_url": "/images/bangalore-palace.jpg",
            "gallery_images": ["/images/bangalore-palace.jpg"],
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["royal-palaces"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Gol Gumbaz",
            "slug": "gol-gumbaz",
            "short_summary": "17th-century mausoleum of Sultan Mohammed Adil Shah in Vijayapura, famed for one of the largest pre-modern masonry domes and its Whispering Gallery.",
            "historical_description": (
                "Built between 1626 and 1656 CE by architect Yaqut of Dabul for Mohammed Adil Shah (seventh ruler of the Adil Shahi dynasty), "
                "Gol Gumbaz stands as the crowning achievement of Deccan Sultanate engineering. "
                "Its vast hemispherical dome spans roughly 44 meters in external diameter without central pillars, supported by ingenious intersecting masonry pendentives. "
                "Inside the base of the dome runs the famous Whispering Gallery, where even soft sounds echo clearly multiple times across the chamber."
            ),
            "location": "Station Road, Vijayapura (Bijapur)",
            "district": "Vijayapura",
            "state": "Karnataka",
            "historical_period": "17th Century CE (1626–1656, Adil Shahi Dynasty)",
            "architectural_significance": (
                "Monumental cubic basalt-and-plaster structure flanked by four seven-storey octagonal corner minarets "
                "and crowned by an acoustic hemispherical dome using interlocking arches."
            ),
            "cultural_importance": (
                "A globally studied milestone in medieval Islamic-Deccan structural engineering and acoustic physics, "
                "adjacent to an ASI archaeological museum preserving Bijapur artifacts."
            ),
            "opening_hours": "6:00 AM – 6:00 PM daily",
            "latitude": 16.8302,
            "longitude": 75.7360,
            "references_sources": "Demonstration entry compiled from Archaeological Survey of India (ASI) Dharwad Circle monument archives.",
            "image_url": "/images/gol-gumbaz.jpg",
            "gallery_images": ["/images/gol-gumbaz.jpg"],
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["deccan-sultanate-monuments"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Chennakeshava Temple, Belur",
            "slug": "belur-chennakeshava-temple",
            "short_summary": "12th-century Hoysala masterpiece commissioned by King Vishnuvardhana in 1117 CE, celebrated for lathe-turned soapstone pillars and Madanika sculptures.",
            "historical_description": (
                "Commissioned in 1117 CE by Hoysala Emperor Vishnuvardhana to commemorate his victory over the Cholas at Talakad, "
                "the Chennakeshava Temple took over a century across three generations of artisans (including famed sculptors Dasoja and Chavana) to complete. "
                "Built from soft chloritic schist (soapstone) that hardens upon exposure, the temple rests on a raised star-shaped jagati platform. "
                "Its exterior friezes portray elephants, episodes from the Ramayana and Mahabharata, and the celebrated Madanika (celestial dancer) bracket figures."
            ),
            "location": "Temple Road, Belur",
            "district": "Hassan",
            "state": "Karnataka",
            "historical_period": "12th Century CE (1117 CE, Hoysala Empire)",
            "architectural_significance": (
                "Stellate (star-shaped) ekakuta Vesara plan resting on a high platform, featuring lathe-turned circular pillars "
                "(such as the Narasimha Pillar) and intricately carved perforated stone screens (jalandhras)."
            ),
            "cultural_importance": (
                "Inscribed on the UNESCO World Heritage List in 2023 as part of the Sacred Ensembles of the Hoysalas; "
                "signed artist inscriptions preserve rare biographical names of medieval Indian sculptors."
            ),
            "opening_hours": "7:30 AM – 7:30 PM daily",
            "latitude": 13.1631,
            "longitude": 75.8596,
            "references_sources": "Demonstration entry compiled from UNESCO World Heritage List (Sacred Ensembles of the Hoysalas, 2023) and ASI epigraphic records.",
            "image_url": "/images/belur-temple.jpg",
            "gallery_images": ["/images/belur-temple.jpg", "/images/archive-blueprint.jpg"],
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["temple-architecture"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Badami Cave Temples",
            "slug": "badami-cave-temples",
            "short_summary": "6th-century rock-cut sandstone sanctuaries of the Early Chalukyas overlooking Agastya Lake, showcasing Shaiva, Vaishnava, and Jain iconography.",
            "historical_description": (
                "Carved into the red sandstone cliffs of Vatapi (modern Badami), capital of the Early Western Chalukyas from c. 540 to 757 CE, "
                "the four main cave temples represent foundational milestones in South Indian rock-cut temple art. "
                "Cave 3 carries a dated Kannada-Sanskrit inscription from 578 CE by Mangalesha, providing one of the earliest securely dated cave monuments in the Deccan."
            ),
            "location": "Badami Cliff Road, near Agastya Teertha",
            "district": "Bagalkot",
            "state": "Karnataka",
            "historical_period": "6th–8th Century CE (Early Chalukya Dynasty)",
            "architectural_significance": (
                "Pillared verandas, bracket reliefs, and carved ceilings cut directly into living sandstone strata, "
                "bridging Gupta sculptural finesse with early Dravidian structural forms."
            ),
            "cultural_importance": (
                "Crucial multi-faith heritage site demonstrating coexisting Shaiva, Vaishnava, and Jain artistic patronage in early medieval Karnataka."
            ),
            "opening_hours": "6:00 AM – 6:00 PM daily",
            "latitude": 15.9186,
            "longitude": 75.7042,
            "references_sources": "Demonstration entry compiled from Archaeological Survey of India (ASI) and Epigraphia Indica Cave 3 records.",
            "image_url": "/images/badami-caves.jpg",
            "gallery_images": ["/images/badami-caves.jpg"],
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["rock-cut-cave-heritage"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Pattadakal Group of Monuments",
            "slug": "pattadakal-monuments",
            "short_summary": "UNESCO World Heritage coronation complex of the Early Chalukyas where North Indian Nagara and South Indian Dravida temple styles converged.",
            "historical_description": (
                "Located on the banks of the Malaprabha River, Pattadakal (ancient Kisuvolal) served as the royal ceremonial coronation site for Early Chalukya kings in the 7th and 8th centuries CE. "
                "The complex preserves nine Hindu temples and a Jain sanctuary—including the grand Virupaksha Temple built by Queen Lokamahadevi c. 740 CE and the Papanatha Temple."
            ),
            "location": "Pattadakal Village, Badami Taluk",
            "district": "Bagalkot",
            "state": "Karnataka",
            "historical_period": "7th–8th Century CE (Chalukya Dynasty)",
            "architectural_significance": (
                "Unique architectural laboratory uniting Rekha-Nagara curvilinear shikhara towers with stepped Dravida vimanas within a single royal complex."
            ),
            "cultural_importance": (
                "Inscribed by UNESCO in 1987 for representing the zenith of Early Chalukyan synthesis of North and South Indian architectural traditions."
            ),
            "opening_hours": "6:00 AM – 6:00 PM daily",
            "latitude": 15.9489,
            "longitude": 75.8169,
            "references_sources": "Demonstration entry compiled from UNESCO World Heritage List (Ref. 239, 1987) and ASI Karnataka records.",
            "image_url": "/images/pattadakal.jpg",
            "gallery_images": ["/images/pattadakal.jpg"],
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["unesco-world-heritage"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Shravanabelagola & Gommateshwara Monolith",
            "slug": "shravanabelagola",
            "short_summary": "10th-century monolithic granite statue of Bahubali atop Vindhyagiri Hill, accompanied by centuries-old Kannada and Sanskrit stone inscriptions.",
            "historical_description": (
                "Commissioned c. 981 CE by Chavundaraya, general and minister of the Western Ganga king Rachamalla IV, "
                "the 17.4-meter monolithic statue of Gommateshwara (Bahubali) stands atop Vindhyagiri Hill. "
                "Opposite lies Chandragiri Hill, housing ancient basadis and hundreds of Nishidi memorial inscriptions documenting Jain monastic history from early medieval times."
            ),
            "location": "Shravanabelagola, Channarayapatna Taluk",
            "district": "Hassan",
            "state": "Karnataka",
            "historical_period": "10th Century CE (c. 981 CE, Western Ganga Dynasty)",
            "architectural_significance": (
                "One of the largest freestanding monolithic stone sculptures carved from a single fine-grained granite outcrop, "
                "surrounded by pillared mandapas and carved steps."
            ),
            "cultural_importance": (
                "Major pilgrimage and epigraphic center hosting the twelve-yearly Mahamastakabhisheka ceremony and preserving critical early Kannada inscriptions."
            ),
            "opening_hours": "6:30 AM – 11:30 AM & 3:30 PM – 6:30 PM daily",
            "latitude": 12.8576,
            "longitude": 76.4879,
            "references_sources": "Demonstration entry compiled from Epigraphia Carnatica (Vol. II, Shravanabelagola) and ASI monument documentation.",
            "image_url": "/images/shravanabelagola.jpg",
            "gallery_images": ["/images/shravanabelagola.jpg"],
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["temple-architecture"].id,
            "created_by": admin_user.id,
        },
    ]

    site_map: dict[str, HeritageSite] = {}
    for s in sites_data:
        site = HeritageSite(**s)
        db.add(site)
        site_map[s["slug"]] = site
    db.flush()

    # 4. Cultural Events (Past & Upcoming relative to Dec 2026, spanning months for rich charts)
    events_data = [
        {
            "name": "Mysuru Winter Heritage Illumination & Classical Concert",
            "slug": "mysuru-winter-heritage-concert",
            "description": "An evening celebration at the Mysore Palace courtyard bringing together Carnatic vocalists, veena ensembles, and illuminated architectural heritage walks.",
            "event_date": date(2026, 12, 26),
            "end_date": date(2026, 12, 28),
            "location": "Mysore Palace Open Courtyard, Mysuru",
            "district": "Mysuru",
            "cultural_significance": "Sustains the historical Wadiyar royal court tradition of winter classical music patronage.",
            "organizer_info": "Mysuru Heritage & Cultural Preservation Trust (Demo Organizer)",
            "image_url": "/images/event-dasara.jpg",
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["music-and-dance"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Hampi Utsav – Vijayanagara Cultural Celebration",
            "slug": "hampi-utsav-2027",
            "description": "Three-day cultural festival set amidst the floodlit granite ruins of Hampi, featuring classical dance stages, Janapada folk troupes, and artisan craft pavilions.",
            "event_date": date(2027, 1, 22),
            "end_date": date(2027, 1, 24),
            "location": "Vittala & Virupaksha Heritage Grounds, Hampi",
            "district": "Vijayanagara",
            "cultural_significance": "Revives the spirit of Mahanavami and artistic patronage of the 15th-century Vijayanagara Empire.",
            "organizer_info": "Department of Kannada & Culture / Vijayanagara District Committee (Demo Listing)",
            "image_url": "/images/event-hampi-utsav.jpg",
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["historical-celebrations"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Karavali Yakshagana Kala Sammelana",
            "slug": "karavali-yakshagana-sammelana",
            "description": "All-night traditional Tenkuthittu and Badaguthittu Yakshagana performances accompanied by Maddale, Chande percussion, and Bhagavata narrative singing.",
            "event_date": date(2027, 2, 14),
            "end_date": date(2027, 2, 15),
            "location": "Town Hall Cultural Pavilion, Mangaluru",
            "district": "Dakshina Kannada",
            "cultural_significance": "Preserves coastal Karnataka's centuries-old dance-drama, extempore prose dialogue, and hand-crafted wooden headgear art.",
            "organizer_info": "Coastal Folk Arts Collective (Demo Organizer)",
            "image_url": "/images/event-yakshagana.jpg",
            "is_featured": True,
            "is_demo_data": True,
            "category_id": cat_map["folk-performances"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Channapatna Lacquerware & Karnataka Craft Exhibition",
            "slug": "karnataka-craft-exhibition-2027",
            "description": "Master artisans demonstrate natural vegetable-dye woodturning, Bidri silver-inlay techniques, and Kasuti hand embroidery in an interactive museum gallery.",
            "event_date": date(2027, 3, 7),
            "end_date": date(2027, 3, 10),
            "location": "Chitrakala Parishath Grounds, Bengaluru",
            "district": "Bengaluru Urban",
            "cultural_significance": "Connects GI-tagged rural craftspeople directly with students, designers, and heritage enthusiasts.",
            "organizer_info": "Karnataka Artisans Guild & Heritage Connect (Demo Listing)",
            "image_url": "/images/event-craft-expo.jpg",
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["art-exhibitions"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Palm-Leaf Manuscript Conservation Workshop",
            "slug": "palm-leaf-conservation-workshop",
            "description": "Practical training session on cleaning, natural oil treatment, cataloging, and high-resolution archival digitization of Tala-patra manuscripts.",
            "event_date": date(2027, 4, 18),
            "end_date": date(2027, 4, 18),
            "location": "Oriental Research Institute Hall, Mysuru",
            "district": "Mysuru",
            "cultural_significance": "Equips local scholars and students with non-invasive archival preservation methods.",
            "organizer_info": "Heritage Connect Archival Outreach (Demo Workshop)",
            "image_url": "/images/archive-manuscript.jpg",
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["cultural-workshops"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Mysuru Dasara Heritage Procession (2026 Archive Edition)",
            "slug": "mysuru-dasara-2026",
            "description": "Annual Nadahabba cultural celebration culminating in the Jumboo Savari procession, folk tableau displays, and classical music concerts across Mysuru.",
            "event_date": date(2026, 10, 20),
            "end_date": date(2026, 10, 20),
            "location": "Mysore Palace to Bannimantap Grounds, Mysuru",
            "district": "Mysuru",
            "cultural_significance": "Celebrated continuously since the Vijayanagara and Wadiyar eras as Karnataka's premier state festival.",
            "organizer_info": "Mysuru Dasara Festival Committee (Demo Reference)",
            "image_url": "/images/event-dasara.jpg",
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["traditional-festivals"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Pattadakal Chalukya Nrityotsava (2026)",
            "slug": "pattadakal-nrityotsava-2026",
            "description": "Classical Indian dance festival staged against the 8th-century sandstone temples of Pattadakal, honoring Early Chalukyan cultural synthesis.",
            "event_date": date(2026, 3, 21),
            "end_date": date(2026, 3, 22),
            "location": "Pattadakal Temple Complex, Bagalkot",
            "district": "Bagalkot",
            "cultural_significance": "Celebrates classical dance traditions in harmony with UNESCO-listed Chalukyan architecture.",
            "organizer_info": "Malaprabha Heritage Forum (Demo Reference)",
            "image_url": "/images/pattadakal.jpg",
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["music-and-dance"].id,
            "created_by": admin_user.id,
        },
        {
            "name": "Belur Hoysala Shilpa & Music Utsav (2026)",
            "slug": "belur-hoysala-utsav-2026",
            "description": "Heritage symposium and classical concert honoring Hoysala temple sculptors, accompanied by guided architectural appreciation walks.",
            "event_date": date(2026, 6, 12),
            "end_date": date(2026, 6, 13),
            "location": "Chennakeshava Temple Courtyard, Belur",
            "district": "Hassan",
            "cultural_significance": "Highlights the synergy between Hoysala sculptural iconography and classical rhythmic traditions.",
            "organizer_info": "Hassan District Heritage Society (Demo Reference)",
            "image_url": "/images/belur-temple.jpg",
            "is_featured": False,
            "is_demo_data": True,
            "category_id": cat_map["historical-celebrations"].id,
            "created_by": admin_user.id,
        },
    ]

    for ev in events_data:
        db.add(CulturalEvent(**ev))

    # 5. Digital Archives
    archives_data = [
        {
            "title": "Tala-Patra Palm-Leaf Manuscript Folio (Kannada Literary Fragment)",
            "description": "High-resolution archival photograph of a preserved palm-leaf manuscript bundle with traditional stylus engraving technique and red-earth pigment highlight.",
            "approximate_period": "c. 18th–19th Century (Demonstration Sample)",
            "contributor_name": "Raghavendra Kulkarni",
            "attribution_copyright": "CC BY-NC-SA 4.0 – Heritage Connect Demonstration Archive",
            "location": "Mysuru Oriental Manuscript Collection",
            "source_reference": "Demonstration Catalog Entry #HC-DOC-001",
            "media_url": "/images/archive-manuscript.jpg",
            "media_type": "document",
            "file_size_bytes": 868883,
            "is_demo_data": True,
            "category_id": cat_map["historical-documents"].id,
            "heritage_site_id": site_map["mysore-palace"].id,
            "uploaded_by": contributor_user.id,
        },
        {
            "title": "Measured Temple Elevation Study – Vijayanagara & Hoysala Proportion Plate",
            "description": "Archival architectural elevation drawing illustrating proportional geometry of stepped vimana superstructures and pillared mandapa bays.",
            "approximate_period": "Late 19th Century Survey Plate (Demo)",
            "contributor_name": "Prof. Meenakshi Deshpande",
            "attribution_copyright": "Public Domain / Educational Preservation Copy",
            "location": "Belur & Hampi Architectural Study",
            "source_reference": "Demonstration Catalog Entry #HC-ARC-002",
            "media_url": "/images/archive-blueprint.jpg",
            "media_type": "document",
            "file_size_bytes": 420000,
            "is_demo_data": True,
            "category_id": cat_map["ancient-architecture-documentation"].id,
            "heritage_site_id": site_map["belur-chennakeshava-temple"].id,
            "uploaded_by": admin_user.id,
        },
        {
            "title": "Mysore Traditional Gesso & Gold-Leaf Panel Study",
            "description": "Close-up preservation capture of raised gesso relief work and 24-karat gold foil application typical of the classical Mysore school of painting.",
            "approximate_period": "19th Century Style Study (Demo)",
            "contributor_name": "Smt. Padmavathi Acharya",
            "attribution_copyright": "CC BY 4.0 – Karnataka Traditional Arts Archive",
            "location": "Mysuru",
            "source_reference": "Demonstration Catalog Entry #HC-ART-003",
            "media_url": "/images/archive-mysore-painting.jpg",
            "media_type": "artwork",
            "file_size_bytes": 510000,
            "is_demo_data": True,
            "category_id": cat_map["traditional-artwork"].id,
            "heritage_site_id": site_map["mysore-palace"].id,
            "uploaded_by": contributor_user.id,
        },
        {
            "title": "Vittala Temple Stone Chariot & Bazaar Colonnade Photographic Study",
            "description": "Documentary golden-hour photographic survey capturing carved granite wheels, plinth moldings, and ancient stepped bazaar alignment at Hampi.",
            "approximate_period": "2026 Conservation Survey",
            "contributor_name": "Dr. Ananya Rao",
            "attribution_copyright": "CC BY-SA 4.0 – Heritage Connect Field Team",
            "location": "Hampi, Vijayanagara District",
            "source_reference": "Field Photographic Log #HC-PHO-004",
            "media_url": "/images/hero-hampi.jpg",
            "media_type": "image",
            "file_size_bytes": 867556,
            "is_demo_data": True,
            "category_id": cat_map["historical-photographs"].id,
            "heritage_site_id": site_map["hampi"].id,
            "uploaded_by": admin_user.id,
        },
        {
            "title": "Oral History Transcript: Three Generations of Channapatna Toy Makers",
            "description": "Annotated transcript and photographic record documenting traditional Ale (ivory wood) seasoning and lac pigment preparation by elder Channapatna artisans.",
            "approximate_period": "Recorded 2026 (Covering 1950–Present)",
            "contributor_name": "Karthik Gowda",
            "attribution_copyright": "CC BY-NC 4.0 – Community Oral History Project",
            "location": "Channapatna, Ramanagara District",
            "source_reference": "Oral History Transcript #HC-ORL-005",
            "media_url": "/images/knowledge-handicrafts.jpg",
            "media_type": "document",
            "file_size_bytes": 380000,
            "is_demo_data": True,
            "category_id": cat_map["oral-history-records"].id,
            "heritage_site_id": None,
            "uploaded_by": contributor_user.id,
        },
        {
            "title": "Acoustic & Percussion Notation of Badaguthittu Yakshagana Chande",
            "description": "Field documentation of rhythmic tala patterns, maddale accompaniments, and traditional invocation verses performed prior to night Yakshagana staging.",
            "approximate_period": "Contemporary Field Documentation (Demo)",
            "contributor_name": "Udupi Folk Research Circle",
            "attribution_copyright": "CC BY-NC-SA 4.0 – Coastal Heritage Archive",
            "location": "Udupi, Coastal Karnataka",
            "source_reference": "Field Audio-Notation Log #HC-MUS-006",
            "media_url": "/images/event-yakshagana.jpg",
            "media_type": "audio",
            "file_size_bytes": 450000,
            "is_demo_data": True,
            "category_id": cat_map["folk-music-cultural-recordings"].id,
            "heritage_site_id": None,
            "uploaded_by": contributor_user.id,
        },
        {
            "title": "Gol Gumbaz Dome Pendentive Geometry & Acoustic Survey",
            "description": "Photographic and structural summary documenting the eight-intersecting-arch dome support system at Vijayapura.",
            "approximate_period": "17th Century Monument Survey (Demo)",
            "contributor_name": "Dr. Ananya Rao",
            "attribution_copyright": "CC BY-SA 4.0 – Deccan Architectural Archive",
            "location": "Vijayapura, Karnataka",
            "source_reference": "Structural Documentation #HC-ARC-007",
            "media_url": "/images/gol-gumbaz.jpg",
            "media_type": "image",
            "file_size_bytes": 490000,
            "is_demo_data": True,
            "category_id": cat_map["ancient-architecture-documentation"].id,
            "heritage_site_id": site_map["gol-gumbaz"].id,
            "uploaded_by": admin_user.id,
        },
        {
            "title": "Ilkal & Kasuti Loom Craft Documentation",
            "description": "Preservation photographic record of traditional pit-loom weaving techniques and interlocking Tope Teni warp joinery in Bagalkot.",
            "approximate_period": "Contemporary Living Heritage Record",
            "contributor_name": "Savita Patil",
            "attribution_copyright": "CC BY 4.0 – North Karnataka Textile Collective",
            "location": "Ilkal, Bagalkot District",
            "source_reference": "Textile Craft Archive #HC-PHO-008",
            "media_url": "/images/knowledge-textiles.jpg",
            "media_type": "image",
            "file_size_bytes": 470000,
            "is_demo_data": True,
            "category_id": cat_map["historical-photographs"].id,
            "heritage_site_id": site_map["pattadakal-monuments"].id,
            "uploaded_by": contributor_user.id,
        },
    ]

    for arc in archives_data:
        db.add(DigitalArchive(**arc))

    # 6. Community Submissions (Pending, Approved, Rejected for Admin Review Queue & Charts)
    submissions_data = [
        {
            "contributor_name": "Shashank Hegde",
            "email": "shashank.hegde@example.org",
            "submission_category": "Undocumented Heritage Site",
            "title": "16th-Century Stepwell (Kalyani) near Ikkeri",
            "description": "Locally preserved stepped granite water tank with carved lotus medallions located 2 km from Ikkeri Aghoreshwara Temple in Shivamogga district. Needs archival survey and GPS mapping.",
            "location": "Ikkeri, Sagar Taluk, Shivamogga",
            "attachment_url": "/images/hero-hampi.jpg",
            "attachment_name": "ikkeri-stepwell-sample.jpg",
            "status": "pending",
        },
        {
            "contributor_name": "Nandini Deshmukh",
            "email": "nandini.d@example.org",
            "submission_category": "Local Cultural Story",
            "title": "Oral Ballad of Sangolli Rayanna from Belagavi Villages",
            "description": "Collection of traditional folk verses sung by village elders in Kittur taluk recounting early 19th-century resistance history and local community memory.",
            "location": "Kittur, Belagavi District",
            "attachment_url": None,
            "attachment_name": None,
            "status": "pending",
        },
        {
            "contributor_name": "Prashanth Bhat",
            "email": "prashanth.bhat@example.org",
            "submission_category": "Traditional Practice",
            "title": "Hase Chittara Rice-Paste Wall Art of Deevaru Women",
            "description": "Documentation of seasonal geometric murals painted on red-ochre mud walls using natural rice paste during harvest festivals in Sagar and Soraba taluks.",
            "location": "Soraba, Shivamogga District",
            "attachment_url": "/images/archive-mysore-painting.jpg",
            "attachment_name": "chittara-reference.jpg",
            "status": "pending",
        },
        {
            "contributor_name": "Deepa Kamath",
            "email": "deepa.kamath@example.org",
            "submission_category": "Historical Photograph",
            "title": "1952 Family Photograph of Car Street Rathotsava, Udupi",
            "description": "Digitized sepia family print showing traditional wooden chariot procession and crowd attire from mid-20th century Udupi.",
            "location": "Car Street, Udupi",
            "attachment_url": "/images/event-dasara.jpg",
            "attachment_name": "udupi-procession-1952.jpg",
            "status": "approved",
            "admin_notes": "Verified contributor attribution and added to review queue for Digital Archives.",
            "reviewed_by": admin_user.id,
            "reviewed_at": datetime.now(timezone.utc),
        },
        {
            "contributor_name": "Test Contributor",
            "email": "demo.submit@example.org",
            "submission_category": "Upcoming Cultural Event",
            "title": "Unverified Commercial Trade Fair Notice",
            "description": "Promotional fair notice lacking cultural heritage documentation or organizer verification.",
            "location": "Bengaluru",
            "attachment_url": None,
            "attachment_name": None,
            "status": "rejected",
            "admin_notes": "Declined: submission pertains to a commercial expo rather than cultural heritage.",
            "reviewed_by": admin_user.id,
            "reviewed_at": datetime.now(timezone.utc),
        },
    ]

    for sub in submissions_data:
        db.add(CommunitySubmission(**sub))

    db.commit()


def init_db() -> None:
    """Create all database tables and seed initial demonstration data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
    print("Database initialized and demonstration data seeded successfully.")
