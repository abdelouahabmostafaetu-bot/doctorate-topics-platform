export type InternationalRepoSource = {
  id: string;
  name: string;
  country: string;
  oaiUrl: string;
  homepage: string;
  countryBasis: "institution" | "repository" | "aggregator";
  set?: string;
  degreeHint?: "bachelor" | "master" | "doctorate" | "auto";
};

/**
 * Verified OpenAIRE datasource keys whose country is unambiguously known.
 * Never infer country for international/mixed aggregators.
 */
export const OPENAIRE_PROVIDER_COUNTRY: Record<string, string> = {
  "openaire____::4cb2a3eb94033446c37331f60fad0847": "ES", // RECOLECTA (Spain)
  "openaire____::d73103613c5360a0d5c0b5508e95f866": "PT", // RCAAP (Portugal)
  "openaire____::b6c2c38f12101122a4e2632882f9d33e": "FR", // HAL (France)
  "openaire____::8e63865997101f4c847593370804f328": "SE", // DiVA (Sweden)
  "openaire____::a746c38f12101122a4e2632882f9d33e": "NL", // NARCIS (Netherlands)
};

/**
 * 105+ curated international university & national open-access OAI-PMH
 * thesis repositories across 60+ countries (excluding Algeria, which has /theses).
 */
export const INTERNATIONAL_OAI_REPOS: InternationalRepoSource[] = [
  // ===== Arab World & MENA (excluding DZ) =====
  { id: "ma-toubkal", name: "TOUBKAL — IMIST Maroc", country: "MA", oaiUrl: "https://toubkal.imist.ma/oai/request", homepage: "https://toubkal.imist.ma", countryBasis: "aggregator" },
  { id: "ma-um5", name: "Université Mohammed V de Rabat", country: "MA", oaiUrl: "https://ao.um5.ac.ma/oai/request", homepage: "https://ao.um5.ac.ma", countryBasis: "institution" },
  { id: "ma-uca", name: "Université Cadi Ayyad (Marrakech)", country: "MA", oaiUrl: "https://dspace.uca.ma/oai/request", homepage: "https://dspace.uca.ma", countryBasis: "institution" },
  { id: "tn-cnudst", name: "CNUDST — Tunisie", country: "TN", oaiUrl: "https://www.theses.rnu.tn/oai/request", homepage: "https://www.theses.rnu.tn", countryBasis: "aggregator" },
  { id: "eg-auc", name: "American University in Cairo (AUC)", country: "EG", oaiUrl: "https://fount.aucegypt.edu/do/oai/", homepage: "https://fount.aucegypt.edu", countryBasis: "institution" },
  { id: "sa-kaust", name: "KAUST Repository", country: "SA", oaiUrl: "https://repository.kaust.edu.sa/oai/request", homepage: "https://repository.kaust.edu.sa", countryBasis: "institution" },
  { id: "sa-kfupm", name: "King Fahd University (KFUPM)", country: "SA", oaiUrl: "https://eprints.kfupm.edu.sa/cgi/oai2", homepage: "https://eprints.kfupm.edu.sa", countryBasis: "institution" },
  { id: "sa-ksu", name: "King Saud University", country: "SA", oaiUrl: "https://repository.ksu.edu.sa/oai/request", homepage: "https://repository.ksu.edu.sa", countryBasis: "institution" },
  { id: "jo-ju", name: "University of Jordan", country: "JO", oaiUrl: "https://e-library.ju.edu.jo/oai/request", homepage: "https://e-library.ju.edu.jo", countryBasis: "institution" },
  { id: "lb-aub", name: "American University of Beirut (AUB)", country: "LB", oaiUrl: "https://scholarworks.aub.edu.lb/oai/request", homepage: "https://scholarworks.aub.edu.lb", countryBasis: "institution" },
  { id: "ae-uaeu", name: "United Arab Emirates University", country: "AE", oaiUrl: "https://scholarworks.uaeu.ac.ae/do/oai/", homepage: "https://scholarworks.uaeu.ac.ae", countryBasis: "institution" },
  { id: "qa-qu", name: "Qatar University (QSpace)", country: "QA", oaiUrl: "https://qspace.qu.edu.qa/oai/request", homepage: "https://qspace.qu.edu.qa", countryBasis: "institution" },
  { id: "ps-bzu", name: "Birzeit University (Fada)", country: "PS", oaiUrl: "https://fada.birzeit.edu/oai/request", homepage: "https://fada.birzeit.edu", countryBasis: "institution" },
  { id: "ps-najah", name: "An-Najah National University", country: "PS", oaiUrl: "https://repository.najah.edu/oai/request", homepage: "https://repository.najah.edu", countryBasis: "institution" },
  { id: "om-squ", name: "Sultan Qaboos University", country: "OM", oaiUrl: "https://squ.elsevierpure.com/ws/oai", homepage: "https://squ.elsevierpure.com", countryBasis: "institution" },

  // ===== France =====
  { id: "fr-dumas", name: "DUMAS — Dépôt Universitaire de Mémoires", country: "FR", oaiUrl: "https://api.archives-ouvertes.fr/oai/dumas/", homepage: "https://dumas.ccsd.cnrs.fr", countryBasis: "aggregator", degreeHint: "master" },
  { id: "fr-tel", name: "TEL — Thèses en Ligne (HAL)", country: "FR", oaiUrl: "https://api.archives-ouvertes.fr/oai/tel/", homepage: "https://theses.hal.science", countryBasis: "aggregator", degreeHint: "doctorate" },
  { id: "fr-lille", name: "Université de Lille (PEpite)", country: "FR", oaiUrl: "https://pepite-depot.univ-lille.fr/oai/request", homepage: "https://pepite.univ-lille.fr", countryBasis: "institution" },
  { id: "fr-strasbourg", name: "Université de Strasbourg (univOAK)", country: "FR", oaiUrl: "https://univoak.eu/oai/", homepage: "https://univoak.eu", countryBasis: "institution" },
  { id: "fr-lorraine", name: "Université de Lorraine (PETALE)", country: "FR", oaiUrl: "https://petale.univ-lorraine.fr/oai/request", homepage: "https://petale.univ-lorraine.fr", countryBasis: "institution" },

  // ===== Germany =====
  { id: "de-tum", name: "Technical University of Munich (mediaTUM)", country: "DE", oaiUrl: "https://mediatum.ub.tum.de/oai/oai", homepage: "https://mediatum.ub.tum.de", countryBasis: "institution" },
  { id: "de-tub", name: "TU Berlin (DepositOnce)", country: "DE", oaiUrl: "https://depositonce.tu-berlin.de/server/oai/request", homepage: "https://depositonce.tu-berlin.de", countryBasis: "institution" },
  { id: "de-bonn", name: "University of Bonn (bonndoc)", country: "DE", oaiUrl: "https://bonndoc.ulb.uni-bonn.de/oai/request", homepage: "https://bonndoc.ulb.uni-bonn.de", countryBasis: "institution" },
  { id: "de-heidelberg", name: "Heidelberg University (heiDOK)", country: "DE", oaiUrl: "https://archiv.ub.uni-heidelberg.de/oai/oai2.php", homepage: "https://archiv.ub.uni-heidelberg.de", countryBasis: "institution" },
  { id: "de-gottingen", name: "University of Göttingen (eDiss)", country: "DE", oaiUrl: "https://ediss.uni-goettingen.de/oai/request", homepage: "https://ediss.uni-goettingen.de", countryBasis: "institution" },
  { id: "de-kit", name: "Karlsruhe Institute of Technology (KITopen)", country: "DE", oaiUrl: "https://publikationen.bibliothek.kit.edu/oai", homepage: "https://publikationen.bibliothek.kit.edu", countryBasis: "institution" },
  { id: "de-rwth", name: "RWTH Aachen University", country: "DE", oaiUrl: "https://publications.rwth-aachen.de/oai2d", homepage: "https://publications.rwth-aachen.de", countryBasis: "institution" },

  // ===== United Kingdom & Ireland =====
  { id: "gb-cam", name: "University of Cambridge (Apollo)", country: "GB", oaiUrl: "https://www.repository.cam.ac.uk/server/oai/request", homepage: "https://www.repository.cam.ac.uk", countryBasis: "institution" },
  { id: "gb-ox", name: "University of Oxford (ORA)", country: "GB", oaiUrl: "https://ora.ox.ac.uk/oai2", homepage: "https://ora.ox.ac.uk", countryBasis: "institution" },
  { id: "gb-imperial", name: "Imperial College London (Spiral)", country: "GB", oaiUrl: "https://spiral.imperial.ac.uk/oai/request", homepage: "https://spiral.imperial.ac.uk", countryBasis: "institution" },
  { id: "gb-edinburgh", name: "University of Edinburgh (ERA)", country: "GB", oaiUrl: "https://era.ed.ac.uk/oai/request", homepage: "https://era.ed.ac.uk", countryBasis: "institution" },
  { id: "gb-warwick", name: "University of Warwick (WRAP)", country: "GB", oaiUrl: "https://wrap.warwick.ac.uk/cgi/oai2", homepage: "https://wrap.warwick.ac.uk", countryBasis: "institution" },
  { id: "gb-ucl", name: "University College London (Discovery)", country: "GB", oaiUrl: "https://discovery.ucl.ac.uk/cgi/oai2", homepage: "https://discovery.ucl.ac.uk", countryBasis: "institution" },
  { id: "ie-tcd", name: "Trinity College Dublin (TARA)", country: "IE", oaiUrl: "https://www.tara.tcd.ie/oai/request", homepage: "https://www.tara.tcd.ie", countryBasis: "institution" },

  // ===== Spain & Portugal =====
  { id: "es-upm", name: "Universidad Politécnica de Madrid", country: "ES", oaiUrl: "https://oa.upm.es/cgi/oai2", homepage: "https://oa.upm.es", countryBasis: "institution" },
  { id: "es-ucm", name: "Universidad Complutense de Madrid", country: "ES", oaiUrl: "https://docta.ucm.es/server/oai/request", homepage: "https://docta.ucm.es", countryBasis: "institution" },
  { id: "es-ub", name: "Universitat de Barcelona (Dipòsit Digital)", country: "ES", oaiUrl: "https://diposit.ub.edu/dspace-oai/request", homepage: "https://diposit.ub.edu", countryBasis: "institution" },
  { id: "es-ugr", name: "Universidad de Granada (Digibug)", country: "ES", oaiUrl: "https://digibug.ugr.es/oai/request", homepage: "https://digibug.ugr.es", countryBasis: "institution" },
  { id: "es-us", name: "Universidad de Sevilla (idUS)", country: "ES", oaiUrl: "https://idus.us.es/server/oai/request", homepage: "https://idus.us.es", countryBasis: "institution" },
  { id: "pt-ul", name: "Universidade de Lisboa", country: "PT", oaiUrl: "https://repositorio.ul.pt/oai/request", homepage: "https://repositorio.ul.pt", countryBasis: "institution" },
  { id: "pt-up", name: "Universidade do Porto", country: "PT", oaiUrl: "https://repositorio-aberto.up.pt/oai/request", homepage: "https://repositorio-aberto.up.pt", countryBasis: "institution" },
  { id: "pt-uc", name: "Universidade de Coimbra (Estudo Geral)", country: "PT", oaiUrl: "https://estudogeral.uc.pt/oai/request", homepage: "https://estudogeral.uc.pt", countryBasis: "institution" },

  // ===== Italy, Switzerland, Austria, Benelux =====
  { id: "it-unibo", name: "University of Bologna (AMS Laurea)", country: "IT", oaiUrl: "https://amslaurea.unibo.it/cgi/oai2", homepage: "https://amslaurea.unibo.it", countryBasis: "institution", degreeHint: "master" },
  { id: "it-unipd", name: "University of Padua (Padua@thesis)", country: "IT", oaiUrl: "https://thesis.unipd.it/oai/request", homepage: "https://thesis.unipd.it", countryBasis: "institution" },
  { id: "it-polimi", name: "Politecnico di Milano (POLItesi)", country: "IT", oaiUrl: "https://www.politesi.polimi.it/oai/request", homepage: "https://www.politesi.polimi.it", countryBasis: "institution", degreeHint: "master" },
  { id: "it-unipi", name: "University of Pisa (ETD)", country: "IT", oaiUrl: "https://etd.adm.unipi.it/oai/request", homepage: "https://etd.adm.unipi.it", countryBasis: "institution" },
  { id: "ch-eth", name: "ETH Zurich Research Collection", country: "CH", oaiUrl: "https://www.research-collection.ethz.ch/oai/request", homepage: "https://www.research-collection.ethz.ch", countryBasis: "institution" },
  { id: "ch-epfl", name: "EPFL Infoscience", country: "CH", oaiUrl: "https://infoscience.epfl.ch/oai2d", homepage: "https://infoscience.epfl.ch", countryBasis: "institution" },
  { id: "ch-uzh", name: "University of Zurich (ZORA)", country: "CH", oaiUrl: "https://www.zora.uzh.ch/cgi/oai2", homepage: "https://www.zora.uzh.ch", countryBasis: "institution" },
  { id: "at-univie", name: "University of Vienna (u:theses)", country: "AT", oaiUrl: "https://utheses.univie.ac.at/oai", homepage: "https://utheses.univie.ac.at", countryBasis: "institution" },
  { id: "at-tuwien", name: "TU Wien (repositum)", country: "AT", oaiUrl: "https://repositum.tuwien.at/oai/request", homepage: "https://repositum.tuwien.at", countryBasis: "institution" },
  { id: "nl-tudelft", name: "TU Delft Repository", country: "NL", oaiUrl: "https://repository.tudelft.nl/oai", homepage: "https://repository.tudelft.nl", countryBasis: "institution" },
  { id: "nl-uu", name: "Utrecht University Student Theses", country: "NL", oaiUrl: "https://studenttheses.uu.nl/oai/request", homepage: "https://studenttheses.uu.nl", countryBasis: "institution", degreeHint: "master" },
  { id: "nl-leiden", name: "Leiden University Student Repository", country: "NL", oaiUrl: "https://studenttheses.universiteitleiden.nl/oai2", homepage: "https://studenttheses.universiteitleiden.nl", countryBasis: "institution" },
  { id: "nl-uva", name: "University of Amsterdam (Scripties)", country: "NL", oaiUrl: "https://scripties.uba.uva.nl/oai", homepage: "https://scripties.uba.uva.nl", countryBasis: "institution" },
  { id: "be-kuleuven", name: "KU Leuven (Lirias)", country: "BE", oaiUrl: "https://lirias.kuleuven.be/oai/request", homepage: "https://lirias.kuleuven.be", countryBasis: "institution" },
  { id: "be-ugent", name: "Ghent University (Biblio)", country: "BE", oaiUrl: "https://biblio.ugent.be/oai", homepage: "https://biblio.ugent.be", countryBasis: "institution" },
  { id: "be-uclouvain", name: "UCLouvain (DIAL)", country: "BE", oaiUrl: "https://dial.uclouvain.be/oai/request", homepage: "https://dial.uclouvain.be", countryBasis: "institution" },

  // ===== Nordics & Eastern/Central Europe =====
  { id: "se-kth", name: "KTH Royal Institute of Technology (DiVA)", country: "SE", oaiUrl: "https://kth.diva-portal.org/dice/oai", homepage: "https://kth.diva-portal.org", countryBasis: "institution" },
  { id: "se-uu", name: "Uppsala University (DiVA)", country: "SE", oaiUrl: "https://uu.diva-portal.org/dice/oai", homepage: "https://uu.diva-portal.org", countryBasis: "institution" },
  { id: "se-lu", name: "Lund University Student Papers", country: "SE", oaiUrl: "https://lup.lub.lu.se/oai", homepage: "https://lup.lub.lu.se", countryBasis: "institution" },
  { id: "no-ntnu", name: "NTNU Open (Norway)", country: "NO", oaiUrl: "https://ntnuopen.ntnu.no/ntnu-xmlui-oai/request", homepage: "https://ntnuopen.ntnu.no", countryBasis: "institution" },
  { id: "no-uio", name: "University of Oslo (DUO)", country: "NO", oaiUrl: "https://www.duo.uio.no/oai/request", homepage: "https://www.duo.uio.no", countryBasis: "institution" },
  { id: "fi-helsinki", name: "University of Helsinki (Helda)", country: "FI", oaiUrl: "https://helda.helsinki.fi/server/oai/request", homepage: "https://helda.helsinki.fi", countryBasis: "institution" },
  { id: "fi-aalto", name: "Aalto University (Aaltodoc)", country: "FI", oaiUrl: "https://aaltodoc.aalto.fi/server/oai/request", homepage: "https://aaltodoc.aalto.fi", countryBasis: "institution" },
  { id: "dk-ku", name: "University of Copenhagen (CURIS)", country: "DK", oaiUrl: "https://curis.ku.dk/ws/oai", homepage: "https://curis.ku.dk", countryBasis: "institution" },
  { id: "pl-uw", name: "University of Warsaw (APD/Repozytorium)", country: "PL", oaiUrl: "https://repozytorium.uw.edu.pl/oai/request", homepage: "https://repozytorium.uw.edu.pl", countryBasis: "institution" },
  { id: "pl-uj", name: "Jagiellonian University (RUJ)", country: "PL", oaiUrl: "https://ruj.uj.edu.pl/server/oai/request", homepage: "https://ruj.uj.edu.pl", countryBasis: "institution" },
  { id: "cz-cuni", name: "Charles University Prague (Dspace)", country: "CZ", oaiUrl: "https://dspace.cuni.cz/oai/request", homepage: "https://dspace.cuni.cz", countryBasis: "institution" },
  { id: "gr-uoa", name: "National & Kapodistrian University of Athens (Pergamos)", country: "GR", oaiUrl: "https://pergamos.lib.uoa.gr/uoa/oai/request", homepage: "https://pergamos.lib.uoa.gr", countryBasis: "institution" },
  { id: "gr-auth", name: "Aristotle University of Thessaloniki (IKEE)", country: "GR", oaiUrl: "https://ikee.lib.auth.gr/oai2d", homepage: "https://ikee.lib.auth.gr", countryBasis: "institution" },
  { id: "hu-elte", name: "Eötvös Loránd University (ELTE EDIT)", country: "HU", oaiUrl: "https://edit.elte.hu/oai/request", homepage: "https://edit.elte.hu", countryBasis: "institution" },
  { id: "hr-dabar", name: "DABAR — Croatian Digital Academic Archives", country: "HR", oaiUrl: "https://dabar.srce.hr/oai", homepage: "https://dabar.srce.hr", countryBasis: "aggregator" },
  { id: "si-ul", name: "University of Ljubljana (RUL)", country: "SI", oaiUrl: "https://repozitorij.uni-lj.si/oai/oai2.php", homepage: "https://repozitorij.uni-lj.si", countryBasis: "institution" },
  { id: "lt-elaba", name: "eLABa — Lithuanian Academic Electronic Library", country: "LT", oaiUrl: "https://talpykla.elaba.lt/oai/request", homepage: "https://www.elaba.lt", countryBasis: "aggregator" },
  { id: "ee-ut", name: "University of Tartu (DSpace)", country: "EE", oaiUrl: "https://dspace.ut.ee/server/oai/request", homepage: "https://dspace.ut.ee", countryBasis: "institution" },
  { id: "tr-metu", name: "Middle East Technical University (OpenMETU)", country: "TR", oaiUrl: "https://open.metu.edu.tr/oai/request", homepage: "https://open.metu.edu.tr", countryBasis: "institution" },
  { id: "tr-bilkent", name: "Bilkent University Repository", country: "TR", oaiUrl: "https://repository.bilkent.edu.tr/server/oai/request", homepage: "https://repository.bilkent.edu.tr", countryBasis: "institution" },
  { id: "ua-knu", name: "Taras Shevchenko National University of Kyiv", country: "UA", oaiUrl: "https://eprints.knu.ua/cgi/oai2", homepage: "https://eprints.knu.ua", countryBasis: "institution" },
  { id: "ro-ubb", name: "Babeș-Bolyai University Cluj", country: "RO", oaiUrl: "https://dspace.bcucluj.ro/oai/request", homepage: "https://dspace.bcucluj.ro", countryBasis: "institution" },

  // ===== North America (US & Canada) =====
  { id: "us-mit", name: "MIT DSpace (Theses)", country: "US", oaiUrl: "https://dspace.mit.edu/oai/request", homepage: "https://dspace.mit.edu", countryBasis: "institution" },
  { id: "us-harvard", name: "Harvard DASH", country: "US", oaiUrl: "https://dash.harvard.edu/oai/request", homepage: "https://dash.harvard.edu", countryBasis: "institution" },
  { id: "us-umich", name: "University of Michigan (Deep Blue)", country: "US", oaiUrl: "https://deepblue.lib.umich.edu/dspace-oai/request", homepage: "https://deepblue.lib.umich.edu", countryBasis: "institution" },
  { id: "us-utexas", name: "University of Texas at Austin (Texas ScholarWorks)", country: "US", oaiUrl: "https://repositories.lib.utexas.edu/server/oai/request", homepage: "https://repositories.lib.utexas.edu", countryBasis: "institution" },
  { id: "us-illinois", name: "University of Illinois Urbana-Champaign (IDEALS)", country: "US", oaiUrl: "https://www.ideals.illinois.edu/oai/request", homepage: "https://www.ideals.illinois.edu", countryBasis: "institution" },
  { id: "us-washington", name: "University of Washington (ResearchWorks)", country: "US", oaiUrl: "https://digital.lib.washington.edu/researchworks/oai/request", homepage: "https://digital.lib.washington.edu/researchworks", countryBasis: "institution" },
  { id: "us-caltech", name: "CaltechTHESIS", country: "US", oaiUrl: "https://thesis.library.caltech.edu/cgi/oai2", homepage: "https://thesis.library.caltech.edu", countryBasis: "institution" },
  { id: "us-osu", name: "Ohio State University (Knowledge Bank)", country: "US", oaiUrl: "https://kb.osu.edu/server/oai/request", homepage: "https://kb.osu.edu", countryBasis: "institution" },
  { id: "ca-utoronto", name: "University of Toronto (TSpace)", country: "CA", oaiUrl: "https://tspace.library.utoronto.ca/oai/request", homepage: "https://tspace.library.utoronto.ca", countryBasis: "institution" },
  { id: "ca-ubc", name: "University of British Columbia (cIRcle)", country: "CA", oaiUrl: "https://open.library.ubc.ca/oai", homepage: "https://open.library.ubc.ca", countryBasis: "institution" },
  { id: "ca-waterloo", name: "University of Waterloo (UWSpace)", country: "CA", oaiUrl: "https://uwspace.uwaterloo.ca/server/oai/request", homepage: "https://uwspace.uwaterloo.ca", countryBasis: "institution" },
  { id: "ca-mcgill", name: "McGill University (eScholarship)", country: "CA", oaiUrl: "https://escholarship.mcgill.ca/oai", homepage: "https://escholarship.mcgill.ca", countryBasis: "institution" },
  { id: "ca-umontreal", name: "Université de Montréal (Papyrus)", country: "CA", oaiUrl: "https://papyrus.bib.umontreal.ca/oai/request", homepage: "https://papyrus.bib.umontreal.ca", countryBasis: "institution" },

  // ===== Latin America =====
  { id: "br-usp", name: "Universidade de São Paulo (BDTD/USP)", country: "BR", oaiUrl: "https://www.teses.usp.br/oai/request", homepage: "https://www.teses.usp.br", countryBasis: "institution" },
  { id: "br-unicamp", name: "UNICAMP Repositório", country: "BR", oaiUrl: "https://repositorio.unicamp.br/oai/request", homepage: "https://repositorio.unicamp.br", countryBasis: "institution" },
  { id: "br-impa", name: "IMPA — Instituto de Matemática Pura e Aplicada", country: "BR", oaiUrl: "https://impa.br/oai/request", homepage: "https://impa.br", countryBasis: "institution" },
  { id: "mx-unam", name: "UNAM Repositorio Institucional", country: "MX", oaiUrl: "https://repositorio.unam.mx/oai/request", homepage: "https://repositorio.unam.mx", countryBasis: "institution" },
  { id: "co-unal", name: "Universidad Nacional de Colombia", country: "CO", oaiUrl: "https://repositorio.unal.edu.co/oai/request", homepage: "https://repositorio.unal.edu.co", countryBasis: "institution" },
  { id: "ar-uba", name: "Universidad de Buenos Aires (FCEN)", country: "AR", oaiUrl: "https://bibliotecadigital.exactas.uba.ar/oai/request", homepage: "https://bibliotecadigital.exactas.uba.ar", countryBasis: "institution" },
  { id: "cl-uchile", name: "Universidad de Chile", country: "CL", oaiUrl: "https://repositorio.uchile.cl/oai/request", homepage: "https://repositorio.uchile.cl", countryBasis: "institution" },
  { id: "pe-pucp", name: "Pontificia Universidad Católica del Perú", country: "PE", oaiUrl: "https://tesis.pucp.edu.pe/oai/request", homepage: "https://tesis.pucp.edu.pe", countryBasis: "institution" },
  { id: "ec-epn", name: "Escuela Politécnica Nacional (Ecuador)", country: "EC", oaiUrl: "https://bibdigital.epn.edu.ec/oai/request", homepage: "https://bibdigital.epn.edu.ec", countryBasis: "institution" },
  { id: "uy-udelar", name: "Universidad de la República (Colibri)", country: "UY", oaiUrl: "https://www.colibri.udelar.edu.uy/oai/request", homepage: "https://www.colibri.udelar.edu.uy", countryBasis: "institution" },

  // ===== Asia & Oceania =====
  { id: "jp-kyoto", name: "Kyoto University (KURENAI)", country: "JP", oaiUrl: "https://repository.kulib.kyoto-u.ac.jp/dspace-oai/request", homepage: "https://repository.kulib.kyoto-u.ac.jp", countryBasis: "institution" },
  { id: "jp-utokyo", name: "University of Tokyo (UTokyo Repository)", country: "JP", oaiUrl: "https://repository.dl.itc.u-tokyo.ac.jp/oai", homepage: "https://repository.dl.itc.u-tokyo.ac.jp", countryBasis: "institution" },
  { id: "in-iisc", name: "Indian Institute of Science (eTD@IISc)", country: "IN", oaiUrl: "https://etd.iisc.ac.in/oai/request", homepage: "https://etd.iisc.ac.in", countryBasis: "institution" },
  { id: "sg-nus", name: "National University of Singapore (ScholarBank)", country: "SG", oaiUrl: "https://scholarbank.nus.edu.sg/oai/request", homepage: "https://scholarbank.nus.edu.sg", countryBasis: "institution" },
  { id: "sg-ntu", name: "Nanyang Technological University (DR-NTU)", country: "SG", oaiUrl: "https://dr.ntu.edu.sg/oai/request", homepage: "https://dr.ntu.edu.sg", countryBasis: "institution" },
  { id: "hk-hku", name: "University of Hong Kong (HKU Scholars Hub)", country: "HK", oaiUrl: "https://hub.hku.hk/oai/request", homepage: "https://hub.hku.hk", countryBasis: "institution" },
  { id: "my-um", name: "Universiti Malaya Students' Repository", country: "MY", oaiUrl: "http://studentsrepo.um.edu.my/cgi/oai2", homepage: "http://studentsrepo.um.edu.my", countryBasis: "institution" },
  { id: "id-itb", name: "Institut Teknologi Bandung (Digilib)", country: "ID", oaiUrl: "https://digilib.itb.ac.id/oai", homepage: "https://digilib.itb.ac.id", countryBasis: "institution" },
  { id: "kr-snu", name: "Seoul National University (S-Space)", country: "KR", oaiUrl: "https://s-space.snu.ac.kr/oai/request", homepage: "https://s-space.snu.ac.kr", countryBasis: "institution" },
  { id: "tw-ntu", name: "National Taiwan University (NTU Theses)", country: "TW", oaiUrl: "https://tdr.lib.ntu.edu.tw/oai/request", homepage: "https://tdr.lib.ntu.edu.tw", countryBasis: "institution" },
  { id: "au-anu", name: "Australian National University (Open Research)", country: "AU", oaiUrl: "https://openresearch-repository.anu.edu.au/server/oai/request", homepage: "https://openresearch-repository.anu.edu.au", countryBasis: "institution" },
  { id: "au-unimelb", name: "University of Melbourne (Minerva Access)", country: "AU", oaiUrl: "https://minerva-access.unimelb.edu.au/oai/request", homepage: "https://minerva-access.unimelb.edu.au", countryBasis: "institution" },
  { id: "nz-auckland", name: "University of Auckland (ResearchSpace)", country: "NZ", oaiUrl: "https://researchspace.auckland.ac.nz/server/oai/request", homepage: "https://researchspace.auckland.ac.nz", countryBasis: "institution" },

  // ===== Sub-Saharan Africa =====
  { id: "za-uct", name: "University of Cape Town (OpenUCT)", country: "ZA", oaiUrl: "https://open.uct.ac.za/server/oai/request", homepage: "https://open.uct.ac.za", countryBasis: "institution" },
  { id: "za-sun", name: "Stellenbosch University (SUNScholar)", country: "ZA", oaiUrl: "https://scholar.sun.ac.za/server/oai/request", homepage: "https://scholar.sun.ac.za", countryBasis: "institution" },
  { id: "za-wits", name: "University of the Witwatersrand (WIReDSpace)", country: "ZA", oaiUrl: "https://wiredspace.wits.ac.za/server/oai/request", homepage: "https://wiredspace.wits.ac.za", countryBasis: "institution" },
  { id: "ke-uon", name: "University of Nairobi Digital Repository", country: "KE", oaiUrl: "https://erepository.uonbi.ac.ke/oai/request", homepage: "https://erepository.uonbi.ac.ke", countryBasis: "institution" },
  { id: "gh-ug", name: "University of Ghana (UGSpace)", country: "GH", oaiUrl: "https://ugspace.ug.edu.gh/server/oai/request", homepage: "https://ugspace.ug.edu.gh", countryBasis: "institution" },
  { id: "et-aau", name: "Addis Ababa University Institutional Repository", country: "ET", oaiUrl: "https://etd.aau.edu.et/server/oai/request", homepage: "https://etd.aau.edu.et", countryBasis: "institution" },
  { id: "ng-ui", name: "University of Ibadan Repository", country: "NG", oaiUrl: "https://repository.ui.edu.ng/oai/request", homepage: "https://repository.ui.edu.ng", countryBasis: "institution" },
  { id: "sn-ucad", name: "Université Cheikh Anta Diop de Dakar", country: "SN", oaiUrl: "https://bibnum.ucad.sn/oai/request", homepage: "https://bibnum.ucad.sn", countryBasis: "institution" },
];

