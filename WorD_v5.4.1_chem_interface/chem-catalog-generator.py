from rdkit import Chem
from rdkit.Chem import rdDepictor,rdMolDescriptors
import json
rows='''methane|C|1|alkane
ethane|CC|1|alkane
propane|CCC|1|alkane
butane|CCCC|1|alkane
pentane|CCCCC|1|alkane
hexane|CCCCCC|1|alkane
2-methylpropane|CC(C)C|1|alkane|isobutane
2-methylbutane|CC(C)CC|2|alkane|isopentane
2,2-dimethylpropane|CC(C)(C)C|2|alkane|neopentane
ethene|C=C|1|alkene|ethylene
propene|CC=C|1|alkene|propylene
but-1-ene|CCC=C|2|alkene|1-butene
but-2-ene|CC=CC|2|alkene|2-butene
2-methylpropene|CC(=C)C|2|alkene|isobutene
ethyne|C#C|1|alkyne|acetylene
propyne|CC#C|1|alkyne
but-1-yne|CCC#C|2|alkyne|1-butyne
but-2-yne|CC#CC|2|alkyne|2-butyne
methanol|CO|1|alcohol
ethanol|CCO|1|alcohol
propan-1-ol|CCCO|1|alcohol|1-propanol
propan-2-ol|CC(O)C|2|alcohol|2-propanol|isopropanol
butan-1-ol|CCCCO|2|alcohol|1-butanol
butan-2-ol|CCC(O)C|2|alcohol|2-butanol
2-methylpropan-1-ol|CC(C)CO|2|alcohol|isobutanol
2-methylpropan-2-ol|CC(C)(C)O|2|alcohol|tert-butanol
ethane-1,2-diol|OCCO|2|alcohol|ethylene glycol
propane-1,2,3-triol|OCC(O)CO|3|alcohol|glycerol
methoxymethane|COC|1|ether|dimethyl ether
methoxyethane|COCC|2|ether|ethyl methyl ether
ethoxyethane|CCOCC|2|ether|diethyl ether
1-methoxypropane|COCCC|3|ether
2-methoxypropane|COC(C)C|3|ether
methanal|C=O|1|aldehyde|formaldehyde
ethanal|CC=O|1|aldehyde|acetaldehyde
propanal|CCC=O|1|aldehyde
butanal|CCCC=O|2|aldehyde
2-methylpropanal|CC(C)C=O|2|aldehyde
propanone|CC(=O)C|1|ketone|acetone|propan-2-one
butan-2-one|CCC(=O)C|2|ketone|2-butanone
pentan-2-one|CCCC(=O)C|2|ketone|2-pentanone
pentan-3-one|CCC(=O)CC|2|ketone|3-pentanone
methanoic acid|O=CO|1|acid|formic acid
ethanoic acid|CC(=O)O|1|acid|acetic acid
propanoic acid|CCC(=O)O|2|acid|propionic acid
butanoic acid|CCCC(=O)O|2|acid|butyric acid
2-methylpropanoic acid|CC(C)C(=O)O|2|acid|isobutyric acid
methyl methanoate|COC=O|2|ester|methyl formate
methyl ethanoate|COC(=O)C|2|ester|methyl acetate
ethyl methanoate|CCOC=O|2|ester|ethyl formate
ethyl ethanoate|CCOC(=O)C|3|ester|ethyl acetate
methyl propanoate|COC(=O)CC|3|ester
methanamine|CN|1|amine|methylamine
ethanamine|CCN|1|amine|ethylamine
propan-1-amine|CCCN|2|amine|propylamine
propan-2-amine|CC(N)C|2|amine|isopropylamine
N-methylmethanamine|CNC|2|amine|dimethylamine
N,N-dimethylmethanamine|CN(C)C|3|amine|trimethylamine
methanamide|NC=O|2|amide|formamide
ethanamide|CC(N)=O|2|amide|acetamide
propanamide|CCC(N)=O|3|amide
ethanenitrile|CC#N|2|nitrile|acetonitrile
propanenitrile|CCC#N|2|nitrile
cyclopropane|C1CC1|2|ring
cyclobutane|C1CCC1|2|ring
cyclopentane|C1CCCC1|2|ring
cyclohexane|C1CCCCC1|2|ring
cyclobutanol|OC1CCC1|3|alcohol|cyclobutan-1-ol
oxolane|O1CCCC1|3|ether|tetrahydrofuran
cyclopentanone|O=C1CCCC1|3|ketone
benzene|c1ccccc1|3|aromatic
chloromethane|CCl|1|halogen|methyl chloride
chloroethane|CCCl|2|halogen|ethyl chloride
1-chloropropane|CCCCl|2|halogen
2-chloropropane|CC(Cl)C|2|halogen
bromomethane|CBr|1|halogen|methyl bromide
bromoethane|CCBr|2|halogen|ethyl bromide
fluoromethane|CF|1|halogen|methyl fluoride
iodomethane|CI|1|halogen|methyl iodide
1,2-dichloroethane|ClCCCl|3|halogen
2-hydroxypropanoic acid|CC(O)C(=O)O|3|acid|lactic acid
2-aminoethanoic acid|NCC(=O)O|3|acid|glycine
2-methylbutanoic acid|CCC(C)C(=O)O|3|acid
3-methylpentan-2-ol|CC(O)C(C)CC|3|alcohol
methanethiol|CS|2|thiol|methyl mercaptan
ethanethiol|CCS|2|thiol|ethyl mercaptan
'''
# Append only: existing IDs are persistent account keys.
roots={5:'pent',6:'hex',7:'hept',8:'oct',9:'non',10:'dec',11:'undec',12:'dodec',13:'tridec',14:'tetradec',15:'pentadec',16:'hexadec',17:'heptadec',18:'octadec',19:'nonadec',20:'eicos'}
extra=[]
for n,root in roots.items():
 c='C'*n
 if n>=7: extra.append(f'{root}ane|{c}|2|alkane')
 if n<=10:
  extra += [f'{root}-1-ene|C=C'+ 'C'*(n-2)+'|2|alkene',f'{root}-1-yne|C#C'+'C'*(n-2)+'|2|alkyne',f'{root}-1-ol|{c}O|2|alcohol',f'{root}anal|{c}=O|2|aldehyde',f'{root}anoic acid|{c}(=O)O|2|acid',f'{root}anenitrile|'+ 'C'*(n-1)+'C#N|3|nitrile',f'{root}anamide|{c}(=O)N|3|amide',f'{root}-1-amine|{c}N|2|amine']
  if n>=6: extra.append(f'{root}an-2-one|CC(=O)'+'C'*(n-2)+'|3|ketone')
