/* Mental Athletics: inhoud
   Dit is het bestand om te vullen en aan te scherpen. De app leest alles hieruit.
   - WORLDS: de zes werelden (modules). Per dag (Ma/Wo/Vr): p = pijler, bank/actief = opdracht per route, q = reflectievraag.
     Later per dag: video = { src: 'https://…', poster: '…', duur: '3:12' } voor de filmpjes.
   - MOODS: check-in-opties met de zin die bij de titel verschijnt.
   - TINT: kleur van het heelal per stemming.
   - LINES: de drie zinnen van de opening (HTML toegestaan voor <em>).
   - STARTERS: zinsbeginnetjes bij het schrijven. */
const MODS=[
 {n:'Zelfbewustzijn',c:'#8fb8e8',m:'Je lichaam meldt eerder dan je hoofd wat er speelt. Deze maand leer je die signalen lezen.',
  d:{Ma:{p:'Verkennen',bank:'20 minuten wandelen in rustig tempo. Check elke 5 minuten je adem en wat er door je hoofd gaat.',actief:'30 minuten duurloop in zone 2, zonder horloge. Schat zelf je intensiteit en noteer die achteraf.',q:'Welk signaal van je lichaam merkte je als eerste op, en wat deed je ermee?'},
     Wo:{p:'Verdiepen',bank:'3 rondes van 8 keer opstaan uit een stoel, 30 seconden rust ertussen.',actief:'5 × 3 minuten op 7 van de 10 inspanning, 2 minuten rustig ertussen.',q:'Op welk moment wilde je stoppen? Wat zei de stem in je hoofd toen?'},
     Vr:{p:'Verankeren',bank:'15 minuten bewegen naar keuze, zonder telefoon.',actief:'Herstelsessie: 20 minuten fietsen of zwemmen op gevoel.',q:'Noem één moment deze week waarop je eerder dan normaal merkte wat er in je omging.'}}},
 {n:'Gewoontes',c:'#e3c88f',m:'Discipline is herhaling die makkelijk is gemaakt. Je bouwt klein, vast en voorspelbaar.',
  d:{Ma:{p:'Verkennen',bank:'Elke dag 10 minuten bewegen, direct na een vaste handeling zoals je eerste koffie.',actief:'Plan drie vaste trainingsmomenten deze week, met steeds dezelfde warming-up.',q:'Welke bestaande gewoonte kun je gebruiken als haak voor je nieuwe?'},
     Wo:{p:'Verdiepen',bank:'Voeg 2 minuten toe: push-ups tegen de muur en 20 seconden plank.',actief:'Sluit elke training af met 10 minuten mobiliteit.',q:'Wat maakte het vandaag makkelijk of juist moeilijk om te beginnen?'},
     Vr:{p:'Verankeren',bank:'Herhaal je 10 minuten, maar op een nieuwe plek.',actief:'Train zoals gepland, ook als je er geen zin in hebt. Houd het kort.',q:'Welke gewoonte van deze week wil je houden, en wat is de kleinste versie ervan?'}}},
 {n:'Emotionele intelligentie',c:'#7fd1c0',m:'In een zware interval ontmoet je dezelfde emoties als in je leven. Hier oefen je ze te benoemen.',
  d:{Ma:{p:'Verkennen',bank:'5 keer één verdieping traplopen. Benoem na elke keer in één woord wat je voelt.',actief:'8 × 1 minuut hard, 1 minuut rustig. Benoem na elke herhaling je emotie.',q:'Welke emotie kwam op toen het zwaar werd? Geef haar een naam.'},
     Wo:{p:'Verdiepen',bank:'Na 10 minuten stevig wandelen: 4 minuten box breathing (4 tellen in, vast, uit, vast).',actief:'Na een zware set: 4 minuten box breathing voordat je verder gaat.',q:'Wat veranderde er toen je je emotie benoemde en je adem vertraagde?'},
     Vr:{p:'Verankeren',bank:'20 minuten wandelen en bewust terugdenken aan het moment van maandag.',actief:'Rustige duurtraining, met aandacht voor wanneer je onrustig wordt.',q:'Waar in je dagelijks leven herken je hetzelfde gevoel als in de zware interval?'}}},
 {n:'Waarden',c:'#e59aae',m:'Waarom beweeg je eigenlijk? Wie dat weet, houdt het vol als motivatie wegvalt.',
  d:{Ma:{p:'Verkennen',bank:'Wandel naar een plek die betekenis voor je heeft.',actief:'Train een keer helemaal zonder data, horloge of app.',q:'Waarom beweeg je? Schrijf drie redenen op en streep er twee door.'},
     Wo:{p:'Verdiepen',bank:'Beweeg samen met iemand die belangrijk voor je is.',actief:'Partnertraining: wissel af wie het tempo bepaalt.',q:'Wat liet samen bewegen zien over wat jij belangrijk vindt?'},
     Vr:{p:'Verankeren',bank:'Kies zelf hoe je vandaag beweegt, vanuit je ene overgebleven reden.',actief:'Kies je training vanuit je waarde, niet vanuit je schema.',q:'Welke keuze deze week paste bij je waarden, en welke niet?'}}},
 {n:'Doelen',c:'#f0a65e',m:'Een doel zonder proces is een wens. Je meet, plant en maakt een als-dan-plan.',
  d:{Ma:{p:'Verkennen',bank:'Nulmeting: hoe ver wandel je in 6 minuten?',actief:'Nulmeting: 5 km tijdrit of 20 minuten FTP-test.',q:'Welk doel wil je over acht weken halen, en waarom juist dat?'},
     Wo:{p:'Verdiepen',bank:'Eerste stap van je schema: 3 × 10 minuten stevig wandelen.',actief:'Eerste sleuteltraining van je schema.',q:'Wat is het procesdoel achter je resultaatdoel?'},
     Vr:{p:'Verankeren',bank:'Herhaal je eerste stap en voeg 2 minuten toe.',actief:'Duurtraining en een kwartier je week evalueren.',q:'Wat staat tussen jou en je doel? Maak een plan: als dat gebeurt, dan doe ik …'}}},
 {n:'Persoonlijke groei',c:'#f2eee6',m:'Grenzen verleggen en grenzen bewaken zijn allebei groei. Je kijkt terug en vooruit.',
  d:{Ma:{p:'Verkennen',bank:'Herhaal je nulmeting van module 5.',actief:'Herhaal je test van module 5.',q:'Wat is er veranderd sinds je begon, in je lichaam en in je hoofd?'},
     Wo:{p:'Verdiepen',bank:'Kies één uitdaging die net buiten je bereik ligt en probeer hem.',actief:'Een zelfgekozen uitdaging net boven je huidige niveau.',q:'Waar verlegde je deze week een grens, en waar bewaakte je er een?'},
     Vr:{p:'Verankeren',bank:'Beweeg op je favoriete manier, gewoon omdat het kan.',actief:'Een training die je puur voor plezier doet.',q:'Welk advies geef je aan jezelf van zes maanden geleden?'}}}
];
const DAYS=['Ma','Wo','Vr'],DN={Ma:'Maandag',Wo:'Woensdag',Vr:'Vrijdag'},STEPS=['Doen','Voelen','Reflecteren'];
const STARTERS=['Ik merkte dat …','Wat me verraste …','Het moeilijkste was …','Volgende keer …'];
const MOODS={Onrustig:'Onrust is informatie. Vandaag luisteren we ernaar.',Moe:'Moe zijn is ook een signaal. Vandaag doe je wat past.',Leeg:'Leeg is een begin. Er is ruimte voor iets nieuws.',Gefocust:'Mooi. Neem die focus mee naar je sessie.',Nieuwsgierig:'Nieuwsgierigheid is de beste brandstof. Kom verder.'};
const LINES=['Je lichaam weet vaak eerder dan je hoofd <em>wat er speelt.</em>','Elke grens die je voelt, vertelt iets over <em>wie je bent.</em>','Dit is geen trainingsschema. Dit is een <em>koers naar jezelf.</em>'];
const TINT={Onrustig:'#7a4316',Moe:'#16285a',Leeg:'#1b2029',Gefocust:'#0c5552',Nieuwsgierig:'#2c5a94'};