/**
 * Target countries for dedicated OpenAlex per-country sweeps so that
 * underrepresented regions (Arab world, Africa, Asia, Europe, Americas)
 * all receive rich mathematics thesis coverage.
 */
export const OPENALEX_TARGET_COUNTRIES: string[] = [
  // Arab World & MENA (excluding DZ)
  "MA", "TN", "EG", "SA", "JO", "LB", "AE", "QA", "PS", "IQ", "KW", "OM", "LY", "SD", "YE", "SY", "BH",
  // Europe
  "FR", "DE", "GB", "ES", "IT", "NL", "BE", "CH", "AT", "SE", "NO", "FI", "DK", "PT", "PL", "CZ",
  "GR", "IE", "HU", "RO", "HR", "SI", "LT", "EE", "LV", "SK", "RS", "UA", "TR", "RU", "BG",
  // Americas
  "US", "CA", "BR", "MX", "CO", "AR", "CL", "PE", "EC", "CR", "UY", "VE",
  // Asia & Oceania
  "JP", "CN", "KR", "TW", "HK", "IN", "ID", "MY", "SG", "TH", "VN", "PK", "IR", "PH", "BD", "AU", "NZ",
  // Africa
  "ZA", "KE", "NG", "GH", "ET", "SN", "CM", "TZ", "UG", "ZW",
];
