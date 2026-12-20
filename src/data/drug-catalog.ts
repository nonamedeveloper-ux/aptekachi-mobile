// Dori nomlari katalogi — "Dori nomi" maydonidagi avtomatik taklif uchun. Ilova ichida turadi:
// internetsiz ishlaydi va hech qanday ma'lumot tashqariga yuborilmaydi.
//
// Har qator: Savdo nomi | Xalqaro nomi (INN) | shakl | dozalar (vergul bilan) | turkum
//   shakl:   tab caps syrup susp inj drops eye nasal cream oint gel supp spray powder inhal loz sol
//   turkum:  p — og'riq/yallig'lanish, a — antibiotik, v — vitamin/mineral, o — boshqa
// Faqat nom, INN, shakl va standart dozalar kiritiladi (faktlar). Ko'rsatma, doza tavsiyasi va retsept
// talabi bu yerda YO'Q — ular shifokor va yo'riqnomadan olinadi.
// Yangi dori qo'shish: shu formatda qator qo'shing; scripts/drug-search.test.mjs formatni tekshiradi.

export type DrugForm =
  | 'tab' | 'caps' | 'syrup' | 'susp' | 'inj' | 'drops' | 'eye' | 'nasal' | 'cream' | 'oint'
  | 'gel' | 'supp' | 'spray' | 'powder' | 'inhal' | 'loz' | 'sol';

export type DrugCategory = 'p' | 'a' | 'v' | 'o';

export type CatalogDrug = {
  name: string;
  inn: string;
  form: DrugForm;
  strengths: string[];
  category: DrugCategory;
};