rows += '\n'.join(extra)+'\n'
rows += """cycloheptane|C1CCCCCC1|3|ring
cyclooctane|C1CCCCCCC1|3|ring
cyclopentanol|OC1CCCC1|3|alcohol
cyclohexanol|OC1CCCCC1|3|alcohol
cyclohexanone|O=C1CCCCC1|3|ketone
methylcyclohexane|CC1CCCCC1|3|ring
ethylcyclopentane|CCC1CCCC1|3|ring
1-fluoropropane|CCCF|2|halogen
2-fluoropropane|CC(F)C|2|halogen
1-bromopropane|CCCBr|2|halogen
2-bromopropane|CC(Br)C|2|halogen
1-iodopropane|CCCI|2|halogen
2-iodopropane|CC(I)C|2|halogen
1,1-dichloroethane|CC(Cl)Cl|3|halogen
1,3-dichloropropane|ClCCCCl|3|halogen
propan-1-thiol|CCCS|2|thiol
propan-2-thiol|CC(S)C|2|thiol
butane-1-thiol|CCCCS|2|thiol
ethyl propanoate|CCOC(=O)CC|3|ester
propyl ethanoate|CCCOC(=O)C|3|ester
propan-2-yl ethanoate|CC(C)OC(=O)C|3|ester|isopropyl acetate
methyl butanoate|COC(=O)CCC|3|ester
ethanedioic acid|O=C(O)C(=O)O|3|acid|oxalic acid
propanedioic acid|O=C(O)CC(=O)O|3|acid|malonic acid
butanedioic acid|O=C(O)CCC(=O)O|3|acid|succinic acid
pentanedioic acid|O=C(O)CCCC(=O)O|3|acid|glutaric acid
hexanedioic acid|O=C(O)CCCCC(=O)O|3|acid|adipic acid
2-hydroxyethanoic acid|OCC(=O)O|3|acid|glycolic acid
2-aminopropanoic acid|CC(N)C(=O)O|3|acid|alanine
2-aminobutanoic acid|CCC(N)C(=O)O|3|acid
2-amino-3-hydroxypropanoic acid|NC(CO)C(=O)O|3|acid|serine
2-amino-3-sulfanylpropanoic acid|NC(CS)C(=O)O|3|acid|cysteine
2-hydroxybutanedioic acid|OC(=O)CC(O)C(=O)O|3|acid|malic acid
2,3-dihydroxybutanedioic acid|OC(=O)C(O)C(O)C(=O)O|3|acid|tartaric acid
2-hydroxypropane-1,2,3-tricarboxylic acid|OC(=O)CC(O)(C(=O)O)CC(=O)O|3|acid|citric acid
2,2-dimethylpropanoic acid|CC(C)(C)C(=O)O|3|acid
2-methylpentane|CC(C)CCC|2|alkane
3-methylpentane|CCC(C)CC|2|alkane
2,2-dimethylbutane|CC(C)(C)CC|3|alkane
2,3-dimethylbutane|CC(C)C(C)C|3|alkane
2,2,4-trimethylpentane|CC(C)(C)CC(C)C|3|alkane|isooctane
piperidine|N1CCCCC1|3|ring
pyrrolidine|N1CCCC1|3|ring
morpholine|O1CCNCC1|3|ring
1,4-dioxane|O1CCOCC1|3|ether
methylbenzene|Cc1ccccc1|3|aromatic|toluene
phenol|Oc1ccccc1|3|aromatic
benzenamine|Nc1ccccc1|3|aromatic|aniline
ethylbenzene|CCc1ccccc1|3|aromatic
methoxybenzene|COc1ccccc1|3|aromatic|anisole
benzoic acid|O=C(O)c1ccccc1|3|aromatic
benzaldehyde|O=Cc1ccccc1|3|aromatic
benzamide|NC(=O)c1ccccc1|3|aromatic
1,2-dimethylbenzene|Cc1ccccc1C|3|aromatic|o-xylene
1,3-dimethylbenzene|Cc1cccc(C)c1|3|aromatic|m-xylene
1,4-dimethylbenzene|Cc1ccc(C)cc1|3|aromatic|p-xylene
2-hydroxybenzoic acid|O=C(O)c1ccccc1O|3|aromatic|salicylic acid
2-acetyloxybenzoic acid|CC(=O)Oc1ccccc1C(=O)O|3|aromatic|aspirin|2-acetoxybenzoic acid
4-hydroxyacetanilide|CC(=O)Nc1ccc(O)cc1|3|aromatic|paracetamol|acetaminophen|N-(4-hydroxyphenyl)acetamide
naphthalene|c1ccc2ccccc2c1|3|aromatic
anthracene|c1ccc2cc3ccccc3cc2c1|3|aromatic
phenanthrene|c1ccc2c(c1)ccc1ccccc12|3|aromatic
"""
rows += """silane|[SiH4]|2|inorganic
methylsilane|C[SiH3]|3|silicon
dimethylsilane|C[SiH2]C|3|silicon
tetramethylsilane|C[Si](C)(C)C|3|silicon
phosphane|P|2|inorganic|phosphine
trimethylphosphane|CP(C)C|3|phosphorus|trimethylphosphine
boron trifluoride|FB(F)F|2|inorganic
trimethylborane|CB(C)C|3|boron
hydrogen selenide|[SeH2]|2|inorganic
methylselanol|C[SeH]|3|selenium|methaneselenol
dimethyl selenide|C[Se]C|3|selenium
water|O|1|inorganic
ammonia|N|1|inorganic
hydrogen sulfide|S|1|inorganic|sulfane
"""
out=[]
for i,line in enumerate(rows.strip().splitlines()):
 name,sm,level,group,*aliases=line.split('|'); m=Chem.MolFromSmiles(sm); assert m,name
 formula=rdMolDescriptors.CalcMolFormula(m); aromatic=[[b.GetBeginAtomIdx(),b.GetEndAtomIdx()] for b in m.GetBonds() if b.GetIsAromatic()]; Chem.Kekulize(m,clearAromaticFlags=True); rdDepictor.Compute2DCoords(m); conf=m.GetConformer(); coords=[(conf.GetAtomPosition(j).x,conf.GetAtomPosition(j).y) for j in range(m.GetNumAtoms())];
 mx=sum(x for x,y in coords)/len(coords);my=sum(y for x,y in coords)/len(coords); scale=min(65, 330/max(1,max(x for x,y in coords)-min(x for x,y in coords)), 190/max(1,max(y for x,y in coords)-min(y for x,y in coords)))
 out.append(dict(id=i+1,name=name,aliases=aliases,aromatic=aromatic,formula=formula,level=int(level),group=group,atoms=[dict(e=a.GetSymbol(),x=round(210+(coords[j][0]-mx)*scale,1),y=round(130-(coords[j][1]-my)*scale,1)) for j,a in enumerate(m.GetAtoms())],bonds=[dict(a=b.GetBeginAtomIdx(),b=b.GetEndAtomIdx(),o=int(b.GetBondTypeAsDouble())) for b in m.GetBonds()]))
open('chem-catalog.json','w').write(json.dumps(out,separators=(',',':'))+'\n')
print(len(out))
