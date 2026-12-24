// Bibliothèque d'exercices, textes écrits pour cette appli.
// nom | muscle principal | secondaires | matériel | consigne ; consigne | palier kg
const MUS={pec:'Pectoraux',dos:'Dos',ep:'Épaules',bi:'Biceps',tri:'Triceps',abd:'Abdominaux',lom:'Lombaires',fes:'Fessiers',qua:'Quadriceps',isc:'Ischios',mol:'Mollets',trap:'Trapèzes',avb:'Avant-bras',add:'Adducteurs',coif:'Rotateurs d’épaule'};
const EQ={barre:'Barre',halt:'Haltères',mach:'Machine',poul:'Poulie',corps:'Poids du corps',kb:'Kettlebell',elas:'Élastique',trac:'Barre de traction ou dips'};
const EXO=Object.fromEntries(`
Développé couché|pec|tri ep|barre|Omoplates serrées et basses, pieds ancrés au sol;Descends la barre sur le bas des pectoraux;Pousse en gardant les poignets au-dessus des coudes|2.5
Développé couché haltères|pec|tri ep|halt|Coudes à 45 degrés du buste;Descends jusqu’à sentir l’étirement;Remonte sans cogner les haltères|2
Développé incliné haltères|pec|ep tri|halt|Banc à 30 degrés;Garde la poitrine sortie;Pousse vers le haut et légèrement vers l’intérieur|2
Développé incliné barre|pec|ep tri|barre|Banc à 30 degrés;Barre vers le haut de la poitrine;Contrôle la descente deux secondes|2.5
Développé machine convergente|pec|tri ep|mach|Règle le siège pour avoir les poignées à hauteur de poitrine;Pousse sans décoller les omoplates;Reviens lentement|5
Écarté poulie|pec|ep|poul|Un pas en avant, coudes à peine fléchis;Ramène les mains devant la poitrine;Serre une seconde|2.5
Écarté haltères|pec|ep|halt|Coudes fléchis et fixes;Ouvre jusqu’à l’étirement sans douleur;Referme comme pour enlacer|1
Pec deck|pec|ep|mach|Dos collé au dossier;Coudes à hauteur d’épaules;Contrôle l’ouverture|5
Pompes|pec|tri ep abd|corps|Corps gainé de la tête aux talons;Poitrine près du sol;Coudes à 45 degrés|0
Pompes surélevées|pec|tri ep|corps|Mains sur un banc ou une table stable;Corps bien aligné;Baisse le support pour durcir|0
Pompes serrées|tri|pec ep|corps|Mains sous la poitrine;Coudes le long du corps;Gaine les abdos|0
Pompes piquées|ep|tri|corps|Hanches hautes, corps en V;Descends la tête entre les mains;Pousse dans le sol|0
Dips|pec|tri ep|trac|Penche légèrement le buste;Descends jusqu’à 90 degrés aux coudes;Arrête si l’épaule tire|2.5
Dips sur chaise stable|tri|pec ep|corps|Chaise calée contre un mur;Mains au bord, fesses proches du support;Coudes vers l’arrière|0
Développé militaire|ep|tri trap|barre|Fessiers et abdos serrés;Barre qui monte près du visage;Passe la tête sous la barre en haut|2.5
Développé épaules haltères|ep|tri|halt|Dos calé, avant-bras verticaux;Descends à hauteur des oreilles;Pousse sans cambrer|2
Développé épaules machine|ep|tri|mach|Siège réglé pour partir à hauteur d’épaules;Garde le dos collé;Ne verrouille pas brutalement|5
Développé Arnold|ep|tri|halt|Départ paumes vers toi;Tourne les poignets en montant;Reviens en sens inverse, lentement|2
Élévations latérales|ep|trap|halt|Coudes légèrement fléchis;Monte à hauteur d’épaules;Redescends sur deux secondes|1
Élévations latérales poulie|ep|trap|poul|Poulie basse, câble derrière ou devant toi;Monte le coude, pas la main;Garde le buste immobile|1.25
Oiseau haltères|ep|dos trap|halt|Buste penché, dos plat;Ouvre les bras vers les côtés;Pense à écarter, pas à tirer|1
Face pull|ep|trap dos|poul|Corde à hauteur du visage;Tire vers les oreilles, coudes hauts;Tourne les pouces vers l’arrière|2.5
Tractions|dos|bi avb|trac|Départ bras tendus, épaules basses;Amène la poitrine vers la barre;Descends complètement|2.5
Tractions assistées|dos|bi|mach|Choisis une aide qui permet 8 répétitions propres;Tire les coudes vers les hanches;Moins d’assistance chaque semaine|5
Tractions supination|dos|bi|trac|Paumes vers toi, mains largeur d’épaules;Garde la poitrine sortie;Descente contrôlée|2.5
Tirage vertical|dos|bi|poul|Prise un peu plus large que les épaules;Tire la barre vers le haut de la poitrine;Ne te balance pas|2.5
Tirage vertical prise serrée|dos|bi|poul|Poignée neutre;Coudes le long du corps;Étire bien en haut|2.5
Tirage horizontal|dos|bi trap|poul|Dos droit, genoux souples;Ramène la poignée au nombril;Serre les omoplates une seconde|2.5
Rowing barre|dos|bi lom trap|barre|Buste penché, dos plat;Tire vers le nombril;Garde les genoux fléchis et les abdos serrés|2.5
Rowing haltère|dos|bi|halt|Une main et un genou sur le banc;Tire le coude vers la hanche;Ne tourne pas le buste|2
Rowing machine|dos|bi trap|mach|Poitrine contre l’appui;Tire avec les coudes;Laisse les omoplates s’ouvrir au retour|5
Rowing sous une table solide|dos|bi|corps|Vérifie que la table ne bascule pas;Corps gainé, talons au sol;Tire la poitrine vers le bord|0
Pull-over poulie|dos|tri|poul|Bras presque tendus;Ramène la barre aux cuisses;Garde le buste légèrement penché|2.5
Shrugs haltères|trap|avb|halt|Monte les épaules vers les oreilles;Tiens une seconde;Ne fais pas rouler les épaules|2
Curl biceps|bi|avb|halt|Coudes fixes près du corps;Monte sans élan;Descends sur deux secondes|1
Curl barre|bi|avb|barre|Mains largeur d’épaules;Buste immobile;Étire complètement en bas|2.5
Curl incliné|bi|avb|halt|Banc à 45 à 60 degrés;Laisse les bras pendre derrière le corps;Monte sans avancer les coudes|1
Curl marteau|bi|avb|halt|Paumes face à face;Poignets droits;Alterne ou fais les deux bras ensemble|1
Curl poulie|bi|avb|poul|Poulie basse, coudes fixes;Contracte en haut;Garde la tension en bas|2.5
Extension triceps poulie|tri||poul|Coudes collés au buste;Tends complètement;Remonte jusqu’à 90 degrés|2.5
Extension triceps au-dessus de la tête|tri||poul|Dos à la poulie, corde derrière la tête;Coudes vers l’avant;Étire avant chaque poussée|2.5
Barre au front|tri||barre|Descends vers le front ou juste derrière;Coudes fixes;Demande une aide si la charge est lourde|2.5
Kickback haltère|tri||halt|Buste penché, bras le long du corps;Tends l’avant-bras;Tiens une seconde|1
Squat|qua|fes isc lom|barre|Pieds largeur d’épaules, pointes un peu ouvertes;Descends hanches et genoux ensemble;Garde les talons au sol et le dos droit|2.5
Squat avant|qua|fes abd|barre|Coudes hauts, barre sur les épaules;Buste vertical;Descends sans perdre le gainage|2.5
Squat gobelet|qua|fes abd|halt|Haltère contre la poitrine;Coudes entre les genoux en bas;Pousse le sol|2
Squat bulgare|qua|fes isc|halt|Pied arrière sur un banc;Descends à la verticale;Penche le buste pour cibler les fessiers|2
Squat au poids du corps|qua|fes|corps|Descends à une hauteur confortable;Genoux dans l’axe des pieds;Ralentis la descente pour durcir|0
Hack squat|qua|fes|mach|Dos plaqué;Descends au moins à 90 degrés;Ne verrouille pas les genoux|5
Presse à cuisses|qua|fes isc|mach|Pieds au milieu du plateau;Descends sans décoller le bassin;Pousse avec tout le pied|5
Leg extension|qua||mach|Genoux alignés avec l’axe;Tends et tiens une seconde;Retour lent|2.5
Fentes haltères|qua|fes isc|halt|Grand pas, buste droit;Genou arrière près du sol;Pousse sur le talon avant|2
Fentes marchées|fes|qua isc|halt|Pas réguliers;Garde le bassin stable;Compte les pas de chaque jambe|2
Fentes alternées|qua|fes|corps|Pas en arrière si les genoux sont sensibles;Buste droit;Contrôle l’équilibre|0
Montées sur banc|fes|qua|halt|Pied entier sur le banc;Monte sans pousser avec la jambe au sol;Descends lentement|2
Soulevé de terre|isc|fes lom dos trap|barre|Barre contre les tibias, dos plat;Pousse le sol puis tends les hanches;Repose sans arrondir le dos|5
Soulevé de terre roumain|isc|fes lom|barre|Genoux à peine fléchis;Recule les hanches, barre près des jambes;Arrête quand le dos veut s’arrondir|2.5
Soulevé roumain haltères|isc|fes lom|halt|Haltères près des cuisses;Recule les hanches;Étire les ischios sans arrondir|2
Soulevé sumo|fes|qua add isc|barre|Pieds larges, genoux ouverts;Buste plus droit;Pousse les genoux vers l’extérieur|5
Leg curl|isc|mol|mach|Genoux alignés avec l’axe;Plie sans décoller les hanches;Retour sur trois secondes|2.5
Leg curl assis|isc|mol|mach|Cuisses bien calées;Descends les talons sous le siège;Garde le dos collé|2.5
Nordic curl|isc|fes|corps|Chevilles bloquées;Descends le plus lentement possible;Rattrape-toi avec les mains|0
Hip thrust|fes|isc|barre|Haut du dos sur le banc;Tibias verticaux en haut;Serre les fessiers, menton rentré|5
Hip thrust machine|fes|isc|mach|Sangle bien serrée;Tends les hanches complètement;Tiens une seconde|5
Pont fessier|fes|isc|corps|Talons proches des fesses;Monte le bassin;Passe sur une jambe pour durcir|0
Abduction machine|fes||mach|Buste légèrement penché;Ouvre et tiens;Reviens sans claquer la charge|5
Adduction machine|add||mach|Amplitude confortable;Serre une seconde;Retour lent|5
Kickback poulie|fes|isc|poul|Buste penché, abdos serrés;Pousse le talon vers l’arrière;Sans cambrer|1.25
Mollets|mol||mach|Étire en bas une seconde;Monte sur la pointe;Tiens en haut|5
Mollets assis|mol||mach|Genoux à 90 degrés;Amplitude complète;Rythme lent|2.5
Mollets une jambe|mol||corps|Avant du pied sur une marche;Descends le talon sous la marche;Appuie-toi au mur|0
Kettlebell swing|fes|isc lom ep|kb|Mouvement de hanches, pas de squat;Bras détendus;Expire en haut|4
Turkish get-up|abd|ep fes|kb|Bras tendu, regard sur la charge;Une étape à la fois;Commence sans poids|2
Thruster haltères|qua|ep fes tri|halt|Squat puis poussée dans le même élan;Haltères aux épaules;Respire en haut|2
Marche du fermier|avb|trap abd|halt|Épaules basses, buste droit;Petits pas rapides;Note les secondes comme répétitions|2
Gainage (secondes)|abd|lom|corps|Coudes sous les épaules;Fessiers serrés;Arrête dès que le dos se creuse|0
Gainage latéral (secondes)|abd|fes|corps|Coude sous l’épaule;Hanches hautes;Note le temps par côté|0
Crunch poulie|abd||poul|À genoux, corde près de la tête;Enroule le buste;Les hanches ne bougent pas|2.5
Crunch|abd||corps|Bas du dos au sol;Enroule les épaules;Expire en montant|0
Relevé de jambes suspendu|abd|avb|trac|Sans balancement;Monte le bassin en fin de mouvement;Genoux fléchis pour commencer|0
Roulette abdominale|abd|dos|corps|Départ à genoux;Dos légèrement rond, jamais creusé;Avance peu au début|0
Dead bug|abd||corps|Bas du dos plaqué;Bras et jambe opposés;Expire en tendant|0
Mountain climbers (secondes)|abd|ep qua|corps|Mains sous les épaules;Hanches basses;Rythme régulier|0
Superman|lom|fes|corps|Allongé sur le ventre;Monte bras et jambes sans forcer la nuque;Tiens deux secondes|0
Extension lombaire|lom|fes isc|mach|Appui sous les hanches;Remonte dans l’alignement, pas plus haut;Dos neutre|2.5
Good morning|isc|lom fes|barre|Commence très léger;Recule les hanches;Dos plat|2.5
Curl poignet|avb||halt|Avant-bras sur la cuisse;Amplitude complète;Charge légère|1
Burpees|qua|pec abd|corps|Pose les mains, recule les pieds;Garde le bassin stable;Saute ou monte simplement|0
Jumping jacks (secondes)|mol|ep|corps|Atterris souple;Bras complets;Bon échauffement|0
Rowing élastique|dos|bi|elas|Élastique fixé solidement;Tire vers les côtes;Retour freiné|0
Squat élastique|qua|fes|elas|Élastique sous les pieds et sur les épaules;Descends lentement;Pousse le sol|0
Développé élastique|pec|tri ep|elas|Élastique dans le dos;Pousse droit devant;Retour freiné|0
Élévations latérales élastique|ep||elas|Élastique sous un pied;Monte à hauteur d’épaule;Descends lentement|0
Vélo ou rameur (minutes)|qua|dos|mach|Note les minutes comme répétitions;Allure où tu peux encore parler;Monte l’intensité à la fin|0
Rotation externe à la poulie|coif|ep|poul|Coude collé au corps, plié à 90 degrés;Ouvre l’avant-bras vers l’extérieur;Reviens en trois secondes|1.25
Rotation externe couché|coif|ep|halt|Allongé sur le côté, coude sur les côtes;Monte l’avant-bras sans décoller le coude;Très léger, 15 à 25 répétitions|0.5
Extension lombaire inversée|lom|fes isc|corps|Ventre sur un banc haut, hanches au bord;Monte les jambes jusqu’à l’horizontale;Descends sans balancer|0
Sissy squat|qua||corps|Tiens un montant d’une main;Avance les genoux en gardant hanches et buste alignés;Petite amplitude au début|0
Mollets buste penché|mol|isc|corps|Avant des pieds sur une marche, buste à l’horizontale;Étire deux secondes en bas;Monte le plus haut possible|0
Curl inversé|avb|bi|barre|Paumes vers le bas, coudes fixes;Monte sans casser les poignets;Un tiers plus léger que le curl normal|1.25
Curl au pupitre|bi|avb|barre|Aisselles calées en haut du pupitre;Garde les coudes un peu pliés en bas;Descente freinée|1.25
Curl concentré|bi|avb|halt|Coude contre l’intérieur de la cuisse;Monte vers l’épaule opposée;Serre une seconde|1
Curl poulie haute|bi|avb|poul|Bras en croix, paumes vers le haut;Ramène les mains vers les tempes;Les coudes restent à hauteur d’épaules|1.25
Tirage menton|ep|trap bi|barre|Prise plus large que les épaules;Monte les coudes, pas les mains;Arrête à hauteur de poitrine|2.5
Élévations frontales|ep|pec|halt|Bras presque tendus;Monte à hauteur des yeux;Ne balance pas le buste|1
Crunch inversé|abd||corps|Allongé, genoux pliés;Enroule le bassin vers les côtes;Redescends vertèbre après vertèbre|0
Crunch oblique|abd||corps|Une épaule vers le genou opposé;Souffle en montant;Le bas du dos reste au sol|0
Rotation du buste à la poulie|abd|lom|poul|Câble à hauteur de poitrine, bras presque tendus;Tourne les côtes, le bassin reste de face;Charge légère, geste lent|1.25
Relevé de jambes oblique|abd|avb|trac|Suspendu, genoux pliés;Monte le bassin vers une épaule;Alterne les côtés sans balancer|0
Fentes glissées|fes|qua isc|corps|Pied arrière sur une serviette ou un patin;Glisse loin derrière, buste gainé;Remonte avec la jambe avant|0
Écarté poulie basse|pec|ep|poul|Poulies en bas, paumes vers l’avant;Monte les mains jusqu’au menton;Croise légèrement et serre|1.25
Extension des poignets|avb||halt|Avant-bras sur les cuisses, paumes vers le sol;Monte le dos des mains;Léger, 15 à 20 répétitions|0.5
Soulevé jambes tendues|isc|lom fes|barre|Genoux presque tendus, dos plat;Descends tant que le dos reste droit;Commence très léger|2.5
Leg curl debout|isc|mol|poul|Sangle à la cheville, une jambe à la fois;Talon vers la fesse sans bouger la cuisse;Retour en trois secondes|1.25
Flexion latérale haltère|lom|abd|halt|Un seul haltère, l’autre main à la taille;Penche-toi du côté de la charge, puis redresse;Jamais lourd, sans torsion|1
Suspension à la barre (secondes)|avb|dos lom|trac|Bras tendus, pieds légèrement appuyés si besoin;Relâche le bas du dos et respire;30 secondes suffisent|0
Chat et vache|lom|abd|corps|À quatre pattes, mains sous les épaules;Souffle en arrondissant le dos, inspire en l’ouvrant;Lentement, sans forcer la cambrure|0
Bird dog|fes|lom abd ep|corps|À quatre pattes, ventre légèrement rentré;Allonge un bras et la jambe opposée;Garde le bassin immobile, puis change de côté|0
Posture de l’enfant (secondes)|lom|dos|corps|Genoux écartés, laisse la place au ventre;Recule les fesses vers les talons;Respire dans le bas du dos|0
Coquille|fes|add|corps|Allongé sur le côté, genoux pliés, pieds joints;Ouvre le genou du dessus sans basculer le bassin;Redescends en deux secondes|0
Élévation de jambe sur le côté|fes||corps|Allongé sur le côté, jambe du dessous pliée;Monte la jambe tendue, pointe vers l’avant;Pas plus haut que la hanche ne le permet|0
Pompes contre un mur|pec|tri ep|corps|Mains au mur, un peu plus larges que les épaules;Corps droit des talons à la tête;Souffle en repoussant le mur|0
Assis debout sur une chaise|qua|fes|corps|Chaise calée contre un mur;Penche le buste et pousse dans les talons;Souffle en te levant, assieds-toi en trois secondes|0
Squat avec appui|qua|fes add|corps|Tiens une rampe, un plan de travail ou un dossier stable;Pieds un peu plus larges que le bassin;Descends sans douleur, souffle en remontant|0
Respiration et périnée (secondes)|abd|lom|corps|Assis droit, mains sur le ventre;Inspire, le ventre et le périnée se relâchent;Souffle, remonte doucement le périnée, sans bloquer l’air|0
Bascule du bassin debout|abd|lom fes|corps|Genoux souples, mains sur les hanches;Souffle et rentre doucement le bassin;Reviens sans creuser le dos|0
Glissé de talon|abd|qua|corps|Sur le dos, genoux pliés;Souffle en faisant glisser un talon au sol;Le bas du dos ne bouge pas, change de jambe|0
`.trim().split('\n').map(l=>{const [n,m,s,q,c,k]=l.split('|');return[n,{n,m,s:s.split(' ').filter(Boolean),q,c:c.split(';'),k:+k}]}));
// remplaçants : même muscle principal, matériel disponible
const DOUX=new Set(Object.keys(EXO).slice(-11));
const altEx=(n,eq)=>Object.values(EXO).filter(e=>e.n!==n&&(!DOUX.has(e.n)||DOUX.has(n)||S?.profile?.mam)&&e.m===EXO[n]?.m&&(!eq||eq.includes(e.q)||e.q==='corps'));
// générateur de programme : jours, matériel, objectif, muscle prioritaire
const PAT={
 squat:['Squat','Squat gobelet','Squat au poids du corps','Presse à cuisses','Hack squat','Squat avant','Squat élastique'],
 hinge:['Soulevé de terre roumain','Soulevé roumain haltères','Kettlebell swing','Pont fessier','Good morning'],
 push:['Développé couché','Développé couché haltères','Développé machine convergente','Pompes','Développé élastique'],
 incl:['Développé incliné haltères','Développé incliné barre','Pompes surélevées','Écarté poulie'],
 row:['Rowing barre','Rowing haltère','Tirage horizontal','Rowing machine','Rowing élastique','Rowing sous une table solide'],
 vert:['Tirage vertical','Tractions','Tractions supination','Tractions assistées','Pull-over poulie','Superman'],
 over:['Développé militaire','Développé épaules haltères','Développé épaules machine','Pompes piquées'],
 lat:['Élévations latérales','Élévations latérales poulie','Élévations latérales élastique','Pompes piquées'],
 uni:['Fentes haltères','Squat bulgare','Montées sur banc','Fentes alternées'],
 ham:['Leg curl','Leg curl assis','Nordic curl','Soulevé roumain haltères'],
 quad:['Leg extension','Presse à cuisses','Squat bulgare','Fentes alternées'],
 glut:['Hip thrust','Hip thrust machine','Montées sur banc','Pont fessier'],
 bi:['Curl biceps','Curl barre','Curl poulie','Curl marteau','Tractions supination'],
 tri:['Extension triceps poulie','Barre au front','Kickback haltère','Pompes serrées','Dips sur chaise stable'],
 rear:['Face pull','Oiseau haltères','Superman'],
 calf:['Mollets','Mollets assis','Mollets une jambe'],
 core:['Gainage (secondes)','Crunch poulie','Dead bug','Relevé de jambes suspendu'],
 chest:['Écarté poulie','Pec deck','Écarté haltères','Pompes surélevées']};
