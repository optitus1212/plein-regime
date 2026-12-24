// [exercice, séries, reps min, reps max, repos s, palier kg]
const EX = (n,s,a,b,r=90,k=2.5)=>({n,s,a,b,r,k});
const PROG = {
full:{n:'Full body',d:'3 séances par semaine, salle',s:{
 'Séance A':[EX('Squat',4,5,8,150),EX('Développé couché',4,6,10,120),EX('Rowing barre',3,8,12),EX('Leg curl',3,10,15,75),EX('Élévations latérales',3,12,18,60,1),EX('Gainage (secondes)',3,30,60,60,0)],
 'Séance B':[EX('Soulevé de terre roumain',4,6,10,150),EX('Développé militaire',4,6,10,120),EX('Tirage vertical',3,8,12),EX('Fentes haltères',3,10,12,90,2),EX('Curl biceps',3,10,15,60,1),EX('Extension triceps poulie',3,10,15,60)],
 'Séance C':[EX('Presse à cuisses',4,8,12,120,5),EX('Développé incliné haltères',4,8,12,90,2),EX('Tirage horizontal',4,8,12),EX('Hip thrust',3,8,12,90,5),EX('Face pull',3,12,18,60),EX('Mollets',3,12,20,60,5)]}},
hb:{n:'Haut / bas',d:'4 séances par semaine, salle',s:{
 'Haut 1':[EX('Développé couché',4,5,8,150),EX('Rowing barre',4,6,10,120),EX('Développé militaire',3,8,12),EX('Tirage vertical',3,8,12),EX('Curl biceps',3,10,15,60,1),EX('Extension triceps poulie',3,10,15,60)],
 'Bas 1':[EX('Squat',4,5,8,180),EX('Soulevé de terre roumain',3,8,10,120),EX('Presse à cuisses',3,10,15,90,5),EX('Leg curl',3,10,15,75),EX('Mollets',4,12,20,60,5)],
 'Haut 2':[EX('Développé incliné haltères',4,8,12,90,2),EX('Tirage horizontal',4,8,12),EX('Dips',3,6,12),EX('Tractions',3,5,10,120),EX('Élévations latérales',4,12,18,60,1)],
 'Bas 2':[EX('Hip thrust',4,8,12,120,5),EX('Fentes haltères',3,10,12,90,2),EX('Leg extension',3,12,15,75),EX('Leg curl',3,10,15,75),EX('Gainage (secondes)',3,30,60,60,0)]}},
ppl:{n:'Push / pull / legs',d:'3 à 6 séances par semaine, salle',s:{
 'Push':[EX('Développé couché',4,5,8,150),EX('Développé militaire',3,6,10,120),EX('Développé incliné haltères',3,8,12,90,2),EX('Élévations latérales',4,12,18,60,1),EX('Extension triceps poulie',3,10,15,60)],
 'Pull':[EX('Tractions',4,5,10,120),EX('Rowing barre',4,6,10,120),EX('Tirage horizontal',3,10,12),EX('Face pull',3,12,18,60),EX('Curl biceps',4,8,12,60,1)],
 'Legs':[EX('Squat',4,5,8,180),EX('Soulevé de terre roumain',3,8,10,120),EX('Presse à cuisses',3,10,15,90,5),EX('Leg curl',3,10,15,75),EX('Mollets',4,12,20,60,5)]}},
maison:{n:'Maison sans matériel',d:'3 séances par semaine',s:{
 'Maison A':[EX('Pompes',4,8,20,75,0),EX('Squat au poids du corps',4,15,30,60,0),EX('Rowing sous une table solide',3,8,15,75,0),EX('Pont fessier',3,15,25,60,0),EX('Gainage (secondes)',3,30,60,45,0)],
 'Maison B':[EX('Pompes piquées',4,6,12,75,0),EX('Fentes alternées',4,16,30,60,0),EX('Superman',3,12,20,45,0),EX('Dips sur chaise stable',3,8,15,75,0),EX('Mountain climbers (secondes)',3,30,45,45,0)]}}};