const RAW = `
Paracetamol|Paracetamol|tab|200 mg,500 mg|p
Paracetamol|Paracetamol|syrup|120 mg/5 ml|p
Paracetamol|Paracetamol|supp|80 mg,150 mg|p
Panadol|Paracetamol|tab|500 mg|p
Panadol Bolalar uchun|Paracetamol|susp|120 mg/5 ml|p
Efferalgan|Paracetamol|tab|500 mg|p
Efferalgan|Paracetamol|syrup|30 mg/ml|p
Cefekon D|Paracetamol|supp|50 mg,100 mg,250 mg|p
Ibuprofen|Ibuprofen|tab|200 mg,400 mg|p
Ibuprofen|Ibuprofen|susp|100 mg/5 ml|p
Nurofen|Ibuprofen|tab|200 mg,400 mg|p
Nurofen Bolalar uchun|Ibuprofen|susp|100 mg/5 ml|p
Ibuklin|Ibuprofen + Paracetamol|tab|400 mg + 325 mg|p
Analgin|Metamizole sodium|tab|500 mg|p
Analgin|Metamizole sodium|inj|500 mg/ml|p
Baralgin M|Metamizole sodium|tab|500 mg|p
Spazmalgon|Metamizole sodium + Pitofenone + Fenpiverinium|tab||p
Pentalgin|Paracetamol + Naproxen + Caffeine + Drotaverine + Pheniramine|tab||p
Citramon P|Acetylsalicylic acid + Paracetamol + Caffeine|tab|240 mg + 180 mg + 30 mg|p
Aspirin|Acetylsalicylic acid|tab|500 mg|p
Diclofenac|Diclofenac|tab|25 mg,50 mg|p
Diclofenac|Diclofenac|inj|75 mg/3 ml|p
Diclofenac|Diclofenac|gel|1%,5%|p
Diclofenac|Diclofenac|supp|50 mg,100 mg|p
Voltaren|Diclofenac|tab|50 mg|p
Voltaren Emulgel|Diclofenac|gel|1%,2%|p
Ortofen|Diclofenac|tab|25 mg|p
Ketorol|Ketorolac|tab|10 mg|p
Ketorol|Ketorolac|inj|30 mg/ml|p
Ketanov|Ketorolac|tab|10 mg|p
Nimesil|Nimesulide|powder|100 mg|p
Nise|Nimesulide|tab|100 mg|p
Meloxicam|Meloxicam|tab|7.5 mg,15 mg|p
Movalis|Meloxicam|tab|7.5 mg,15 mg|p
Movalis|Meloxicam|inj|15 mg/1.5 ml|p
Naproxen|Naproxen|tab|250 mg,500 mg|p
Ketonal|Ketoprofen|caps|50 mg|p
Ketonal|Ketoprofen|inj|100 mg/2 ml|p
Ketonal|Ketoprofen|cream|5%|p
Dexalgin|Dexketoprofen|tab|25 mg|p
Dexalgin|Dexketoprofen|inj|50 mg/2 ml|p
Celebrex|Celecoxib|caps|100 mg,200 mg|p
Tramadol|Tramadol|caps|50 mg|p
Tramadol|Tramadol|inj|50 mg/ml|p
No-Shpa|Drotaverine|tab|40 mg,80 mg|p
No-Shpa|Drotaverine|inj|20 mg/ml|p
Drotaverin|Drotaverine|tab|40 mg|p
Buscopan|Hyoscine butylbromide|tab|10 mg|p
Papaverin|Papaverine|tab|40 mg|p
Papaverin|Papaverine|inj|20 mg/ml|p
Amoxicillin|Amoxicillin|caps|250 mg,500 mg|a
Amoxicillin|Amoxicillin|susp|125 mg/5 ml,250 mg/5 ml|a
Flemoxin Solutab|Amoxicillin|tab|125 mg,250 mg,500 mg,1000 mg|a
Amoxiclav|Amoxicillin + Clavulanic acid|tab|250/125 mg,500/125 mg,875/125 mg|a
Amoxiclav|Amoxicillin + Clavulanic acid|susp|125/31.25 mg/5 ml,250/62.5 mg/5 ml|a
Augmentin|Amoxicillin + Clavulanic acid|tab|500/125 mg,875/125 mg|a
Flemoklav Solutab|Amoxicillin + Clavulanic acid|tab|125/31.25 mg,250/62.5 mg,500/125 mg,875/125 mg|a
Ampicillin|Ampicillin|tab|250 mg|a
Azithromycin|Azithromycin|tab|250 mg,500 mg|a
Azithromycin|Azithromycin|caps|250 mg|a
Sumamed|Azithromycin|tab|125 mg,500 mg|a
Sumamed|Azithromycin|caps|250 mg|a
Sumamed|Azithromycin|susp|100 mg/5 ml,200 mg/5 ml|a
Clarithromycin|Clarithromycin|tab|250 mg,500 mg|a
Klacid|Clarithromycin|tab|250 mg,500 mg|a
Ceftriaxone|Ceftriaxone|inj|0.5 g,1 g,2 g|a
Cefazolin|Cefazolin|inj|0.5 g,1 g|a
Cefotaxime|Cefotaxime|inj|0.5 g,1 g|a
Cefepime|Cefepime|inj|1 g|a
Cefuroxime|Cefuroxime|tab|250 mg,500 mg|a
Cefuroxime|Cefuroxime|inj|750 mg,1.5 g|a
Zinnat|Cefuroxime|tab|125 mg,250 mg,500 mg|a
Cefixime|Cefixime|caps|400 mg|a
Suprax|Cefixime|caps|400 mg|a
Suprax|Cefixime|susp|100 mg/5 ml|a
Pancef|Cefixime|tab|400 mg|a
Ciprofloxacin|Ciprofloxacin|tab|250 mg,500 mg|a
Ciprofloxacin|Ciprofloxacin|eye|0.3%|a
Tsiprolet|Ciprofloxacin|tab|250 mg,500 mg|a
Levofloxacin|Levofloxacin|tab|250 mg,500 mg|a
Levofloxacin|Levofloxacin|inj|5 mg/ml|a
Tavanic|Levofloxacin|tab|500 mg|a
Ofloxacin|Ofloxacin|tab|200 mg,400 mg|a
Doxycycline|Doxycycline|caps|100 mg|a
Unidox Solutab|Doxycycline|tab|100 mg|a
Metronidazole|Metronidazole|tab|250 mg,500 mg|a
Metronidazole|Metronidazole|inj|5 mg/ml|a
Trichopol|Metronidazole|tab|250 mg|a
Tinidazole|Tinidazole|tab|500 mg|a
Furadonin|Nitrofurantoin|tab|50 mg,100 mg|a
Furazolidone|Furazolidone|tab|50 mg|a
Furamag|Furazidin|caps|25 mg,50 mg|a
Nifuroxazide|Nifuroxazide|caps|200 mg|a
Enterofuril|Nifuroxazide|caps|100 mg,200 mg|a
Enterofuril|Nifuroxazide|susp|200 mg/5 ml|a
Biseptol|Sulfamethoxazole + Trimethoprim|tab|120 mg,480 mg|a
Gentamicin|Gentamicin|inj|40 mg/ml|a
Amikacin|Amikacin|inj|500 mg|a
Lincomycin|Lincomycin|caps|250 mg|a
Lincomycin|Lincomycin|inj|300 mg/ml|a
Clindamycin|Clindamycin|caps|150 mg,300 mg|a
Dalacin|Clindamycin|caps|150 mg,300 mg|a
Monural|Fosfomycin|powder|3 g|a
Fluconazole|Fluconazole|caps|50 mg,150 mg|o
Diflucan|Fluconazole|caps|50 mg,150 mg|o
Flucostat|Fluconazole|caps|50 mg,150 mg|o
Nystatin|Nystatin|tab|500 000 TB|o
Terbinafine|Terbinafine|tab|250 mg|o
Terbinafine|Terbinafine|cream|1%|o
Lamisil|Terbinafine|cream|1%|o
Clotrimazole|Clotrimazole|cream|1%|o
Exoderil|Naftifine|cream|1%|o
Pimafucin|Natamycin|cream|2%|o
Acyclovir|Aciclovir|tab|200 mg,400 mg|o
Acyclovir|Aciclovir|cream|5%|o
Zovirax|Aciclovir|cream|5%|o
Valtrex|Valaciclovir|tab|500 mg|o
Tamiflu|Oseltamivir|caps|75 mg|o
Rimantadine|Rimantadine|tab|50 mg|o
Arbidol|Umifenovir|caps|100 mg|o
Arbidol|Umifenovir|tab|50 mg|o
Ingavirin|Imidazolyl ethanamide pentandioic acid|caps|90 mg|o
Kagocel|Kagocel|tab|12 mg|o
Aquadetrim|Colecalciferol|drops|15 000 IU/ml|v
Vigantol|Colecalciferol|drops|20 000 IU/ml|v
Vitamin D3|Colecalciferol|caps|1000 IU,2000 IU|v
Askorbin kislotasi|Ascorbic acid|tab|50 mg,500 mg|v
Magne B6|Magnesium lactate + Pyridoxine|tab|470 mg + 5 mg|v
Magne B6 Forte|Magnesium citrate + Pyridoxine|tab|618.43 mg + 10 mg|v
Milgamma|Thiamine + Pyridoxine + Cyanocobalamin + Lidocaine|inj|2 ml|v
Milgamma Kompositum|Benfotiamine + Pyridoxine|tab|100 mg + 100 mg|v
Kombilipen|Thiamine + Pyridoxine + Cyanocobalamin + Lidocaine|inj|2 ml|v
Neuromultivit|Thiamine + Pyridoxine + Cyanocobalamin|tab|100 mg + 200 mg + 0.2 mg|v
Folat kislotasi|Folic acid|tab|1 mg,5 mg|v
Sianokobalamin (B12)|Cyanocobalamin|inj|500 mcg/ml|v
Tiamin (B1)|Thiamine|inj|50 mg/ml|v
Piridoksin (B6)|Pyridoxine|inj|50 mg/ml|v
Ferrum Lek|Iron(III) hydroxide polymaltose|tab|100 mg|v
Ferrum Lek|Iron(III) hydroxide polymaltose|syrup|50 mg/5 ml|v
Maltofer|Iron(III) hydroxide polymaltose|tab|100 mg|v
Maltofer|Iron(III) hydroxide polymaltose|drops|50 mg/ml|v
Sorbifer Durules|Ferrous sulfate + Ascorbic acid|tab|320 mg + 60 mg|v
Aevit|Retinol + Tocopherol|caps||v
Kalsiy-D3 Nikomed|Calcium carbonate + Colecalciferol|tab|500 mg + 200 IU|v
Kalsiy-D3 Nikomed Forte|Calcium carbonate + Colecalciferol|tab|500 mg + 400 IU|v
Complivit|Multivitamins + minerals|tab||v
Supradyn|Multivitamins + minerals|tab||v
Centrum|Multivitamins + minerals|tab||v
Vitrum|Multivitamins + minerals|tab||v
Elevit Pronatal|Multivitamins + minerals|tab||v
Omega-3|Omega-3 fatty acids|caps|1000 mg|v
Panangin|Potassium aspartate + Magnesium aspartate|tab|158 mg + 140 mg|v
Asparkam|Potassium aspartate + Magnesium aspartate|tab|175 mg + 175 mg|v
Amlodipine|Amlodipine|tab|5 mg,10 mg|o
Norvasc|Amlodipine|tab|5 mg,10 mg|o
Enalapril|Enalapril|tab|5 mg,10 mg,20 mg|o
Enap|Enalapril|tab|5 mg,10 mg,20 mg|o
Lisinopril|Lisinopril|tab|5 mg,10 mg,20 mg|o
Diroton|Lisinopril|tab|5 mg,10 mg,20 mg|o
Captopril|Captopril|tab|25 mg,50 mg|o
Kapoten|Captopril|tab|25 mg,50 mg|o
Prestarium A|Perindopril|tab|5 mg,10 mg|o
Noliprel A|Perindopril + Indapamide|tab|2.5 mg + 0.625 mg|o
Noliprel A Forte|Perindopril + Indapamide|tab|5 mg + 1.25 mg|o
Losartan|Losartan|tab|25 mg,50 mg,100 mg|o
Lozap|Losartan|tab|12.5 mg,50 mg,100 mg|o
Valsartan|Valsartan|tab|80 mg,160 mg|o
Bisoprolol|Bisoprolol|tab|2.5 mg,5 mg,10 mg|o
Concor|Bisoprolol|tab|5 mg,10 mg|o
Concor Kor|Bisoprolol|tab|2.5 mg|o
Egilok|Metoprolol|tab|25 mg,50 mg,100 mg|o
Betaloc ZOK|Metoprolol|tab|25 mg,50 mg,100 mg|o
Nebivolol|Nebivolol|tab|5 mg|o
Nebilet|Nebivolol|tab|5 mg|o
Indapamide|Indapamide|tab|2.5 mg|o
Arifon Retard|Indapamide|tab|1.5 mg|o
Hydrochlorothiazide|Hydrochlorothiazide|tab|25 mg|o
Furosemide|Furosemide|tab|40 mg|o
Furosemide|Furosemide|inj|10 mg/ml|o
Diuver|Torasemide|tab|5 mg,10 mg|o
Veroshpiron|Spironolactone|tab|25 mg|o
Veroshpiron|Spironolactone|caps|50 mg,100 mg|o
Nifedipine|Nifedipine|tab|10 mg|o
Corinfar|Nifedipine|tab|10 mg|o
Physiotens|Moxonidine|tab|0.2 mg,0.4 mg|o
Atorvastatin|Atorvastatin|tab|10 mg,20 mg,40 mg,80 mg|o
Atoris|Atorvastatin|tab|10 mg,20 mg,30 mg,40 mg|o
Rosuvastatin|Rosuvastatin|tab|5 mg,10 mg,20 mg,40 mg|o
Crestor|Rosuvastatin|tab|5 mg,10 mg,20 mg,40 mg|o
Simvastatin|Simvastatin|tab|10 mg,20 mg,40 mg|o
Aspirin Cardio|Acetylsalicylic acid|tab|100 mg,300 mg|o
Cardiomagnyl|Acetylsalicylic acid + Magnesium hydroxide|tab|75 mg + 15.2 mg,150 mg + 30.39 mg|o
Clopidogrel|Clopidogrel|tab|75 mg|o
Plavix|Clopidogrel|tab|75 mg|o
Warfarin|Warfarin|tab|2.5 mg|o
Xarelto|Rivaroxaban|tab|10 mg,15 mg,20 mg|o
Eliquis|Apixaban|tab|2.5 mg,5 mg|o
Digoxin|Digoxin|tab|0.25 mg|o
Nitroglycerin|Nitroglycerin|tab|0.5 mg|o
Validol|Menthyl isovalerate|tab|60 mg|o
Corvalol|Phenobarbital + Ethyl bromisovalerate + Peppermint oil|drops||o
Valocordin|Phenobarbital + Ethyl bromisovalerate + Peppermint oil|drops||o
Preductal MR|Trimetazidine|tab|35 mg|o
Mildronate|Meldonium|caps|250 mg,500 mg|o
Mildronate|Meldonium|inj|100 mg/ml|o
Detralex|Diosmin + Hesperidin|tab|500 mg,1000 mg|o
Troxevasin|Troxerutin|caps|300 mg|o
Troxevasin|Troxerutin|gel|2%|o
Lyoton 1000|Heparin sodium|gel|1000 IU/g|o
Heparin|Heparin sodium|inj|5000 IU/ml|o
Clexane|Enoxaparin|inj|20 mg,40 mg,60 mg,80 mg|o
Dicynone|Etamsylate|tab|250 mg|o
Dicynone|Etamsylate|inj|125 mg/ml|o
Tranexam|Tranexamic acid|tab|250 mg,500 mg|o
Metformin|Metformin|tab|500 mg,850 mg,1000 mg|o
Siofor|Metformin|tab|500 mg,850 mg,1000 mg|o
Glucophage|Metformin|tab|500 mg,850 mg,1000 mg|o
Glucophage Long|Metformin|tab|500 mg,750 mg,1000 mg|o
Diabeton MR|Gliclazide|tab|60 mg|o
Amaryl|Glimepiride|tab|1 mg,2 mg,3 mg,4 mg|o
Maninil|Glibenclamide|tab|1.75 mg,3.5 mg,5 mg|o
Januvia|Sitagliptin|tab|100 mg|o
Galvus|Vildagliptin|tab|50 mg|o
L-Thyroxine|Levothyroxine sodium|tab|25 mcg,50 mcg,75 mcg,100 mcg,125 mcg,150 mcg|o
Euthyrox|Levothyroxine sodium|tab|25 mcg,50 mcg,75 mcg,100 mcg,125 mcg,150 mcg|o
Tyrozol|Thiamazole|tab|5 mg,10 mg|o
Iodomarin|Potassium iodide|tab|100 mcg,200 mcg|o
Duphaston|Dydrogesterone|tab|10 mg|o
Utrogestan|Progesterone|caps|100 mg,200 mg|o
Postinor|Levonorgestrel|tab|0.75 mg|o
Escapelle|Levonorgestrel|tab|1.5 mg|o
Clostilbegyt|Clomifene|tab|50 mg|o
Omeprazole|Omeprazole|caps|20 mg|o
Omez|Omeprazole|caps|20 mg,40 mg|o
Pantoprazole|Pantoprazole|tab|20 mg,40 mg|o
Nolpaza|Pantoprazole|tab|20 mg,40 mg|o
Controloc|Pantoprazole|tab|20 mg,40 mg|o
Nexium|Esomeprazole|tab|20 mg,40 mg|o
Pariet|Rabeprazole|tab|10 mg,20 mg|o
Famotidine|Famotidine|tab|20 mg,40 mg|o
Almagel|Aluminium hydroxide + Magnesium hydroxide|susp||o
Maalox|Aluminium hydroxide + Magnesium hydroxide|susp||o
Maalox|Aluminium hydroxide + Magnesium hydroxide|tab||o
Phosphalugel|Aluminium phosphate|susp||o
Gaviscon|Sodium alginate + Sodium bicarbonate + Calcium carbonate|susp||o
Rennie|Calcium carbonate + Magnesium carbonate|tab|680 mg + 80 mg|o
De-Nol|Bismuth tripotassium dicitrate|tab|120 mg|o
Motilium|Domperidone|tab|10 mg|o
Domperidone|Domperidone|tab|10 mg|o
Cerucal|Metoclopramide|tab|10 mg|o
Cerucal|Metoclopramide|inj|5 mg/ml|o
Ondansetron|Ondansetron|tab|4 mg,8 mg|o
Mezym Forte|Pancreatin|tab||o
Creon|Pancreatin|caps|10 000 IU,25 000 IU|o
Pancreatin|Pancreatin|tab||o
Festal|Pancreatin + Bile components + Hemicellulase|tab||o
Smecta|Diosmectite|powder|3 g|o
Enterosgel|Polymethylsiloxane polyhydrate|gel||o
Faollashtirilgan ko‘mir|Activated charcoal|tab|250 mg|o
Polysorb|Colloidal silicon dioxide|powder||o
Loperamide|Loperamide|caps|2 mg|o
Imodium|Loperamide|caps|2 mg|o
Linex|Lactic acid bacteria|caps||o
Bifiform|Bifidobacteria + Enterococci|caps||o
Hilak Forte|Lactic acid bacteria metabolites|drops||o
Duphalac|Lactulose|syrup|667 mg/ml|o
Normase|Lactulose|syrup|667 mg/ml|o
Bisacodyl|Bisacodyl|tab|5 mg|o
Bisacodyl|Bisacodyl|supp|10 mg|o
Senade|Sennosides A+B|tab|13.5 mg|o
Guttalax|Sodium picosulfate|drops|7.5 mg/ml|o
Microlax|Sodium citrate + Sodium lauryl sulfoacetate + Sorbitol|sol|5 ml|o
Duspatalin|Mebeverine|caps|200 mg|o
Trimedat|Trimebutine|tab|100 mg,200 mg|o
Ursosan|Ursodeoxycholic acid|caps|250 mg|o
Ursofalk|Ursodeoxycholic acid|caps|250 mg|o
Essentiale Forte N|Essential phospholipids|caps|300 mg|o
Heptral|Ademetionine|tab|400 mg|o
Heptral|Ademetionine|inj|400 mg|o
Karsil|Silymarin|tab|35 mg|o
Karsil Forte|Silymarin|caps|90 mg|o
Allochol|Bile + Garlic + Nettle + Activated charcoal|tab||o
Espumisan|Simethicone|caps|40 mg|o
Sab Simplex|Simethicone|susp|69.19 mg/ml|o
Regidron|Oral rehydration salts|powder||o
Vermox|Mebendazole|tab|100 mg|o
Nemozol|Albendazole|tab|400 mg|o
Nemozol|Albendazole|susp|100 mg/5 ml|o
Decaris|Levamisole|tab|50 mg,150 mg|o
Pirantel|Pyrantel|tab|250 mg|o
Pirantel|Pyrantel|susp|250 mg/5 ml|o
Ambroxol|Ambroxol|tab|30 mg|o
Ambroxol|Ambroxol|syrup|15 mg/5 ml|o
Lazolvan|Ambroxol|tab|30 mg|o
Lazolvan|Ambroxol|syrup|15 mg/5 ml,30 mg/5 ml|o
Ambrobene|Ambroxol|tab|30 mg|o
ACC|Acetylcysteine|powder|100 mg,200 mg,600 mg|o
Fluimucil|Acetylcysteine|tab|600 mg|o
Bromhexine|Bromhexine|tab|8 mg|o
Mukaltin|Marshmallow root extract|tab|50 mg|o
Gerbion|Plantain extract|syrup||o
Sinekod|Butamirate|syrup|1.5 mg/ml|o
Sinekod|Butamirate|drops|5 mg/ml|o
Ascoril|Salbutamol + Bromhexine + Guaifenesin|tab|2 mg + 8 mg + 100 mg|o
Ascoril|Salbutamol + Bromhexine + Guaifenesin|syrup||o
Salbutamol|Salbutamol|inhal|100 mcg/doza|o
Ventolin|Salbutamol|inhal|100 mcg/doza|o
Berodual N|Ipratropium bromide + Fenoterol|inhal|20 mcg + 50 mcg/doza|o
Berodual|Ipratropium bromide + Fenoterol|sol|0.25 mg + 0.5 mg/ml|o
Pulmicort|Budesonide|susp|0.25 mg/ml,0.5 mg/ml|o
Seretide|Salmeterol + Fluticasone|inhal|25/125 mcg,25/250 mcg|o
Symbicort Turbuhaler|Budesonide + Formoterol|inhal|160/4.5 mcg|o
Singulair|Montelukast|tab|4 mg,5 mg,10 mg|o
Xylometazoline|Xylometazoline|nasal|0.05%,0.1%|o
Otrivin|Xylometazoline|nasal|0.05%,0.1%|o
Galazolin|Xylometazoline|nasal|0.05%,0.1%|o
Naftizin|Naphazoline|nasal|0.05%,0.1%|o
Nazivin|Oxymetazoline|nasal|0.01%,0.025%,0.05%|o
Aqua Maris|Sea water|nasal||o
Nasonex|Mometasone|nasal|50 mcg/doza|o
Avamys|Fluticasone furoate|nasal|27.5 mcg/doza|o
Isofra|Framycetin|nasal||a
Polydexa|Neomycin + Polymyxin B + Dexamethasone + Phenylephrine|nasal||a
Strepsils|Amylmetacresol + Dichlorobenzyl alcohol|loz||o
Faringosept|Ambazone|loz|10 mg|o
Hexoral|Hexetidine|spray|0.2%|o
Tantum Verde|Benzydamine|spray|0.15%|o
Tantum Verde|Benzydamine|loz|3 mg|o
Ingalipt|Sulfanilamide + Sulfathiazole + Thymol + Eucalyptus oil|spray||o
Lizobakt|Lysozyme + Pyridoxine|loz|20 mg + 10 mg|o
Septolete|Benzalkonium chloride + Menthol + Thymol|loz||o
Theraflu|Paracetamol + Pheniramine + Phenylephrine|powder||p
Coldrex|Paracetamol + Phenylephrine + Caffeine + Ascorbic acid|tab||p
Fervex|Paracetamol + Pheniramine + Ascorbic acid|powder||p
Rinza|Paracetamol + Caffeine + Phenylephrine + Chlorphenamine|tab||p
Antigrippin|Paracetamol + Ascorbic acid + Chlorphenamine|tab||p
Suprastin|Chloropyramine|tab|25 mg|o
Suprastin|Chloropyramine|inj|20 mg/ml|o
Tavegil|Clemastine|tab|1 mg|o
Diazolin|Mebhydrolin|tab|50 mg,100 mg|o
Loratadine|Loratadine|tab|10 mg|o
Claritin|Loratadine|tab|10 mg|o
Claritin|Loratadine|syrup|1 mg/ml|o
Erius|Desloratadine|tab|5 mg|o
Erius|Desloratadine|syrup|0.5 mg/ml|o
Cetirizine|Cetirizine|tab|10 mg|o
Zyrtec|Cetirizine|tab|10 mg|o
Zyrtec|Cetirizine|drops|10 mg/ml|o
Zodak|Cetirizine|tab|10 mg|o
Xyzal|Levocetirizine|tab|5 mg|o
Telfast|Fexofenadine|tab|120 mg,180 mg|o
Fenistil|Dimetindene|drops|1 mg/ml|o
Fenistil|Dimetindene|gel|0.1%|o
Dexamethasone|Dexamethasone|tab|0.5 mg|o
Dexamethasone|Dexamethasone|inj|4 mg/ml|o
Prednisolone|Prednisolone|tab|5 mg|o
Prednisolone|Prednisolone|inj|30 mg/ml|o
Advantan|Methylprednisolone aceponate|cream|0.1%|o
Triderm|Betamethasone + Clotrimazole + Gentamicin|cream||o
Sinaflan|Fluocinolone acetonide|oint|0.025%|o
Haloperidol|Haloperidol|tab|1.5 mg,5 mg|o
Haloperidol|Haloperidol|inj|5 mg/ml|o
Aminazin|Chlorpromazine|tab|25 mg,100 mg|o
Aminazin|Chlorpromazine|inj|25 mg/ml|o
Quetiapine|Quetiapine|tab|25 mg,100 mg,200 mg|o
Olanzapine|Olanzapine|tab|5 mg,10 mg|o
Risperidone|Risperidone|tab|1 mg,2 mg|o
Diazepam|Diazepam|tab|5 mg|o
Diazepam|Diazepam|inj|5 mg/ml|o
Relanium|Diazepam|inj|5 mg/ml|o
Phenazepam|Bromodihydrochlorophenylbenzodiazepine|tab|0.5 mg,1 mg,2.5 mg|o
Alprazolam|Alprazolam|tab|0.25 mg,0.5 mg,1 mg|o
Amitriptyline|Amitriptyline|tab|25 mg|o
Fluoxetine|Fluoxetine|caps|20 mg|o
Sertraline|Sertraline|tab|50 mg,100 mg|o
Zoloft|Sertraline|tab|50 mg,100 mg|o
Paroxetine|Paroxetine|tab|20 mg|o
Paxil|Paroxetine|tab|20 mg|o
Escitalopram|Escitalopram|tab|10 mg|o
Cipralex|Escitalopram|tab|5 mg,10 mg,20 mg|o
Venlafaxine|Venlafaxine|tab|75 mg|o
Carbamazepine|Carbamazepine|tab|200 mg|o
Finlepsin|Carbamazepine|tab|200 mg|o
Depakine Chrono|Valproic acid + Sodium valproate|tab|300 mg,500 mg|o
Lamotrigine|Lamotrigine|tab|25 mg,50 mg,100 mg|o
Keppra|Levetiracetam|tab|250 mg,500 mg,1000 mg|o
Gabapentin|Gabapentin|caps|300 mg|o
Lyrica|Pregabalin|caps|75 mg,150 mg|o
Phenobarbital|Phenobarbital|tab|100 mg|o
Piracetam|Piracetam|caps|400 mg|o
Piracetam|Piracetam|tab|800 mg,1200 mg|o
Nootropil|Piracetam|tab|800 mg,1200 mg|o
Phenibut|Aminophenylbutyric acid|tab|250 mg|o
Glycine|Glycine|tab|100 mg|o
Afobazol|Fabomotizole|tab|10 mg|o
Novo-Passit|Herbal extracts + Guaifenesin|tab||o
Valeriana|Valerian root extract|tab|20 mg|o
Cinnarizine|Cinnarizine|tab|25 mg|o
Betaserc|Betahistine|tab|8 mg,16 mg,24 mg|o
Mexidol|Ethylmethylhydroxypyridine succinate|tab|125 mg|o
Mexidol|Ethylmethylhydroxypyridine succinate|inj|50 mg/ml|o
Cavinton|Vinpocetine|tab|5 mg,10 mg|o
Actovegin|Deproteinized calf blood hemoderivative|tab|200 mg|o
Actovegin|Deproteinized calf blood hemoderivative|inj|40 mg/ml|o
Sumatriptan|Sumatriptan|tab|50 mg,100 mg|p
Melatonin|Melatonin|tab|3 mg|o
Donormil|Doxylamine|tab|15 mg|o
Mydocalm|Tolperisone|tab|50 mg,150 mg|o
Sirdalud|Tizanidine|tab|2 mg,4 mg|o
Baclofen|Baclofen|tab|10 mg,25 mg|o
Tamsulosin|Tamsulosin|caps|0.4 mg|o
Omnic|Tamsulosin|caps|0.4 mg|o
Finasteride|Finasteride|tab|5 mg|o
Canephron N|Centaury + Lovage + Rosemary|tab||o
Cyston|Herbal extracts|tab||o
Sildenafil|Sildenafil|tab|25 mg,50 mg,100 mg|o
Tadalafil|Tadalafil|tab|5 mg,20 mg|o
Allopurinol|Allopurinol|tab|100 mg,300 mg|o
Taufon|Taurine|eye|4%|o
Tobrex|Tobramycin|eye|0.3%|a
Tobradex|Tobramycin + Dexamethasone|eye|0.3% + 0.1%|a
Levomitsetin|Chloramphenicol|eye|0.25%|a
Albucid|Sulfacetamide|eye|20%|a
Vizin|Tetryzoline|eye|0.05%|o
Systane Ultra|Polyethylene glycol + Propylene glycol|eye||o
Sofradex|Framycetin + Gramicidin + Dexamethasone|drops||a
Otipax|Phenazone + Lidocaine|drops|40 mg + 10 mg/g|p
Levomekol|Chloramphenicol + Methyluracil|oint||a
Bepanten|Dexpanthenol|cream|5%|o
Panthenol|Dexpanthenol|spray|4.63%|o
Fucidin|Fusidic acid|cream|2%|a
Baneocin|Bacitracin + Neomycin|oint||a
Rux malhami|Zinc oxide|oint|10%|o
Ixtiol malhami|Ichthammol|oint|10%,20%|o
Vishnevskiy linimenti|Tar + Xeroform + Castor oil|oint||o
Solcoseryl|Deproteinized calf blood dialysate|gel||o
Contractubex|Onion extract + Heparin + Allantoin|gel||o
Xlorgeksidin|Chlorhexidine|sol|0.05%|o
Miramistin|Benzyldimethyl-myristoylamino-propylammonium|sol|0.01%|o
Vodorod peroksidi|Hydrogen peroxide|sol|3%|o
Yod|Iodine|sol|5%|o
Brilliant yashil|Brilliant green|sol|1%|o
`;

const FORMS: ReadonlySet<string> = new Set([
  'tab', 'caps', 'syrup', 'susp', 'inj', 'drops', 'eye', 'nasal', 'cream', 'oint', 'gel', 'supp', 'spray', 'powder',
  'inhal', 'loz', 'sol',
]);
const CATEGORIES: ReadonlySet<string> = new Set(['p', 'a', 'v', 'o']);

function parse(raw: string): CatalogDrug[] {
  return raw.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
    const [name, inn, form, strengths, category] = line.split('|').map(part => part.trim());
    if (!name || !inn || !FORMS.has(form) || !CATEGORIES.has(category)) {
      throw new Error('drug-catalog: invalid row: ' + line);
    }
    return {
      name,
      inn,
      form: form as DrugForm,
      strengths: strengths ? strengths.split(',').map(s => s.trim()).filter(Boolean) : [],
      category: category as DrugCategory,
    };
  });
}

export const drugCatalog: CatalogDrug[] = parse(RAW);