const SPLIT={2:[['Corps entier A','squat push row ham lat core'],['Corps entier B','hinge over vert uni bi tri']],
 3:[['Corps entier A','squat push row ham lat core'],['Corps entier B','hinge over vert uni bi tri'],['Corps entier C','glut incl row quad rear calf']],
 4:[['Haut A','push row over vert bi tri'],['Bas A','squat ham glut calf core'],['Haut B','incl vert lat row tri bi'],['Bas B','hinge uni quad calf core']],
 5:[['Push','push over incl lat tri'],['Pull','vert row rear bi core'],['Jambes','squat hinge quad calf'],['Haut','incl row lat vert bi tri'],['Bas','glut uni ham calf core']],
 6:[['Push A','push over incl lat tri'],['Pull A','vert row rear bi'],['Jambes A','squat ham quad calf core'],['Push B','incl over chest lat tri'],['Pull B','row vert rear bi'],['Jambes B','hinge glut uni calf core']]};
function buildProg(days,eq,goal,focus){
 const big=new Set(['squat','hinge','push','row','over','vert','incl','glut']),rep={force:[4,6,180],muscle:[8,12,105],forme:[10,15,75]}[goal],used={};
 const FP={pec:'chest',dos:'row',ep:'lat',bi:'bi',tri:'tri',fes:'glut',qua:'quad',isc:'ham',mol:'calf',abd:'core'}[focus];
 return SPLIT[clamp(days,2,6)].map(([n,p])=>{let l=p.split(' ');const mine=new Set,ex=[];
  const upper=/Push|Pull|Haut/.test(n),low=/Bas|Jambes/.test(n),fl=['fes','qua','isc','mol','abd'].includes(focus);
  if(FP&&(!l.includes(FP))&&(fl?!upper:!low))l=[...l,FP];
  l.forEach((k,i)=>{const c=PAT[k].filter(x=>{const q=EXO[x].q;return(q==='corps'||eq.includes(q))&&!mine.has(x)});if(!c.length)return;
   c.sort((a,b)=>(used[a]||0)-(used[b]||0)||((EXO[a].q==='corps')-(EXO[b].q==='corps')));const x=c[0],e=EXO[x];mine.add(x);used[x]=(used[x]||0)+1;
   const main=big.has(k)&&i<3,sec=/secondes/.test(x),bw=e.q==='corps'&&!e.k;
   const [a,b,r]=sec?[30,60,60]:bw?[8,20,75]:main?rep:[Math.max(8,rep[0]),Math.max(12,rep[1]+2),Math.min(90,rep[2])];
   ex.push({n:x,s:(main?4:3)+(FP===k&&!main?1:0),a,b,r,k:e.k})});
  return{n,ex}})}
